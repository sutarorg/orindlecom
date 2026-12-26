import { AuthShell } from "@/components/auth-shell";
import { AuthRoute } from "@/components/auth-form";
import { authMetadata } from "@/lib/auth-metadata";

export const metadata = authMetadata("Forgot password", "Request password recovery instructions for your ORINDLE account.");

export default function ForgotPasswordPage() { return <AuthShell><AuthRoute mode="forgot" /></AuthShell>; }
