import type { Metadata } from "next";
import Link from "next/link";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";

export const metadata: Metadata = {
  title: "Advertise",
  description:
    "Advertise on ORINDLE: Sidebar at $99 USD/month and Spotlight at $299 USD/month. Booking flows arrive with the advertiser build phase.",
  alternates: { canonical: "/advertise" },
};

export default function AdvertisePage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Advertise" }]} />
        <header className="mb-6 space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">Advertise</h1>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            Two paid placements, clearly separated from product rankings. Details
            and booking are built in the advertising phase; pricing is final.
          </p>
        </header>
        <PhaseShell
          title="Advertiser pages and booking"
          phase="Advertising build phase 2"
          primaryHref="/pricing"
          primaryLabel="See pricing"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            Sidebar advertising is $99 USD/month across eight desktop rail
            positions plus the mobile sponsor bar. Spotlight is $299 USD/month
            for three homepage banners directly below the top three launches.
            Rotation is fair round-robin every 5 seconds with pause and next
            controls. Campaign capacity is capped at 20 active campaigns.
          </p>
          <ul className="space-y-1.5 text-sm text-foreground">
            <li>· <Link href="/advertise/sidebar" className="font-medium underline underline-offset-4">Sidebar placement details</Link></li>
            <li>· <Link href="/advertise/spotlight" className="font-medium underline underline-offset-4">Spotlight placement details</Link></li>
            <li>· <Link href="/pricing" className="font-medium underline underline-offset-4">Full pricing</Link></li>
          </ul>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
