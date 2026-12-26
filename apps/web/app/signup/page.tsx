import { AuthShell } from "@/components/auth-shell";
import { AuthRoute } from "@/components/auth-form";
import { authMetadata } from "@/lib/auth-metadata";

export const metadata = authMetadata("Create your account", "Create a free ORINDLE account for independent products and makers.");

export default function SignupPage() { return <AuthShell><AuthRoute mode="signup" /></AuthShell>; }
