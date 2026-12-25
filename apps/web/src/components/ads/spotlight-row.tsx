"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Flame, Megaphone, Star } from "lucide-react";

import type { AdCreative } from "@orindle/shared";
import { AD_INVENTORY } from "@orindle/shared";

import {
  AdRotationControls,
  HouseAdCard,
  useAdRotation,
} from "@/components/ads/ad-rotator";
import { Monogram } from "@/components/shared/monogram";
import { cn } from "@/lib/utils";

/**
 * Homepage Spotlight positions — exactly three, immediately below the top
 * three launches, never on any other public page.
 *
 * Visual: each position keeps the approved pale-cream Spotlight surface and
 * adds a light editorial highlight tint + an icon chip, so the three placements
 * read as distinct without leaving the warm palette. Fixed height reserves the
 * layout; rotation is type-compatible (Spotlight pool only).
 */
const POSITION_VISUALS = [
  { icon: Star, tint: "bg-highlight-butter", ring: "ring-highlight-butter" },
  { icon: Flame, tint: "bg-highlight-peach", ring: "ring-highlight-peach" },
  { icon: Megaphone, tint: "bg-highlight-sage", ring: "ring-highlight-sage" },
] as const;

function SpotlightBanner({
  creative,
  paused,
  onTogglePause,
  onNext,
  label,
  visual,
}: {
  creative: AdCreative | null;
  paused: boolean;
  onTogglePause: () => void;
  onNext: () => void;
  label: string;
  visual: (typeof POSITION_VISUALS)[number];
}) {
  const Icon = visual.icon;
  return (
    <div className="relative min-w-0">
      <div
        className={cn(
          "h-24 w-full min-w-0 rounded-xl ring-1 md:h-28",
          visual.tint,
          visual.ring,
        )}
      >
        {creative ? (
          <a
            href={creative.destinationUrl}
            rel="sponsored nofollow"
            target="_blank"
            className="group flex h-full w-full min-w-0 items-center gap-3 px-3 py-3 transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:gap-4 md:px-6"
          >
            <span
              className={cn(
                "hidden shrink-0 items-center justify-center rounded-lg bg-card text-foreground sm:inline-flex",
                "size-10 rounded-lg md:size-12",
              )}
            >
              <Icon className="size-5 md:size-6" aria-hidden="true" />
            </span>
            <Monogram
              name={creative.brandName}
              size="lg"
              className="size-10 shrink-0 rounded-lg border border-border bg-card md:size-12"
            />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold text-foreground md:text-base">
                  {creative.brandName}
                </span>
                <span className="hidden shrink-0 rounded-full bg-card px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground sm:inline-block">
                  Sponsored
                </span>
              </span>
              <span className="mt-0.5 block truncate text-xs text-foreground/80 md:text-sm">
                {creative.headline}
              </span>
              <span className="mt-0.5 hidden truncate text-xs text-muted-foreground md:block">
                {creative.description}
              </span>
            </span>
            <span className="hidden shrink-0 items-center gap-1 rounded-full bg-foreground px-3 py-1.5 text-xs font-medium text-background sm:inline-flex group-hover:bg-foreground/90">
              Visit
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </span>
          </a>
        ) : (
          <HouseAdCard
            className="h-full rounded-xl border-0 ring-1 ring-border"
            compact={false}
          />
        )}
      </div>
      <div className="absolute right-2 top-2 rounded-md bg-card/90 shadow-sm backdrop-blur">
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

  const slotA = useAdRotation(pool, AD_INVENTORY.rotationIntervalMs, 0);
  const slotB = useAdRotation(pool, AD_INVENTORY.rotationIntervalMs, 1);
  const slotC = useAdRotation(pool, AD_INVENTORY.rotationIntervalMs, 2);

  const slots = [
    { rotation: slotA, label: "Spotlight position 1", visual: POSITION_VISUALS[0] },
    { rotation: slotB, label: "Spotlight position 2", visual: POSITION_VISUALS[1] },
    { rotation: slotC, label: "Spotlight position 3", visual: POSITION_VISUALS[2] },
  ];

  return (
    <section aria-label="Sponsored spotlight" className="grid min-w-0 grid-cols-1 gap-3">
      {loading
        ? Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className={cn(
                "h-24 w-full animate-pulse rounded-xl md:h-28",
                POSITION_VISUALS[index].tint,
              )}
              aria-hidden="true"
            />
          ))
        : slots.map(({ rotation, label, visual }) => (
            <SpotlightBanner
              key={label}
              creative={rotation.creative}
              paused={rotation.paused}
              onTogglePause={rotation.togglePaused}
              onNext={rotation.next}
              label={label}
              visual={visual}
            />
          ))}
    </section>
  );
}
