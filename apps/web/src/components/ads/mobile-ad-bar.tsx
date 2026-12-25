"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

import type { AdCreative } from "@orindle/shared";
import { AD_INVENTORY } from "@orindle/shared";

import {
  AdRotationControls,
  HouseAdCard,
  useAdRotation,
} from "@/components/ads/ad-rotator";
import { Monogram } from "@/components/shared/monogram";

/**
 * Mobile sticky sponsor bar — sits immediately below the header, rotates
 * eligible Sidebar campaigns every 5 seconds, and reserves a fixed height so
 * content never jumps. Spotlight never appears here (homepage banners only).
 */
export function MobileAdBar() {
  const [pool, setPool] = useState<AdCreative[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/advertising/rotation?type=sidebar", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const envelope = (await response.json()) as {
          data: { creatives: AdCreative[] } | null;
        };
        if (!cancelled && envelope.data) setPool(envelope.data.creatives);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const { creative, paused, togglePaused, next } = useAdRotation(
    pool,
    AD_INVENTORY.rotationIntervalMs,
  );

  return (
    <div className="sticky top-[57px] z-40 border-b border-border bg-background/95 backdrop-blur rails:hidden">
      <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center gap-2 px-4">
        {loading ? (
          <div className="h-10 flex-1 animate-pulse rounded-md bg-muted" aria-hidden="true" />
        ) : creative ? (
          <a
            href={creative.destinationUrl}
            rel="sponsored nofollow"
            target="_blank"
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md border border-border bg-card px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Monogram name={creative.brandName} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-foreground">
                {creative.brandName}
              </span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {creative.headline}
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </a>
        ) : (
          <div className="flex-1">
            <HouseAdCard compact label="Advertise with ORINDLE" />
          </div>
        )}
        <AdRotationControls
          paused={paused}
          onTogglePause={togglePaused}
          onNext={next}
          label="mobile sponsor bar"
          compact
        />
      </div>
    </div>
  );
}
