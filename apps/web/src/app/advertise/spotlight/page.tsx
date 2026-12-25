import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";

export const metadata: Metadata = {
  title: "Spotlight advertising",
  description:
    "Spotlight advertising on ORINDLE: three homepage banners directly below the top three launches for $299 USD/month.",
  alternates: { canonical: "/advertise/spotlight" },
};

export default function SpotlightAdvertisePage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Advertise", href: "/advertise" },
            { label: "Spotlight" },
          ]}
        />
        <PhaseShell
          title="Spotlight placement — $299 USD/month"
          phase="Advertising build phase 2"
          primaryHref="/pricing"
          primaryLabel="See pricing"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            Exactly three horizontal banners on the homepage, immediately below
            the top three launches — never on product, category, founder,
            directory or guide pages. Each banner carries an explicit Sponsored
            label, stable dimensions and sponsored nofollow links.
          </p>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
