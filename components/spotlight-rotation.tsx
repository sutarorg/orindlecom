"use client";

import { Pause, Play } from "lucide-react";
import { displaySlots } from "@/lib/config";
import { scheduleCampaigns } from "@/lib/ads";
import { useRotation } from "@/hooks/use-rotation";
import type { Campaign } from "@/lib/types";
import { SpotlightBanner } from "@/components/spotlight-banner";

export function SpotlightRotation({ campaigns }: { campaigns: Campaign[] }) {
  const { tick, paused, toggle } = useRotation(campaigns.length > 1);
  const slots = displaySlots.filter((slot) => slot.type === "spotlight");
  const selected = scheduleCampaigns(campaigns, slots, "spotlight", tick);
  return <>{slots.map((slot, index) => <SpotlightBanner key={slot.id} slot={slot} campaign={selected[index]} />)}{campaigns.length > 1 && <li className="spotlight-pause"><button onClick={toggle}>{paused ? <Play size={12} /> : <Pause size={12} />}{paused ? "Resume" : "Pause"} rotation</button></li>}</>;
}
