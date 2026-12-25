import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create an ORINDLE account to publish products and join the community.",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Create account" }]} />
        <PhaseShell
          title="Create your ORINDLE account"
          phase="Authentication build phase 3"
          primaryHref="/submit"
          primaryLabel="Submit a product"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            Registration is built in the authentication phase. Publishing stays
            free and instant — an account only adds upvotes, bookmarks,
            comments and your founder profile.
          </p>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
