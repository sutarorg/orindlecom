import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";

export const metadata: Metadata = {
  title: "Sidebar advertising",
  description:
    "Sidebar advertising on ORINDLE: eight desktop rail positions plus the mobile sponsor bar for $99 USD/month.",
  alternates: { canonical: "/advertise/sidebar" },
};

export default function SidebarAdvertisePage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Advertise", href: "/advertise" },
            { label: "Sidebar" },
          ]}
        />
        <PhaseShell
          title="Sidebar placement — $99 USD/month"
          phase="Advertising build phase 2"
          primaryHref="/pricing"
          primaryLabel="See pricing"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            Eight desktop positions (four left, four right) plus the mobile
            sticky sponsor bar. Creatives rotate fairly within the Sidebar pool
            every 5 seconds; dimensions are reserved so nothing shifts. Unsold
            inventory shows a neutral “Advertise here” card — never a fake
            advertiser.
          </p>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
