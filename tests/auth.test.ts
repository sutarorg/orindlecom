import assert from "node:assert/strict";
import test from "node:test";
import { authRoutes, cooldownSeconds, emptyAuthValues, formatCooldown, passwordStrength, safeAuthRedirect, safeReturnTarget, validateAuth } from "../apps/web/lib/auth";
import { authErrorFeedback, authService } from "../apps/web/lib/auth-service";
import { authHref, isAuthPath } from "../apps/web/lib/auth-paths";

const valid = { ...emptyAuthValues, fullName: "Tejas Sutar", email: "maker@example.com", password: "unique passphrase 123", confirmPassword: "unique passphrase 123", terms: true };

test("auth routes are explicit and the backend callback is not a frontend route", () => {
  assert.deepEqual(Object.values(authRoutes), ["/login", "/signup", "/forgot-password", "/reset-password", "/verify-email"]);
  assert.equal(isAuthPath("/auth/callback"), true);
  assert.equal(isAuthPath("/login/"), true);
  assert.equal(isAuthPath("/launches"), false);
});

test("login and recovery validate email without imposing a new password policy on login", () => {
  assert.deepEqual(Object.keys(validateAuth("login", emptyAuthValues).errors), ["email", "password"]);
  assert.deepEqual(validateAuth("login", { ...emptyAuthValues, email: " MAKER@EXAMPLE.COM ", password: "old" }).data, { email: "maker@example.com", password: "old" });
  assert.ok(validateAuth("forgot", { ...emptyAuthValues, email: "not-an-email" }).errors.email);
  assert.ok(validateAuth("verify", { ...emptyAuthValues, email: "not-an-email" }).errors.email);
  assert.deepEqual(validateAuth("forgot", { ...emptyAuthValues, email: "maker@example.com" }).errors, {});
});

test("signup requires terms but newsletter consent is separate and defaults off", () => {
  assert.deepEqual(Object.keys(validateAuth("signup", emptyAuthValues).errors), ["fullName", "email", "password", "confirmPassword", "terms"]);
  assert.equal(emptyAuthValues.newsletter, false);
  assert.deepEqual(validateAuth("signup", valid).errors, {});
  assert.equal((validateAuth("signup", valid).data as typeof valid).newsletter, false);
  assert.ok(validateAuth("signup", { ...valid, terms: false }).errors.terms);
  assert.ok(validateAuth("signup", { ...valid, fullName: " " }).errors.fullName);
  assert.deepEqual(validateAuth("signup", { ...valid, fullName: "李明", newsletter: true }).errors, {});
});

test("password confirmation and Unicode/whitespace-safe length are validated consistently", () => {
  assert.ok(validateAuth("signup", { ...valid, password: "short", confirmPassword: "short" }).errors.password);
  assert.ok(validateAuth("reset", { ...valid, password: "12345678", confirmPassword: "different" }).errors.confirmPassword);
  assert.ok(validateAuth("reset", { ...valid, password: "        ", confirmPassword: "        " }).errors.password);
  assert.deepEqual(validateAuth("reset", { ...valid, password: "  a phrase  ", confirmPassword: "  a phrase  " }).errors, {});
  assert.deepEqual(validateAuth("reset", { ...valid, password: "🌻🌻🌻🌻🌻🌻🌻🌻", confirmPassword: "🌻🌻🌻🌻🌻🌻🌻🌻" }).errors, {});
  assert.ok(validateAuth("reset", { ...valid, password: "a".repeat(129), confirmPassword: "a".repeat(129) }).errors.password);
  assert.deepEqual(passwordStrength(""), { score: 0, label: "Not entered" });
  assert.deepEqual(passwordStrength("short"), { score: 1, label: "Too short" });
  assert.deepEqual(passwordStrength("12345678"), { score: 1, label: "Too predictable" });
  assert.deepEqual(passwordStrength("abcXYZ42"), { score: 2, label: "Fair" });
  assert.deepEqual(passwordStrength("longer phrase"), { score: 3, label: "Good" });
  assert.deepEqual(passwordStrength("a unique long phrase"), { score: 4, label: "Strong" });
});

