"use client";

import { ArrowUpRight } from "lucide-react";

import type { AdCreative } from "@orindle/shared";

import { Monogram } from "@/components/shared/monogram";
import { HouseAdCard } from "@/components/ads/ad-rotator";

/**
 * Paid sidebar creative — dimensions reserved by the parent slot before
 * content loads (no layout shift). External links are marked sponsored and
 * nofollow per the SEO blueprint link policy.
 */
export function SidebarAdCreative({
  creative,
  className,
}: {
  creative: AdCreative | null;
  className?: string;
}) {
  if (!creative) {
    return <HouseAdCard tint="bg-highlight-sand/60" className={className} />;
  }

  return (
    <a
      href={creative.destinationUrl}
      rel="sponsored nofollow"
      target="_blank"
      className="group flex h-full w-full flex-col justify-between gap-2 rounded-lg border border-border bg-gradient-to-b from-highlight-butter/70 to-card p-3 transition-colors hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start gap-2.5">
        <Monogram name={creative.brandName} size="sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight text-foreground">
            {creative.brandName}
          </p>
          <p className="mt-0.5 line-clamp-3 text-xs leading-snug text-foreground/80">
            {creative.headline}
          </p>
        </div>
      </div>
      {creative.description ? (
        <p className="line-clamp-2 text-xs leading-snug text-muted-foreground">
          {creative.description}
        </p>
      ) : null}
      <span className="inline-flex items-center gap-1 rounded-full bg-foreground px-2.5 py-1 text-[11px] font-medium text-background">
        Learn more
        <ArrowUpRight className="size-3" aria-hidden="true" />
      </span>
    </a>
  );
}
