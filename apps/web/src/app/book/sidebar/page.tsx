import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";

export const metadata: Metadata = {
  title: "Book Sidebar advertising",
  description: "Reserve a Sidebar advertising campaign on ORINDLE — $99 USD/month.",
  alternates: { canonical: "/book/sidebar" },
};

export default function BookSidebarPage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Advertise", href: "/advertise" },
            { label: "Book Sidebar" },
          ]}
        />
        <PhaseShell
          title="Booking a Sidebar campaign"
          phase="Booking and payments — build phases 2 and 7"
          primaryHref="/advertise/sidebar"
          primaryLabel="Sidebar details"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            Campaign checkout is built with the advertiser flow and connected to
            Dodo Payments subscriptions. Pricing is final: $99 USD per month,
            recurring, cancellable anytime.
          </p>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
