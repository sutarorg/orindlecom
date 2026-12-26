import { AuthShell } from "@/components/auth-shell";
import { AuthRoute } from "@/components/auth-form";
import { authMetadata } from "@/lib/auth-metadata";

export const metadata = authMetadata("Verify your email", "Verify the email address for your ORINDLE account.");

export default function VerifyEmailPage() { return <AuthShell><AuthRoute mode="verify" /></AuthShell>; }
