import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to ORINDLE to upvote, bookmark, comment and publish.",
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Sign in" }]} />
        <PhaseShell
          title="Sign in to ORINDLE"
          phase="Authentication build phase 3"
          primaryHref="/"
          primaryLabel="Back to homepage"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            Accounts unlock upvotes, bookmarks, comments and product publishing.
            Sign-in and registration pages are built in the authentication phase;
            the actions that need an account already explain this honestly.
          </p>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
