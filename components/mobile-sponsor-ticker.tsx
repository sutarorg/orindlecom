"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Megaphone, Pause, Play } from "lucide-react";
import type { Campaign } from "@/lib/types";
import { eligibleCampaigns } from "@/lib/ads";
import { useSidebarRotation } from "@/components/rotation-provider";
import { advertisingPriceLabel } from "@/lib/pricing";

export function MobileSponsorTicker({ campaigns }: { campaigns: Campaign[] }) {
  const { tick, paused, toggle, next, previous, focusProps } = useSidebarRotation();
  const pool = eligibleCampaigns(campaigns, "sidebar");
  const current = pool[((tick % (pool.length || 1)) + (pool.length || 1)) % (pool.length || 1)];
  return <div className="mobile-sponsor-ticker" aria-label="Sponsored announcement" {...focusProps}>
    <Megaphone size={15} aria-hidden="true" /><span className="ticker-label">{current ? "SPONSORED" : "SIDEBAR"}</span>
    {current ? <a href={current.url} rel="sponsored noopener noreferrer" target="_blank">{current.name} — {current.headline ?? current.pitch}<ArrowRight size={14} /></a> : <Link href="/advertise/sidebar">Your brand here. <strong>{advertisingPriceLabel("sidebar")}</strong><ArrowRight size={14} /></Link>}
    {pool.length > 1 && <div className="ticker-rotation-controls"><button aria-label="Previous sponsor ticker campaign" onClick={previous}><ChevronLeft size={14} /></button><button aria-label={paused ? "Resume sponsor ticker" : "Pause sponsor ticker"} onClick={toggle} aria-pressed={paused}>{paused ? <Play size={14} /> : <Pause size={14} />}</button><button aria-label="Next sponsor ticker campaign" onClick={next}><ChevronRight size={14} /></button></div>}
  </div>;
}
