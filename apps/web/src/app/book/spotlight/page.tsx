import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { PhaseShell } from "@/components/shared/phase-shell";

export const metadata: Metadata = {
  title: "Book Spotlight advertising",
  description: "Reserve a Spotlight advertising campaign on ORINDLE — $299 USD/month.",
  alternates: { canonical: "/book/spotlight" },
};

export default function BookSpotlightPage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Advertise", href: "/advertise" },
            { label: "Book Spotlight" },
          ]}
        />
        <PhaseShell
          title="Booking a Spotlight campaign"
          phase="Booking and payments — build phases 2 and 7"
          primaryHref="/advertise/spotlight"
          primaryLabel="Spotlight details"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            Spotlight campaigns are $299 USD per month, recurring, cancellable
            anytime. Booking opens with the advertiser flow and Dodo Payments
            subscription checkout.
          </p>
        </PhaseShell>
      </PageContainer>
    </PublicShell>
  );
}
