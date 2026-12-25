import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about ORINDLE.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />
        <PhaseShell
          title="Frequently asked questions"
          phase="Supporting pages build phase 6"
          primaryHref="/"
          primaryLabel="Back to homepage"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            Answers to common questions about publishing, advertising and
            accounts are written in the supporting-pages phase. Until then, the
            pricing and placement facts on this site are final and current.
          </p>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
