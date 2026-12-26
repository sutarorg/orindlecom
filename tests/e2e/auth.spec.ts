import { expect, test } from "@playwright/test";

const routes = ["/login", "/signup", "/forgot-password", "/reset-password", "/verify-email"];

test("public sign-in links to a real route on desktop and mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/launches?sort=newest");
  await page.getByRole("link", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Flaunches%3Fsort%3Dnewest$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Welcome back");
  await page.goto("/");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("login validates, exposes password visibility and never fakes a sign-in or redirect", async ({ page }) => {
  await page.goto("/login?next=%2Flaunches%3Fsort%3Dnewest");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Welcome back");
  await expect(page.getByRole("link", { name: "Forgot password?" })).toHaveAttribute("href", "/forgot-password?next=%2Flaunches%3Fsort%3Dnewest");
  await expect(page.getByRole("link", { name: "Create an account" })).toHaveAttribute("href", "/signup?next=%2Flaunches%3Fsort%3Dnewest");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByText("Enter your email address.", { exact: true })).toBeVisible();
  await expect(page.getByText("Enter your password.", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeFocused();
  await page.getByLabel("Email address").fill("maker@example.com");
  await page.getByLabel("Password", { exact: true }).fill("not-a-real-password");
  await page.getByRole("button", { name: "Show password", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute("type", "text");
  await expect(page.getByRole("button", { name: "Hide password", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("button", { name: "Signing in…" })).toBeDisabled();
  await expect(page.getByRole("status")).toContainText("No sign-in request was sent");
  await expect(page.getByRole("status")).toContainText("haven’t been signed in");
  await expect(page).toHaveURL(/\/login\?next=%2Flaunches%3Fsort%3Dnewest$/);
  await expect(page.getByRole("button", { name: /Google/i })).toHaveCount(0);
  await page.goto("/login?next=https%3A%2F%2Fevil.example");
  await expect(page.getByRole("link", { name: "Create an account" })).toHaveAttribute("href", "/signup");
  await expect(page.getByRole("link", { name: "Forgot password?" })).toHaveAttribute("href", "/forgot-password");
});

test("signup validates terms, password matching and separate optional newsletter consent", async ({ page }) => {
  await page.goto("/signup");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Create your account");
  await expect(page.getByRole("checkbox", { name: /weekly ORINDLE newsletter/ })).not.toBeChecked();
  await expect(page.locator(".auth-panel").getByRole("link", { name: "Terms", exact: true })).toHaveAttribute("href", "/terms");
  await expect(page.locator(".auth-panel").getByRole("link", { name: "Privacy Policy", exact: true })).toHaveAttribute("href", "/privacy");
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page.getByText("Enter your full name (at least 2 characters).", { exact: true })).toBeVisible();
  await expect(page.getByText("Accept the Terms and Privacy Policy to continue.", { exact: true })).toBeVisible();
  await page.getByLabel("Full name").fill("Tejas Sutar");
  await page.getByLabel("Email address").fill("maker@example.com");
  await page.getByLabel("Password", { exact: true }).fill("a unique passphrase");
  await page.getByLabel("Confirm password", { exact: true }).fill("different");
  await page.getByRole("checkbox", { name: /I agree to the/ }).check();
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page.getByText("Your passwords don’t match.", { exact: true })).toBeVisible();
  await page.getByLabel("Confirm password", { exact: true }).fill("a unique passphrase");
  await expect(page.getByText("Strength: Strong")).toBeVisible();
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("No account was created and no verification email was sent");
  await expect(page.getByRole("heading", { name: "Check your inbox." })).toHaveCount(0);
  await expect(page.getByRole("checkbox", { name: /weekly ORINDLE newsletter/ })).not.toBeChecked();
  await expect(page).toHaveURL(/\/signup$/);
});

test("forgot password is privacy preserving and never starts a fake cooldown", async ({ page }) => {
  await page.goto("/forgot-password");
  await expect(page.getByText("If an account exists for your email", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText("Enter your email address.", { exact: true })).toBeVisible();
  await page.getByLabel("Email address").fill("maker@example.com");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("status")).toContainText("No reset email was sent");
  await expect(page.getByRole("button", { name: "Send reset link" })).toBeEnabled();
  await expect(page.getByText("You can request another email", { exact: false })).toHaveCount(0);
  await page.getByRole("link", { name: "Back to sign in" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("reset validates, ignores browser-supplied success flags and offers real recovery navigation", async ({ page }) => {
  await page.goto("/reset-password?status=success&token=made-up");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Set a new password");
  await expect(page.getByRole("heading", { name: "Password updated." })).toHaveCount(0);
  await page.getByLabel("New password", { exact: true }).fill("short");
  await page.getByLabel("Confirm password", { exact: true }).fill("short");
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByText("Use at least 8 characters.", { exact: true })).toBeVisible();
  await page.getByLabel("New password", { exact: true }).fill("a unique passphrase");
  await page.getByLabel("Confirm password", { exact: true }).fill("a unique passphrase");
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByRole("status")).toContainText("No password was changed");
  await expect(page.getByRole("heading", { name: "Password updated." })).toHaveCount(0);
  await page.getByRole("link", { name: "Request a new reset link" }).click();
  await expect(page).toHaveURL(/\/forgot-password$/);
});

test("verification is neutral and resend is explicitly unavailable without a fake status", async ({ page }) => {
  await page.goto("/verify-email?status=verified&email=made-up@example.com");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Verify your email");
  await expect(page.getByRole("heading", { name: "Email verified." })).toHaveCount(0);
  await expect(page.getByLabel("Email address")).toHaveValue("");
  await page.getByLabel("Email address").fill("maker@example.com");
  await page.getByRole("button", { name: "Resend verification email" }).click();
  await expect(page.getByRole("status")).toContainText("No verification email was sent");
  await expect(page.getByRole("button", { name: "Resend verification email" })).toBeEnabled();
  await expect(page.getByText("You can request another email", { exact: false })).toHaveCount(0);
  await page.getByRole("link", { name: "Sign in", exact: true }).last().click();
  await expect(page).toHaveURL(/\/login$/);
});

test("all auth routes are ad-free, noindex and fit 320–430px without overflow", async ({ page, request }) => {
  test.setTimeout(90_000);
  for (const width of [320, 360, 390, 430, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator(".ad-rail,.mobile-sponsor-ticker,[data-placement]")).toHaveCount(0);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      await expect(page.locator('meta[name="referrer"]')).toHaveAttribute("content", "no-referrer");
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), `${route} at ${width}px`).toBe(false);
      await expect(page.locator("footer")).toHaveCount(1);
    }
  }
  const callback = await request.get("/auth/callback", { maxRedirects: 0 });
  expect(callback.status()).toBe(307);
  expect(callback.headers().location).toMatch(/\/(login|verify-email)\?error=/);
  const sitemap = await request.get("/sitemap.xml");
  const sitemapText = await sitemap.text();
  for (const route of routes) expect(sitemapText).not.toContain(`https://orindle.com${route}`);
});
