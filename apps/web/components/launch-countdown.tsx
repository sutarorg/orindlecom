"use client";

import { useEffect, useState } from "react";
import { getNextLaunchBoundary, launchCountdown } from "@/lib/weeks";

export function LaunchCountdown({ boundary, now }: { boundary: string; now: number }) {
  const [current, setCurrent] = useState({ boundary, value: launchCountdown(boundary, new Date(now)) });
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const next = getNextLaunchBoundary(now);
      setCurrent({ boundary: next, value: launchCountdown(next, now) });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className="launch-countdown" aria-live="off" title="The next launch week starts Monday at 00:00 UTC. Product submissions are always free and publish immediately after validation."><span>Next week in </span><time dateTime={current.boundary}>{current.value}</time></span>;
}
