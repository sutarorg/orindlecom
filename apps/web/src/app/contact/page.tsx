import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact the ORINDLE team at ${siteConfig.contactEmail}.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
        <PhaseShell
          title="Contact the ORINDLE team"
          phase="Supporting pages build phase 6"
          primaryHref="/"
          primaryLabel="Back to homepage"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            The fastest way to reach us right now is email:{" "}
            <a href={`mailto:${siteConfig.contactEmail}`} className="font-medium text-foreground underline underline-offset-4">
              {siteConfig.contactEmail}
            </a>
            . The full contact form is built in the supporting-pages phase.
          </p>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
