import type { Campaign, DisplaySlot, PlacementType } from "@/lib/types";

export function eligibleCampaigns(campaigns: Campaign[], type: PlacementType, now = Date.now()): Campaign[] {
  const unique = new Map<string, Campaign>();
  for (const campaign of campaigns) {
    if (campaign.type !== type || campaign.status !== "active") continue;
    if ((campaign.startsAt && new Date(campaign.startsAt).getTime() > now) || (campaign.endsAt && new Date(campaign.endsAt).getTime() <= now)) continue;
    unique.set(campaign.id, campaign);
  }
  return [...unique.values()].sort((a, b) => a.id.localeCompare(b.id));
}

export function scheduleCampaigns(campaigns: Campaign[], slots: DisplaySlot[], type: PlacementType, tick: number, now = Date.now()): (Campaign | null)[] {
  const pool = eligibleCampaigns(campaigns, type, now);
  if (pool.length === 0) return slots.map(() => null);
  return slots.map((slot) => slot.index < pool.length ? pool[(((tick % pool.length) + pool.length) % pool.length + slot.index) % pool.length] : null);
}

export function rotationTick(now = Date.now()) {
  return Math.floor(now / 5000);
}
