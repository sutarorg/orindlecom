"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { Campaign, DisplaySlot } from "@/lib/types";
import { eligibleCampaigns, scheduleCampaigns } from "@/lib/ads";
import { useSidebarRotation } from "@/components/rotation-provider";
import { AdCard } from "@/components/ad-card";

export function AdRotation({ campaigns, slots, controls = false }: { campaigns: Campaign[]; slots: DisplaySlot[]; controls?: boolean }) {
  const { tick, paused, toggle, next, previous, focusProps } = useSidebarRotation();
  const selected = scheduleCampaigns(campaigns, slots, "sidebar", tick);
  return <div className="ad-rotation-group" {...focusProps}>
    {slots.map((slot, index) => <AdCard key={slot.id} slot={slot} campaign={selected[index]} sequence={tick} />)}
    {controls && eligibleCampaigns(campaigns, "sidebar").length > 1 && <div className="ad-rotation-controls"><button className="ad-pause" onClick={previous} aria-label="Previous Sidebar campaigns"><ChevronLeft size={13} />Previous</button><button className="ad-pause" onClick={toggle} aria-label={paused ? "Resume sponsored rotation" : "Pause sponsored rotation"} aria-pressed={paused}>{paused ? <Play size={12} /> : <Pause size={12} />}{paused ? "Resume" : "Pause"}</button><button className="ad-pause" onClick={next} aria-label="Next Sidebar campaigns">Next<ChevronRight size={13} /></button></div>}
  </div>;
}
