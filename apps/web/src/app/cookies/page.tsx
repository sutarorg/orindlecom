import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";

export const metadata: Metadata = {
  title: "Cookie preferences",
  description: "How ORINDLE uses cookies and how to control them.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cookies" }]} />
        <PhaseShell
          title="Cookie preferences"
          phase="Supporting pages build phase 6"
          primaryHref="/"
          primaryLabel="Back to homepage"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            ORINDLE keeps cookies minimal: essential session cookies only, with
            no advertising trackers. The cookie preference controls are built
            in the supporting-pages phase.
          </p>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
