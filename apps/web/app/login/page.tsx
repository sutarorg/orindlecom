import { AuthShell } from "@/components/auth-shell";
import { AuthRoute } from "@/components/auth-form";
import { authMetadata } from "@/lib/auth-metadata";

export const metadata = authMetadata("Sign in", "Sign in to your ORINDLE account to launch products and join the community.");

export default function LoginPage() { return <AuthShell><AuthRoute mode="login" /></AuthShell>; }
