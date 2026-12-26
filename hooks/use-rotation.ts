"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FocusEvent } from "react";
import { rotationTick } from "@/lib/ads";

function subscribePreference(callback: () => void) {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  preference.addEventListener("change", callback);
  return () => preference.removeEventListener("change", callback);
}

export function useRotation(enabled: boolean, wallClock = true) {
  const [tick, setTick] = useState(0);
  const [manualPause, setManualPause] = useState<boolean | null>(null);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const current = useRef(0);
  const initialized = useRef(false);
  const reduced = useSyncExternalStore(subscribePreference, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);
  const paused = manualPause ?? reduced;

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    if (paused || focused || hidden || !enabled) return;
    let interval: number | undefined;
    const advance = () => {
      const next = !initialized.current && wallClock ? rotationTick() : current.current + 1;
      initialized.current = true;
      current.current = next;
      setTick(next);
    };
    const timeout = window.setTimeout(() => { advance(); interval = window.setInterval(advance, 5000); }, wallClock && !initialized.current ? 5000 - (Date.now() % 5000) : 5000);
    return () => { window.clearTimeout(timeout); if (interval) window.clearInterval(interval); };
  }, [paused, focused, hidden, enabled, wallClock]);

  const step = useCallback((direction: number) => {
    setManualPause(true);
    initialized.current = true;
    current.current += direction;
    setTick(current.current);
  }, []);
  const onFocusCapture = useCallback(() => setFocused(true), []);
  const onBlurCapture = useCallback((event: FocusEvent<HTMLElement>) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }, []);

  return { tick, paused, toggle: () => setManualPause(!paused), next: () => step(1), previous: () => step(-1), focusProps: { onFocusCapture, onBlurCapture } };
}
