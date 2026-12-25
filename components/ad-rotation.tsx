"use client";

import { Pause, Play } from "lucide-react";
import type { Campaign, DisplaySlot } from "@/lib/types";
import { scheduleCampaigns } from "@/lib/ads";
import { useRotation } from "@/hooks/use-rotation";
import { AdCard } from "@/components/ad-card";

export function AdRotation({ campaigns, slots }: { campaigns: Campaign[]; slots: DisplaySlot[] }) {
  const { tick, paused, toggle } = useRotation(campaigns.length > 1);
  const selected = scheduleCampaigns(campaigns, slots, "sidebar", tick);
  return <>
    {slots.map((slot, index) => <AdCard key={slot.id} slot={slot} campaign={selected[index]} />)}
    {campaigns.length > 1 && <button className="ad-pause" onClick={toggle} aria-label={paused ? "Resume sponsored rotation" : "Pause sponsored rotation"}>{paused ? <Play size={12} /> : <Pause size={12} />}{paused ? "Resume rotation" : "Pause rotation"}</button>}
  </>;
}
