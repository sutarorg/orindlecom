import type { ForgotPasswordValues, LoginValues, ResetPasswordValues, SignupValues, VerificationValues } from "@/lib/auth";

export type AuthErrorCode = "unavailable" | "invalid_credentials" | "email_not_confirmed" | "rate_limited" | "invalid_link" | "session_missing" | "validation" | "unknown";
export type AuthResult<T = undefined> = { ok: true; data: T; retryAfter?: number } | { ok: false; code: AuthErrorCode; message: string; retryAfter?: number };
export type VerificationState = "pending" | "verified" | "invalid";
export type RecoveryState = "ready" | "invalid";

export interface AuthService {
  readonly available: boolean;
  signIn(input: LoginValues): Promise<AuthResult<{ userId: string; redirectTo?: string }>>;
  signUp(input: SignupValues): Promise<AuthResult<{ verificationRequired: boolean }>>;
  requestPasswordReset(input: ForgotPasswordValues): Promise<AuthResult<{ requested: true }>>;
  resendVerification(input: VerificationValues): Promise<AuthResult<{ requested: true }>>;
  resetPassword(input: ResetPasswordValues): Promise<AuthResult<{ updated: true }>>;
  getVerificationState(): Promise<AuthResult<{ status: VerificationState }>>;
  getRecoveryState(): Promise<AuthResult<{ status: RecoveryState }>>;
}

export const authUnavailableMessages = {
  login: "Sign-in isn’t connected yet. No sign-in request was sent and you haven’t been signed in.",
  signup: "Account creation isn’t connected yet. No account was created and no verification email was sent.",
  forgot: "Password reset isn’t connected yet. No reset email was sent.",
  reset: "Password updates aren’t connected yet. No password was changed.",
  verify: "Email verification isn’t connected yet. No verification email was sent.",
} as const;

function unavailable(message: string): AuthResult<never> { return { ok: false, code: "unavailable", message }; }

/** Frontend-only boundary. Prompt 07 must replace this adapter; no credentials, cookies or fake successes. */
export const authService: AuthService = {
  available: false,
  async signIn() { return unavailable(authUnavailableMessages.login); },
  async signUp() { return unavailable(authUnavailableMessages.signup); },
  async requestPasswordReset() { return unavailable(authUnavailableMessages.forgot); },
  async resendVerification() { return unavailable(authUnavailableMessages.verify); },
  async resetPassword() { return unavailable(authUnavailableMessages.reset); },
  async getVerificationState() { return unavailable("Email verification isn’t connected yet. No verification status is available."); },
  async getRecoveryState() { return unavailable("Password recovery isn’t connected yet. No reset link has been validated."); },
};

export type AuthFeedback = { tone: "info" | "error" | "success"; title: string; message: string; action?: "resend" | "recover" | "login"; retryAfter?: number };

export function authErrorFeedback(result: Extract<AuthResult<unknown>, { ok: false }>): AuthFeedback {
  switch (result.code) {
    case "unavailable": return { tone: "info", title: "Not connected yet", message: result.message };
    case "invalid_credentials": return { tone: "error", title: "We couldn’t sign you in", message: "That email and password don’t match. Please try again." };
    case "email_not_confirmed": return { tone: "error", title: "Verify your email first", message: "Your email address hasn’t been verified. Check your inbox or request another verification email.", action: "resend" };
    case "rate_limited": return { tone: "error", title: "Too many attempts", message: "Please wait a little before trying again.", retryAfter: result.retryAfter };
    case "invalid_link": return { tone: "error", title: "This link is invalid or expired", message: "Links can only be used once and may expire. Request a new link to continue.", action: "recover" };
    case "session_missing": return { tone: "error", title: "We can’t verify this session", message: "Open the latest link from your email or request a new one.", action: "recover" };
    case "validation": return { tone: "error", title: "Check your details", message: "Please check the fields and try again." };
    default: return { tone: "error", title: "Something went wrong", message: "We couldn’t complete that request. Please try again." };
  }
}
