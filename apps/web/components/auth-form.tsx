"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, Check, CircleAlert, Eye, EyeOff, Info, KeyRound, LoaderCircle, LogIn, Mail, ShieldCheck, UserRoundPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authHref, cooldownSeconds, emptyAuthValues, formatCooldown, passwordStrength, safeAuthRedirect, safeReturnTarget, validateAuth } from "@/lib/auth";
import type { AuthErrors, AuthField, AuthFormValues, AuthMode, ForgotPasswordValues, LoginValues, ResetPasswordValues, SignupValues, VerificationValues } from "@/lib/auth";
import { authErrorFeedback, authService, authUnavailableMessages } from "@/lib/auth-service";
import type { AuthFeedback, AuthResult, AuthService, RecoveryState, VerificationState } from "@/lib/auth-service";

const copy = {
  login: { eyebrow: "SIGN IN TO ORINDLE", title: "Welcome back", punctuation: ".", description: "Sign in to launch products, vote and save what you love.", icon: LogIn, button: "Sign in", pending: "Signing in…" },
  signup: { eyebrow: "JOIN THE MAKERS", title: "Create your account", punctuation: ".", description: "A free account for independent makers.", icon: UserRoundPlus, button: "Create account", pending: "Creating account…" },
  forgot: { eyebrow: "ACCOUNT RECOVERY", title: "Forgot your password", punctuation: "?", description: "If an account exists for your email, we can send you instructions to reset your password.", icon: Mail, button: "Send reset link", pending: "Requesting link…" },
  reset: { eyebrow: "ACCOUNT RECOVERY", title: "Set a new password", punctuation: ".", description: "Choose a strong, unique password for your ORINDLE account.", icon: KeyRound, button: "Save new password", pending: "Saving password…" },
  verify: { eyebrow: "ONE LAST STEP", title: "Verify your email", punctuation: ".", description: "Confirm the address you used to create your ORINDLE account.", icon: BadgeCheck, button: "Resend verification email", pending: "Requesting email…" },
} as const;

const notices = {
  login: "Sign-in isn’t connected yet. No sign-in request is sent from this frontend.",
  signup: "Account creation isn’t connected yet. No account is created and no email is sent.",
  forgot: "Email delivery isn’t connected yet. No reset email is sent from this frontend.",
  reset: "Password updates aren’t connected yet. No password is changed by this frontend.",
  verify: "Email verification isn’t connected yet. No verification email is sent from this frontend.",
} as const;

function SearchAwareAuth({ mode }: { mode: AuthMode }) {
  const search = useSearchParams();
  return <AuthForm mode={mode} next={safeReturnTarget(search.get("next"))} />;
}

export function AuthRoute({ mode }: { mode: AuthMode }) {
  // The search-aware tree replaces this fallback; never accept input that would be lost during hydration.
  return <Suspense fallback={<AuthForm mode={mode} next={null} interactive={false} />}><SearchAwareAuth mode={mode} /></Suspense>;
}

