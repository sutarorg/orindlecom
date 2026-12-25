"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { rotationTick } from "@/lib/ads";

function subscribePreference(callback: () => void) {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  preference.addEventListener("change", callback);
  return () => preference.removeEventListener("change", callback);
}

export function useRotation(enabled: boolean) {
  const [tick, setTick] = useState(0);
  const [manualPause, setManualPause] = useState<boolean | null>(null);
  const reduced = useSyncExternalStore(subscribePreference, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);
  const paused = manualPause ?? reduced;
  useEffect(() => {
    if (paused || !enabled) return;
    let interval: number | undefined;
    const timeout = window.setTimeout(() => {
      setTick(rotationTick());
      interval = window.setInterval(() => setTick(rotationTick()), 5000);
    }, 5000 - (Date.now() % 5000));
    return () => { window.clearTimeout(timeout); if (interval) window.clearInterval(interval); };
  }, [paused, enabled]);
  return { tick, paused, toggle: () => setManualPause(!paused) };
}
