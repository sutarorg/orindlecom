import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How ORINDLE handles personal data.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy" }]} />
        <PhaseShell
          title="Privacy policy"
          phase="Supporting pages build phase 6"
          primaryHref="/"
          primaryLabel="Back to homepage"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            The full policy is written in the supporting-pages phase. What is
            already true: bookmarks are private to your account, founder
            profiles expose only public fields, and newsletter signup requires
            explicit consent.
          </p>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
