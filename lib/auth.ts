import { z } from "zod";

import type { AuthMode } from "@/lib/auth-paths";
export { authHref, authRoutes, defaultAuthRedirect, isAuthPath, safeAuthRedirect, safeReturnTarget } from "@/lib/auth-paths";
export type { AuthMode } from "@/lib/auth-paths";

const email = z.string().trim().min(1, "Enter your email address.").max(254, "Use an email address under 255 characters.").refine((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Enter a valid email address, like you@example.com.").transform((value) => value.toLowerCase());
const password = z.string().refine((value) => value.trim().length > 0, "Enter a password.").refine((value) => Array.from(value).length >= 8, "Use at least 8 characters.").refine((value) => Array.from(value).length <= 128, "Use no more than 128 characters.");
const confirmation = z.string().min(1, "Confirm your password.");

export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password.") });
export const signupSchema = z.object({
  fullName: z.string().trim().refine((value) => Array.from(value).length >= 2, "Enter your full name (at least 2 characters).").refine((value) => Array.from(value).length <= 100, "Use 100 characters or fewer for your name."),
  email,
  password,
  confirmPassword: confirmation,
  terms: z.boolean().refine((value) => value, "Accept the Terms and Privacy Policy to continue."),
  newsletter: z.boolean(),
}).superRefine((values, context) => { if (values.confirmPassword && values.password !== values.confirmPassword) context.addIssue({ code: "custom", path: ["confirmPassword"], message: "Your passwords don’t match." }); });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ password, confirmPassword: confirmation }).superRefine((values, context) => { if (values.confirmPassword && values.password !== values.confirmPassword) context.addIssue({ code: "custom", path: ["confirmPassword"], message: "Your passwords don’t match." }); });
export const verificationSchema = z.object({ email });

export type LoginValues = z.infer<typeof loginSchema>;
export type SignupValues = z.infer<typeof signupSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type VerificationValues = z.infer<typeof verificationSchema>;
export type AuthField = "fullName" | "email" | "password" | "confirmPassword" | "terms" | "newsletter";
export type AuthErrors = Partial<Record<AuthField, string>>;
export type AuthFormValues = { fullName: string; email: string; password: string; confirmPassword: string; terms: boolean; newsletter: boolean };
export const emptyAuthValues: AuthFormValues = { fullName: "", email: "", password: "", confirmPassword: "", terms: false, newsletter: false };

export const authSchemas = { login: loginSchema, signup: signupSchema, forgot: forgotPasswordSchema, reset: resetPasswordSchema, verify: verificationSchema } as const;

export function validateAuth(mode: AuthMode, values: AuthFormValues): { errors: AuthErrors; data?: LoginValues | SignupValues | ForgotPasswordValues | ResetPasswordValues | VerificationValues } {
  const input = mode === "login" ? { email: values.email, password: values.password } : mode === "signup" ? values : mode === "reset" ? { password: values.password, confirmPassword: values.confirmPassword } : { email: values.email };
  const result = authSchemas[mode].safeParse(input);
  if (result.success) return { errors: {}, data: result.data };
  const errors: AuthErrors = {};
  for (const issue of result.error.issues) { const field = issue.path[0] as AuthField; if (field && !errors[field]) errors[field] = issue.message; }
  return { errors };
}

export type PasswordStrength = { score: 0 | 1 | 2 | 3 | 4; label: string };
export function passwordStrength(value: string): PasswordStrength {
  if (!value) return { score: 0, label: "Not entered" };
  const length = Array.from(value).length;
  if (value.trim().length === 0 || length < 8) return { score: 1, label: "Too short" };
  if (length > 128) return { score: 1, label: "Too long" };
  if (/^(.)\1+$/u.test(value) || /^(?:password|qwerty|12345678|letmein)/i.test(value)) return { score: 1, label: "Too predictable" };
  if (length >= 15) return { score: 4, label: "Strong" };
  if (length >= 12) return { score: 3, label: "Good" };
  return { score: 2, label: "Fair" };
}

export function cooldownSeconds(retryAfter?: number): number {
  if (typeof retryAfter !== "number" || !Number.isFinite(retryAfter)) return 60;
  return Math.max(0, Math.min(3600, Math.ceil(retryAfter)));
}

export function formatCooldown(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}
