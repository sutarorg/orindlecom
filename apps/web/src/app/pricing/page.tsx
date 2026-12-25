import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  CircleDollarSign,
  Infinity as InfinityIcon,
  LayoutPanelLeft,
  Megaphone,
  RefreshCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { siteConfig, pricingConfig } from "@/config/site";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Product publishing on ORINDLE is free and instant. Advertising is separate: Sidebar at $99 USD/month and Spotlight at $299 USD/month, billed monthly.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Pricing" }]} />

        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Pricing
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Publishing a product is free — forever. Advertising is a separate,
            optional paid system with two placements, billed monthly. No
            one-time featured-launch fee exists.
          </p>
        </header>

        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {/* Free publishing */}
          <Card className="flex flex-col gap-3 p-6">
            <span className="flex size-10 items-center justify-center rounded-full bg-[#FEFBE9] text-foreground">
              <CircleDollarSign className="size-5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold text-foreground">Publish your product</h2>
            <p className="font-mono text-3xl font-semibold text-foreground">
              {pricingConfig.publishing.label}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {pricingConfig.publishing.blurb} Automated validation checks your
              website and details; there is no approval queue and no review
              wait. Your listing goes live the moment validation passes.
            </p>
            <ul className="space-y-2 text-sm text-foreground">
              <li className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Instant publication after validation
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Upvotes, bookmarks and comments
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Public founder profile and changelog
              </li>
            </ul>
            <Button asChild className="mt-auto w-full">
              <Link href="/submit">Launch now</Link>
            </Button>
          </Card>

          {/* Sidebar */}
          <Card className="flex flex-col gap-3 border-foreground/20 p-6">
            <span className="flex size-10 items-center justify-center rounded-full bg-card text-foreground">
              <LayoutPanelLeft className="size-5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold text-foreground">Sidebar advertising</h2>
            <p className="font-mono text-3xl font-semibold text-foreground">
              ${pricingConfig.sidebar.priceUsd}
              <span className="ml-1 text-sm font-normal text-muted-foreground">
                USD / month
              </span>
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {pricingConfig.sidebar.blurb} Your creative rotates fairly across
              the rail every 5 seconds, and the mobile sponsor bar carries
              Sidebar campaigns below the header.
            </p>
            <ul className="space-y-2 text-sm text-foreground">
              <li className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                8 desktop side-rail positions (4 left, 4 right)
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Mobile sticky sponsor bar
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Clearly labelled “Sponsored”
              </li>
            </ul>
            <Button asChild variant="outline" className="mt-auto w-full">
              <Link href="/advertise/sidebar">See Sidebar details</Link>
            </Button>
          </Card>

          {/* Spotlight */}
          <Card className="flex flex-col gap-3 p-6">
            <span className="flex size-10 items-center justify-center rounded-full bg-card text-foreground">
              <Megaphone className="size-5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold text-foreground">Spotlight advertising</h2>
            <p className="font-mono text-3xl font-semibold text-foreground">
              ${pricingConfig.spotlight.priceUsd}
              <span className="ml-1 text-sm font-normal text-muted-foreground">
                USD / month
              </span>
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {pricingConfig.spotlight.blurb} Three horizontal banners with a
              stable layout, shown to every homepage visitor.
            </p>
            <ul className="space-y-2 text-sm text-foreground">
              <li className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Homepage only — never mixed with Sidebar inventory
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Fixed dimensions, no layout shift
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Explicit Sponsored label + nofollow links
              </li>
            </ul>
            <Button asChild variant="outline" className="mt-auto w-full">
              <Link href="/advertise/spotlight">See Spotlight details</Link>
            </Button>
          </Card>
        </div>

        <Card className="mt-8 p-6">
          <h2 className="text-lg font-bold text-foreground">How billing works</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <RefreshCcw className="size-4" aria-hidden="true" />
                Monthly recurring
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Advertising renews automatically each month through Dodo
                Payments. Your campaign keeps its rotation slot until you cancel.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <XCircle className="size-4" aria-hidden="true" />
                Cancellation
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Cancel anytime from your advertiser dashboard. Access continues
                until the end of the paid period — no hidden cancellation steps
                and no retention dark patterns.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <ShieldCheck className="size-4" aria-hidden="true" />
                Independent of ranking
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Advertising never influences product rankings, search results or
                upvote counts. Paid placements are always labelled.
              </p>
            </div>
          </div>
          <Separator className="my-5" />
          <p className="text-sm text-muted-foreground">
            Campaign capacity is capped at 20 active campaigns across both
            placements. Ready to book? Compare the{" "}
            <Link
              href="/advertise"
              className="font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              advertising options
            </Link>{" "}
            or go straight to{" "}
            <Link
              href="/book/sidebar"
              className="font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              booking a Sidebar campaign
            </Link>
            .
          </p>
        </Card>

        <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
          <InfinityIcon className="size-4" aria-hidden="true" />
          Product publishing stays free. Advertising is optional and sold separately.
          Questions:{" "}
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {siteConfig.contactEmail}
          </a>
        </p>
      </PageContainer>
    </PublicShell>
  );
}
