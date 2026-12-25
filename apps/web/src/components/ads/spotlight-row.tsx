"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

import type { AdCreative } from "@orindle/shared";
import { AD_INVENTORY } from "@orindle/shared";

import {
  AdRotationControls,
  useAdRotation,
} from "@/components/ads/ad-rotator";
import { Monogram } from "@/components/shared/monogram";
import { HouseAdCard } from "@/components/ads/ad-rotator";
import { cn } from "@/lib/utils";

/**
 * Homepage Spotlight positions — exactly three, immediately below the top
 * three launches, never on any other public page. Fixed height reserves the
 * layout; rotation is type-compatible (Spotlight pool only).
 */
function SpotlightBanner({
  creative,
  paused,
  onTogglePause,
  onNext,
  label,
}: {
  creative: AdCreative | null;
  paused: boolean;
  onTogglePause: () => void;
  onNext: () => void;
  label: string;
}) {
  return (
    <div className="relative min-w-0">
      <div className="h-24 w-full min-w-0 md:h-28">
        {creative ? (
          <a
            href={creative.destinationUrl}
            rel="sponsored nofollow"
            target="_blank"
            className="group flex h-full w-full min-w-0 items-center gap-3 rounded-xl border border-border bg-card px-3 py-3 transition-colors hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:gap-4 md:px-6"
          >
            <Monogram name={creative.brandName} size="lg" className="size-10 rounded-lg md:size-14" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-foreground md:text-base">
                {creative.brandName} — {creative.headline}
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted-foreground md:text-sm">
                {creative.description}
              </span>
            </span>
            <span className="hidden shrink-0 items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground sm:inline-flex group-hover:bg-muted">
              Learn more
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </span>
          </a>
        ) : (
          <HouseAdCard className="h-full rounded-xl" />
        )}
      </div>
      <div className="absolute right-2 top-2 rounded-md bg-background/90 backdrop-blur">
        <AdRotationControls
          paused={paused}
          onTogglePause={onTogglePause}
          onNext={onNext}
          label={label}
          compact
        />
      </div>
    </div>
  );
}

export function SpotlightRow() {
  const [pool, setPool] = useState<AdCreative[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/advertising/rotation?type=spotlight", { cache: "no-store" })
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

  // One rotation state per position keeps the three banners independent.
  const slotA = useAdRotation(pool, AD_INVENTORY.rotationIntervalMs, 0);
  const slotB = useAdRotation(pool, AD_INVENTORY.rotationIntervalMs, 1);
  const slotC = useAdRotation(pool, AD_INVENTORY.rotationIntervalMs, 2);

  const slots = [
    { rotation: slotA, label: "Spotlight position 1" },
    { rotation: slotB, label: "Spotlight position 2" },
    { rotation: slotC, label: "Spotlight position 3" },
  ];

  return (
    <section
      aria-label="Sponsored spotlight"
      className={cn("grid min-w-0 grid-cols-1 gap-3")}
    >
      {loading
        ? Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="h-24 w-full animate-pulse rounded-xl bg-muted md:h-28"
              aria-hidden="true"
            />
          ))
        : slots.map(({ rotation, label }) => (
            <SpotlightBanner
              key={label}
              creative={rotation.creative}
              paused={rotation.paused}
              onTogglePause={rotation.togglePaused}
              onNext={rotation.next}
              label={label}
            />
          ))}
    </section>
  );
}
