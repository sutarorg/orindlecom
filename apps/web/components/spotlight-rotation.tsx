"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { displaySlots } from "@/lib/config";
import { eligibleCampaigns, scheduleCampaigns } from "@/lib/ads";
import { useRotation } from "@/hooks/use-rotation";
import type { Campaign } from "@/lib/types";
import { SpotlightBanner } from "@/components/spotlight-banner";

export function SpotlightRotation({ campaigns }: { campaigns: Campaign[] }) {
  const eligible = eligibleCampaigns(campaigns, "spotlight").length > 1;
  const { tick, paused, toggle, next, previous, focusProps } = useRotation(eligible);
  const slots = displaySlots.filter((slot) => slot.type === "spotlight");
  const selected = scheduleCampaigns(campaigns, slots, "spotlight", tick);
  return <>{slots.map((slot, index) => <SpotlightBanner key={slot.id} slot={slot} campaign={selected[index]} focusProps={focusProps} sequence={tick} />)}{eligible && <li className="spotlight-pause" {...focusProps}><div className="spotlight-rotation-controls"><button onClick={previous} aria-label="Previous Spotlight campaigns"><ChevronLeft size={13} />Previous</button><button onClick={toggle} aria-label={paused ? "Resume Spotlight rotation" : "Pause Spotlight rotation"} aria-pressed={paused}>{paused ? <Play size={12} /> : <Pause size={12} />}{paused ? "Resume" : "Pause"}</button><button onClick={next} aria-label="Next Spotlight campaigns">Next<ChevronRight size={13} /></button></div></li>}</>;
}
