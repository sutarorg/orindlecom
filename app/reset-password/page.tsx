import { AuthShell } from "@/components/auth-shell";
import { AuthRoute } from "@/components/auth-form";
import { authMetadata } from "@/lib/auth-metadata";

export const metadata = authMetadata("Set a new password", "Set a new password for your ORINDLE account after a verified recovery link.");

export default function ResetPasswordPage() { return <AuthShell><AuthRoute mode="reset" /></AuthShell>; }
