import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "Terms that govern use of ORINDLE.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms" }]} />
        <PhaseShell
          title="Terms of service"
          phase="Supporting pages build phase 6"
          primaryHref="/"
          primaryLabel="Back to homepage"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            The complete terms are written in the supporting-pages phase. The
            core rules are already visible across the site: publishing is free
            and instant after validation, advertising is monthly and
            cancellable, and paid placements never influence rankings.
          </p>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
