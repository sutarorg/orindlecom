"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, ChevronRight, Megaphone } from "lucide-react";

import type { AdCreative } from "@orindle/shared";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Fair round-robin ad rotation (backend blueprint §1.3):
 * - fixed interval (5,000 ms) and stable creative dimensions;
 * - pause / next controls always available;
 * - pauses automatically when the tab is hidden;
 * - respects prefers-reduced-motion (no automatic advance);
 * - never moves keyboard focus when the creative changes.
 *
 * The parent passes one pool; this hook rotates through it and reports the
 * current creative (or null when the pool is unsold).
 */
export function useAdRotation(
  pool: AdCreative[],
  intervalMs: number,
  offset = 0,
) {
  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const [index, setIndex] = useState(() =>
    pool.length === 0 ? 0 : offset % pool.length,
  );
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [hidden, setHidden] = useState(false);

  // Keep a stable paused state = user pause OR hidden tab OR reduced motion.
  const effectivePaused = paused || hidden || prefersReducedMotion;

  useEffect(() => {
    if (effectivePaused || pool.length === 0) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % pool.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [effectivePaused, pool.length, intervalMs]);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const next = useCallback(() => {
    setIndex((current) => (current + 1) % Math.max(pool.length, 1));
  }, [pool.length]);

  const creative = pool.length === 0 ? null : pool[index % pool.length];

  return {
    creative,
    paused: effectivePaused,
    togglePaused: () => setPaused((value) => !value),
    next,
    /** total in the eligible pool — shown as a neutral position counter */
    total: pool.length,
  };
}

export function AdRotationControls({
  paused,
  onTogglePause,
  onNext,
  label,
  compact = false,
}: {
  paused: boolean;
  onTogglePause: () => void;
  onNext: () => void;
  label: string;
  compact?: boolean;
}) {
  const pauseRef = useRef<HTMLButtonElement>(null);

  // Restore focus to the pause control only if focus was inside this control
  // group before a rotation tick (we never steal focus otherwise).
  useEffect(() => {
    const pauseButton = pauseRef.current;
    return () => {
      if (pauseButton && document.activeElement === null) {
        pauseButton.focus();
      }
    };
  }, []);

  const buttonClass = cn(
    "inline-flex items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors",
    "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    compact ? "size-7" : "size-8",
  );

  return (
    <div className="flex items-center gap-1">
      <span className="mr-0.5 hidden text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:inline">
        Sponsored
      </span>
      <Button
        ref={pauseRef}
        type="button"
        variant="ghost"
        size="icon"
        className={buttonClass}
        onClick={onTogglePause}
        aria-label={paused ? `Resume ${label} rotation` : `Pause ${label} rotation`}
        aria-pressed={paused}
      >
        {paused ? (
          <Play className="size-3.5" aria-hidden="true" />
        ) : (
          <Pause className="size-3.5" aria-hidden="true" />
        )}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={buttonClass}
        onClick={onNext}
        aria-label={`Next ${label} creative`}
        disabled={!paused && undefined}
      >
        <ChevronRight className="size-3.5" aria-hidden="true" />
      </Button>
    </div>
  );
}

/** Neutral unsold-inventory card — honest empty state, never fake advertisers. */
export function HouseAdCard({
  label = "Advertise with ORINDLE",
  href = "/advertise",
  compact = false,
  tint = "bg-muted/60",
  className,
}: {
  label?: string;
  href?: string;
  compact?: boolean;
  tint?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border text-center",
        tint,
        compact ? "gap-1 px-2 py-2" : "px-3 py-8",
        className,
      )}
    >
      <span className="inline-flex size-9 items-center justify-center rounded-lg bg-card text-foreground">
        <Megaphone className={cn(compact ? "size-3.5" : "size-4")} aria-hidden="true" />
      </span>
      <p className={cn("font-semibold text-foreground", compact ? "text-xs" : "text-sm")}>
        Advertise here
      </p>
      {!compact && (
        <p className="max-w-[200px] text-xs leading-relaxed text-muted-foreground">
          Reach founders and buyers discovering new products every day.
        </p>
      )}
      <a
        href={href}
        className={cn(
          "mt-1 inline-flex items-center rounded-md underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          compact ? "text-[11px]" : "text-xs font-medium",
        )}
      >
        {label}
      </a>
    </div>
  );
}
