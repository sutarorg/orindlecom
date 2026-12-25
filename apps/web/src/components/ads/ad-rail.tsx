"use client";

import { useEffect, useState } from "react";

import type { AdCreative } from "@orindle/shared";
import { AD_INVENTORY } from "@orindle/shared";

import {
  AdRotationControls,
  useAdRotation,
} from "@/components/ads/ad-rotator";
import { SidebarAdCreative } from "@/components/ads/sidebar-ad-creative";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * One rail slot with its own fair rotation offset so the four positions show
 * different creatives from the same eligible pool.
 */
function RailSlot({
  pool,
  offset,
  label,
}: {
  pool: AdCreative[];
  offset: number;
  label: string;
}) {
  const { creative, paused, togglePaused, next } = useAdRotation(
    pool,
    AD_INVENTORY.rotationIntervalMs,
    offset,
  );

  return (
    <div className="relative">
      <div className="h-[248px] w-full">
        <SidebarAdCreative creative={creative} className="h-full" />
      </div>
      <div className="absolute right-1.5 top-1.5 rounded-md bg-background/90 backdrop-blur">
        <AdRotationControls
          paused={paused}
          onTogglePause={togglePaused}
          onNext={next}
          label={label}
          compact
        />
      </div>
    </div>
  );
}

/**
 * Desktop advertising rail: exactly four visual positions per side.
 * - dimensions are reserved by the fixed slot heights (no layout shift);
 * - unsold inventory renders the neutral house card;
 * - the schedule is fetched once and cached by the client.
 */
export function AdRail({ side }: { side: "left" | "right" }) {
  const [pool, setPool] = useState<AdCreative[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/advertising/rotation?type=sidebar", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("rotation unavailable");
        const envelope = (await response.json()) as {
          data: { creatives: AdCreative[] } | null;
          error: { code: string; message: string } | null;
        };
        if (envelope.error || !envelope.data) {
          throw new Error(envelope.error?.message ?? "rotation unavailable");
        }
        if (!cancelled) setPool(envelope.data.creatives);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const offsetStep = pool.length === 0 ? 1 : Math.max(1, Math.ceil(pool.length / 4));

  return (
    <aside
      aria-label={`${side} advertising rail`}
      className={cn(
        "sticky top-24 hidden self-start rails:block",
        side === "left" ? "order-first" : "order-last",
      )}
    >
      <div className="flex w-full flex-col gap-3">
        {loading && !failed ? (
          Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-[248px] w-full rounded-lg" />
          ))
        ) : (
          Array.from({ length: 4 }, (_, index) => (
            <RailSlot
              key={index}
              pool={pool}
              offset={index * offsetStep}
              label={`${side} sidebar`}
            />
          ))
        )}
      </div>
    </aside>
  );
}