export function AuthForm({ mode, next = null, service = authService, interactive = true }: { mode: AuthMode; next?: string | null; service?: AuthService; interactive?: boolean }) {
  const router = useRouter();
  const [values, setValues] = useState<AuthFormValues>(emptyAuthValues);
  const [errors, setErrors] = useState<AuthErrors>({});
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null);
  const [pending, setPending] = useState(false);
  const [show, setShow] = useState({ password: false, confirmPassword: false });
  const [cooldown, setCooldown] = useState(0);
  const [requested, setRequested] = useState(false);
  const [signupDone, setSignupDone] = useState<"verification" | "created" | null>(null);
  const [resetDone, setResetDone] = useState(false);
  const [recovery, setRecovery] = useState<RecoveryState | null>(null);
  const [verification, setVerification] = useState<VerificationState | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const inFlight = useRef(false);
  const deadline = useRef(0);
  const content = copy[mode];
  const Icon = content.icon;

  useEffect(() => {
    if (!service.available || (mode !== "reset" && mode !== "verify")) return;
    let active = true;
    if (mode === "reset") void service.getRecoveryState().then((result) => {
      if (!active) return;
      if (result.ok) setRecovery(result.data.status);
      else if (result.code === "invalid_link" || result.code === "session_missing") setRecovery("invalid");
      else setFeedback(authErrorFeedback(result));
    }).catch(() => { if (active) setFeedback(authErrorFeedback({ ok: false, code: "unknown", message: "" })); });
    if (mode === "verify") void service.getVerificationState().then((result) => {
      if (!active) return;
      if (result.ok) setVerification(result.data.status);
      else if (result.code === "invalid_link" || result.code === "session_missing") setVerification("invalid");
      else setFeedback(authErrorFeedback(result));
    }).catch(() => { if (active) setFeedback(authErrorFeedback({ ok: false, code: "unknown", message: "" })); });
    return () => { active = false; };
  }, [mode, service]);

  useEffect(() => {
    if (!cooldown) return;
    const timer = window.setInterval(() => setCooldown(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  function startCooldown(seconds?: number) {
    const count = cooldownSeconds(seconds);
    deadline.current = Date.now() + count * 1000;
    setCooldown(count);
  }

  function update<K extends AuthField>(field: K, value: AuthFormValues[K]) {
    setValues((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: undefined }));
    if (field === "password" && errors.confirmPassword) setErrors((previous) => ({ ...previous, confirmPassword: undefined }));
    if (feedback?.title === "Not connected yet") setFeedback(null);
  }

  function focusError(found: AuthErrors) {
    const first = Object.keys(found)[0];
    if (first) window.setTimeout(() => form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(), 0);
  }

  async function execute<T>(action: () => Promise<AuthResult<T>>): Promise<AuthResult<T> | null> {
    if (inFlight.current) return null;
    inFlight.current = true;
    setPending(true);
    setFeedback(null);
    try {
      // Yield a visible disabled/spinner state for the immediate frontend boundary; real requests replace it.
      if (!service.available) await new Promise<void>((resolve) => window.setTimeout(resolve, 180));
      return await action();
    } catch {
      setFeedback(authErrorFeedback({ ok: false, code: "unknown", message: "" }));
      return null;
    } finally { inFlight.current = false; setPending(false); }
  }

  function failure(result: Extract<AuthResult<unknown>, { ok: false }>) {
    setFeedback(authErrorFeedback(result));
    if (result.code === "rate_limited") startCooldown(result.retryAfter);
  }

  function realSuccess(result: AuthResult<unknown>): boolean {
    if (result.ok && !service.available) { setFeedback(authErrorFeedback({ ok: false, code: "unavailable", message: authUnavailableMessages[mode] })); return false; }
    return result.ok;
  }

  async function resend() {
    if (cooldown || pending) return;
    const checked = validateAuth("verify", values);
    if (Object.keys(checked.errors).length) { setErrors(checked.errors); focusError(checked.errors); return; }
    const result = await execute(() => service.resendVerification(checked.data as VerificationValues));
    if (!result) return;
    if (!result.ok) { failure(result); if (mode === "login" && result.code === "rate_limited") startCooldown(result.retryAfter); return; }
    if (!realSuccess(result)) return;
    setVerification("pending");
    setFeedback({ tone: "success", title: "Verification requested", message: "If a verification email is needed for this address, we’ve requested one. Check your inbox and spam folder." });
    startCooldown(result.retryAfter);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || cooldown) return;
    const checked = validateAuth(mode, values);
    setErrors(checked.errors);
    if (Object.keys(checked.errors).length) { focusError(checked.errors); return; }
    if (mode === "login") {
      const result = await execute(() => service.signIn(checked.data as LoginValues));
      if (!result) return;
      if (!result.ok) { failure(result); return; }
      if (!realSuccess(result)) return;
      if (!result.data.userId) { setFeedback(authErrorFeedback({ ok: false, code: "unknown", message: "" })); return; }
      router.replace(safeReturnTarget(result.data.redirectTo) ?? safeAuthRedirect(next));
    } else if (mode === "signup") {
      const result = await execute(() => service.signUp(checked.data as SignupValues));
      if (!result) return;
      if (!result.ok) { failure(result); return; }
      if (!realSuccess(result)) return;
      setValues((previous) => ({ ...previous, password: "", confirmPassword: "" }));
      setSignupDone(result.data.verificationRequired ? "verification" : "created");
    } else if (mode === "forgot") {
      const result = await execute(() => service.requestPasswordReset(checked.data as ForgotPasswordValues));
      if (!result) return;
      if (!result.ok) { failure(result); return; }
      if (!realSuccess(result)) return;
      setRequested(true);
      setFeedback({ tone: "success", title: "Request received", message: "If an account exists for this email, a password reset link will be sent. Check your inbox and spam folder if you have an account." });
      startCooldown(result.retryAfter);
    } else if (mode === "reset") {
      const result = await execute(() => service.resetPassword(checked.data as ResetPasswordValues));
      if (!result) return;
      if (!result.ok) { failure(result); if (result.code === "invalid_link" || result.code === "session_missing") setRecovery("invalid"); return; }
      if (!realSuccess(result) || !result.data.updated) return;
      setValues((previous) => ({ ...previous, password: "", confirmPassword: "" }));
      setResetDone(true);
    } else { await resend(); }
  }

  function field(name: "fullName" | "email", options: { placeholder: string; autoComplete: string; label: string; hint?: string }) {
    const id = `auth-${name}`;
    return <div className="auth-field"><label htmlFor={id}>{options.label}</label><Input id={id} name={name} type={name === "email" ? "email" : "text"} value={values[name]} placeholder={options.placeholder} autoComplete={options.autoComplete} autoCapitalize={name === "email" ? "none" : undefined} spellCheck={false} required disabled={!interactive || pending} aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `${id}-error` : options.hint ? `${id}-hint` : undefined} onChange={(event) => update(name, event.target.value)} />{options.hint && <small id={`${id}-hint`}>{options.hint}</small>}{errors[name] && <p className="auth-field-error" id={`${id}-error`}><CircleAlert size={14} aria-hidden="true" />{errors[name]}</p>}</div>;
  }

  function passwordField(name: "password" | "confirmPassword") {
    const id = `auth-${name}`;
    const primary = name === "password";
    const visible = show[name];
    const strength = primary && mode !== "login" ? passwordStrength(values.password) : null;
    return <div className="auth-field"><div className="auth-label-row"><label htmlFor={id}>{primary ? (mode === "reset" ? "New password" : "Password") : "Confirm password"}</label>{mode === "login" && primary && <Link href={authHref("/forgot-password", next)}>Forgot password?</Link>}</div><div className="auth-password"><Input id={id} name={name} type={visible ? "text" : "password"} value={values[name]} placeholder={primary ? (mode === "login" ? "Enter your password" : "Create a strong password") : "Re-enter your password"} autoComplete={mode === "login" ? "current-password" : "new-password"} autoCapitalize="none" spellCheck={false} required disabled={pending} aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `${id}-error${strength ? ` ${id}-hint` : ""}` : strength ? `${id}-hint` : undefined} onChange={(event) => update(name, event.target.value)} /><button type="button" className="auth-password-toggle" aria-label={`${visible ? "Hide" : "Show"} ${primary ? "password" : "confirm password"}`} aria-pressed={visible} aria-controls={id} title={`${visible ? "Hide" : "Show"} ${primary ? "password" : "confirm password"}`} disabled={pending} onClick={() => setShow((previous) => ({ ...previous, [name]: !previous[name] }))}>{visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}</button></div>{strength && <div className="auth-password-hint" id={`${id}-hint`}><p>Use at least 8 characters. A unique passphrase of 15+ is recommended.</p><div className="auth-strength" data-strength={strength.score}><div className="auth-strength-bars" aria-hidden="true">{[1, 2, 3, 4].map((index) => <i key={index} className={index <= strength.score ? "filled" : ""} />)}</div><span aria-live="polite">{values.password ? `Strength: ${strength.label}` : "Password strength"}</span></div></div>}{errors[name] && <p className="auth-field-error" id={`${id}-error`}><CircleAlert size={14} aria-hidden="true" />{errors[name]}</p>}</div>;
  }

  function checkbox(name: "terms" | "newsletter") {
    const id = `auth-${name}`;
    return <div className="auth-check"><input id={id} name={name} type="checkbox" checked={values[name]} disabled={pending} required={name === "terms"} aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `${id}-error` : undefined} onChange={(event) => update(name, event.target.checked)} /><div><label htmlFor={id}>{name === "terms" ? <>I agree to the <Link href="/terms" onClick={(event) => event.stopPropagation()}>Terms</Link> and <Link href="/privacy" onClick={(event) => event.stopPropagation()}>Privacy Policy</Link>.</> : <>Send me the weekly ORINDLE newsletter <span>(optional).</span></>}</label>{errors[name] && <p className="auth-field-error" id={`${id}-error`}><CircleAlert size={14} aria-hidden="true" />{errors[name]}</p>}</div></div>;
  }

  function renderFeedback() {
    if (!feedback) return null;
    const FeedbackIcon = feedback.tone === "error" ? CircleAlert : feedback.tone === "success" ? Check : Info;
    return <div className={`auth-feedback auth-feedback-${feedback.tone}`} role={feedback.tone === "error" ? "alert" : "status"}><FeedbackIcon size={19} aria-hidden="true" /><div><strong>{feedback.title}</strong><p>{feedback.message}</p>{feedback.action === "resend" && <button type="button" className="auth-inline-action" disabled={pending || cooldown > 0} onClick={resend}>{cooldown > 0 ? `Resend in ${formatCooldown(cooldown)}` : "Resend verification email"}</button>}{feedback.action === "recover" && <Link className="auth-inline-action" href={mode === "verify" ? authHref("/verify-email", next) : authHref("/forgot-password", next)}>{mode === "verify" ? "Request verification again" : "Request a new reset link"}<ArrowRight size={14} aria-hidden="true" /></Link>}</div></div>;
  }

  const showPassword = mode === "login" || mode === "signup" || mode === "reset";
  const showEmail = mode !== "reset";
  const invalidRecovery = mode === "reset" && recovery === "invalid";
  const verified = mode === "verify" && verification === "verified";

  return <section className={`auth-panel auth-panel-${mode}`} aria-labelledby="auth-title" data-auth-availability={service.available ? "connected" : "unavailable"}>
    <header className="auth-panel-header"><span className="auth-symbol"><Icon size={27} strokeWidth={2} aria-hidden="true" /></span><p className="auth-eyebrow">{content.eyebrow}</p><h1 id="auth-title">{content.title}<span>{content.punctuation}</span></h1><p>{content.description}</p></header>
    {!service.available && <div className="auth-notice" id="auth-development" role="note"><Info size={18} aria-hidden="true" /><div><strong>Frontend preview</strong><p>{notices[mode]}</p></div></div>}
    {signupDone ? <div className="auth-result"><span className="auth-result-icon"><Mail size={28} aria-hidden="true" /></span><h2>{signupDone === "verification" ? "Check your inbox." : "Your account was created."}</h2><p>{signupDone === "verification" ? <>Open the verification link for <strong>{values.email}</strong> to confirm your email address. Check your spam folder if it’s not there.</> : "You can now sign in to ORINDLE."}</p>{signupDone === "verification" && <Link className="button button-primary" href={authHref("/verify-email", next)}>Go to email verification<ArrowRight size={17} aria-hidden="true" /></Link>}<Link className={signupDone === "verification" ? "auth-inline-action" : "button button-primary"} href={authHref("/login", next)}>Back to sign in<ArrowRight size={15} aria-hidden="true" /></Link></div> : resetDone ? <div className="auth-result"><span className="auth-result-icon"><ShieldCheck size={28} aria-hidden="true" /></span><h2>Password updated.</h2><p>You can now sign in with your new password.</p><Link className="button button-primary" href={authHref("/login", next)}>Go to sign in<ArrowRight size={17} aria-hidden="true" /></Link></div> : invalidRecovery ? <div className="auth-result"><span className="auth-result-icon"><KeyRound size={28} aria-hidden="true" /></span><h2>This link is invalid or expired.</h2><p>Links can only be used once and may expire. Request a new reset link to continue.</p><Link className="button button-primary" href={authHref("/forgot-password", next)}>Request a new reset link<ArrowRight size={17} aria-hidden="true" /></Link></div> : verified ? <div className="auth-result"><span className="auth-result-icon"><BadgeCheck size={28} aria-hidden="true" /></span><h2>Email verified.</h2><p>Your email address has been verified. You can now sign in.</p><Link className="button button-primary" href={authHref("/login", next)}>Go to sign in<ArrowRight size={17} aria-hidden="true" /></Link></div> : <>
      {verification === "pending" && <p className="auth-pending"><Mail size={18} aria-hidden="true" />If you’ve already requested verification, check your inbox and spam folder for the latest link.</p>}
      {verification === "invalid" && <div className="auth-feedback auth-feedback-error" role="alert"><CircleAlert size={19} aria-hidden="true" /><div><strong>This verification link is invalid or expired.</strong><p>Request another verification email below.</p></div></div>}
      <form ref={form} className="auth-form" noValidate onSubmit={submit} aria-busy={pending}>
        {mode === "signup" && field("fullName", { label: "Full name", placeholder: "Your name", autoComplete: "name" })}
        {showEmail && field("email", { label: "Email address", placeholder: "you@example.com", autoComplete: mode === "login" ? "username" : "email" })}
        {showPassword && passwordField("password")}
        {(mode === "signup" || mode === "reset") && passwordField("confirmPassword")}
        {mode === "signup" && <div className="auth-consents">{checkbox("terms")}{checkbox("newsletter")}</div>}
        {renderFeedback()}
        <Button type="submit" className="auth-submit" disabled={!interactive || pending || cooldown > 0} aria-describedby={!service.available ? "auth-development" : undefined}>{pending ? <><LoaderCircle size={19} className="spin" aria-hidden="true" />{content.pending}</> : <>{mode === "forgot" && requested ? "Resend reset email" : content.button}<ArrowRight size={18} aria-hidden="true" /></>}</Button>
        {cooldown > 0 && <p className="auth-cooldown" aria-live="off">{mode === "forgot" || mode === "verify" || feedback?.action === "resend" ? "You can request another email in" : "You can try again in"} <strong>{formatCooldown(cooldown)}</strong>.</p>}
      </form>
    </>}
    <div className="auth-panel-footer">{mode === "login" ? <><p>New to ORINDLE? <Link href={authHref("/signup", next)}>Create an account<ArrowRight size={14} aria-hidden="true" /></Link></p><Link className="auth-secondary" href={authHref("/verify-email", next)}>Need to verify your email?</Link></> : mode === "signup" ? <p>Already have an account? <Link href={authHref("/login", next)}>Sign in<ArrowRight size={14} aria-hidden="true" /></Link></p> : mode === "forgot" ? <Link href={authHref("/login", next)}><ArrowLeft size={15} aria-hidden="true" />Back to sign in</Link> : mode === "reset" ? <><p>Missing or expired link? <Link href={authHref("/forgot-password", next)}>Request a new reset link<ArrowRight size={14} aria-hidden="true" /></Link></p><Link className="auth-secondary" href={authHref("/login", next)}><ArrowLeft size={14} aria-hidden="true" />Back to sign in</Link></> : <><p>Already verified? <Link href={authHref("/login", next)}>Sign in<ArrowRight size={14} aria-hidden="true" /></Link></p><Link className="auth-secondary" href={authHref("/signup", next)}>Create an account</Link></>}</div>
  </section>;
}
