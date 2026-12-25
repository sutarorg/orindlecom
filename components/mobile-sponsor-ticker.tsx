"use client";

import Link from "next/link";
import { ArrowRight, Megaphone, Pause, Play } from "lucide-react";
import type { Campaign } from "@/lib/types";
import { eligibleCampaigns } from "@/lib/ads";
import { useRotation } from "@/hooks/use-rotation";

export function MobileSponsorTicker({ campaigns }: { campaigns: Campaign[] }) {
  const { tick, paused, toggle } = useRotation(campaigns.length > 1);
  const pool = eligibleCampaigns(campaigns, "sidebar");
  const current = pool[tick % (pool.length || 1)];
  return <div className="mobile-sponsor-ticker" aria-label="Sponsored announcement">
    <Megaphone size={15} aria-hidden="true" /><span className="ticker-label">{current ? "SPONSORED" : "SIDEBAR"}</span>
    {current ? <a href={current.url} rel="sponsored noopener noreferrer" target="_blank">{current.name} — {current.pitch}<ArrowRight size={14} /></a> : <Link href="/advertise">Your brand here. <strong>$99/month</strong><ArrowRight size={14} /></Link>}
    {pool.length > 1 && <button aria-label={paused ? "Resume sponsor ticker" : "Pause sponsor ticker"} onClick={toggle}>{paused ? <Play size={14} /> : <Pause size={14} />}</button>}
  </div>;
}
