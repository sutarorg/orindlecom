import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: "About ORINDLE — the SaaS and AI product discovery marketplace.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
        <PhaseShell
          title="About ORINDLE"
          phase="Supporting pages build phase 6"
          primaryHref="/"
          primaryLabel="Back to homepage"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            ORINDLE is a SaaS and AI product discovery marketplace. Founders
            publish products free and instantly after automated validation;
            visitors discover, upvote, bookmark and discuss what is useful.
            Advertising is a separate, clearly labelled paid system. Contact:{" "}
            <a href={`mailto:${siteConfig.contactEmail}`} className="font-medium text-foreground underline underline-offset-4">
              {siteConfig.contactEmail}
            </a>
            .
          </p>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