test("return targets are same-origin, non-auth paths and never carry secrets", () => {
  assert.equal(safeReturnTarget("/launches?sort=newest#top"), "/launches?sort=newest#top");
  assert.equal(safeReturnTarget("/launches?q=AI%20tools"), "/launches?q=AI%20tools");
  assert.equal(safeReturnTarget("/dashboard"), "/dashboard");
  assert.equal(safeReturnTarget("/dashboard/products/new?url=https%3A%2F%2Fexample.com%2Ftool"), "/dashboard/products/new?url=https%3A%2F%2Fexample.com%2Ftool");
  assert.equal(safeReturnTarget("/"), "/");
  for (const target of ["https://evil.example", "//evil.example", "/\\evil.example", "/%2f%2fevil.example", "/%5cevil.example", "/%252f%252fevil.example", "/a/../dashboard", "/%2e%2e/dashboard", "/login", "/signup/", "/forgot-password", "/reset-password", "/verify-email", "/auth/callback", "/api/private", "/_next/static", "/dashboard?token=secret", "/dashboard?email=maker%40example.com", "/dashboard?code=secret", "/dashboard?access_token=secret", "/dashboard?error=access_denied", "/dashboard?x=%0a", "javascript:alert(1)", " /dashboard", "/dashboard ", "/bad%escape", "/%00bad", "/a//b/../../dashboard"]) assert.equal(safeReturnTarget(target), null, target);
  assert.equal(safeAuthRedirect("https://evil.example"), "/dashboard");
  assert.equal(safeAuthRedirect("https://evil.example", "//also-evil.example"), "/dashboard");
  assert.equal(safeAuthRedirect("/launches?sort=newest"), "/launches?sort=newest");
  assert.equal(authHref("/signup", "/launches?sort=newest"), "/signup?next=%2Flaunches%3Fsort%3Dnewest");
  assert.equal(authHref("/signup", "//evil.example"), "/signup");
});

test("disabled service never fabricates accounts, emails, sessions or password updates", async () => {
  assert.equal(authService.available, false);
  const results = [await authService.signIn(valid), await authService.signUp(valid), await authService.requestPasswordReset(valid), await authService.resendVerification(valid), await authService.resetPassword(valid), await authService.getVerificationState(), await authService.getRecoveryState()];
  assert.ok(results.every((result) => !result.ok && result.code === "unavailable"));
  assert.match(results[0].ok ? "" : results[0].message, /haven’t been signed in/);
  assert.match(results[1].ok ? "" : results[1].message, /No account was created/);
  assert.match(results[2].ok ? "" : results[2].message, /No reset email was sent/);
  assert.match(results[3].ok ? "" : results[3].message, /No verification email was sent/);
  assert.match(results[4].ok ? "" : results[4].message, /No password was changed/);
});

test("real provider error mappings are explicit and never expose raw provider errors", () => {
  assert.deepEqual(authErrorFeedback({ ok: false, code: "invalid_credentials", message: "raw provider text" }), { tone: "error", title: "We couldn’t sign you in", message: "That email and password don’t match. Please try again." });
  assert.equal(authErrorFeedback({ ok: false, code: "email_not_confirmed", message: "raw" }).action, "resend");
  assert.equal(authErrorFeedback({ ok: false, code: "rate_limited", message: "raw", retryAfter: 42 }).retryAfter, 42);
  assert.equal(authErrorFeedback({ ok: false, code: "invalid_link", message: "raw" }).action, "recover");
  assert.equal(authErrorFeedback({ ok: false, code: "session_missing", message: "raw" }).action, "recover");
  assert.equal(authErrorFeedback({ ok: false, code: "unknown", message: "raw" }).message.includes("raw"), false);
});

test("cooldowns are bounded and formatted without fake requests", () => {
  assert.equal(cooldownSeconds(), 60);
  assert.equal(cooldownSeconds(-1), 0);
  assert.equal(cooldownSeconds(42.2), 43);
  assert.equal(cooldownSeconds(9999), 3600);
  assert.equal(formatCooldown(61), "1:01");
  assert.equal(formatCooldown(0), "0:00");
});
