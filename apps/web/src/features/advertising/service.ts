import "server-only";

import type { AdCreative, RotationSchedule, SpotlightPositions } from "@orindle/shared";
import { AD_INVENTORY } from "@orindle/shared";

import { fixturesEnabled } from "@/lib/fixtures";
import { fixtureSidebarAds, fixtureSpotlightAds } from "@/fixtures/data";

/**
 * Advertising rotation service.
 *
 * Contract (backend blueprint §1.3 / §9):
 * - Sidebar and Spotlight pools are strictly separate.
 * - Rotation interval is always 5,000 ms.
 * - Empty pools are legitimate unsold inventory: the UI renders the house
 *   "Advertise here" card — never a fabricated advertiser.
 * - No availability counts or capacity split are exposed (the split of the
 *   20-campaign cap is an unresolved admin decision).
 *
 * Prompt 7 replaces the fixture branch with the Supabase-backed scheduler
 * (paid, active, non-expired campaigns only; deterministic round-robin).
 */

function scheduleExpiry(): string {
  // Short-lived schedule: refresh at a controlled interval, not every tick.
  return new Date(Date.now() + 5 * 60 * 1000).toISOString();
}

export async function getRotationSchedule(): Promise<RotationSchedule> {
  const sidebar: AdCreative[] = fixturesEnabled() ? fixtureSidebarAds : [];
  const spotlight: AdCreative[] = fixturesEnabled() ? fixtureSpotlightAds : [];
  return {
    intervalMs: AD_INVENTORY.rotationIntervalMs,
    sidebar,
    spotlight,
    expiresAt: scheduleExpiry(),
  };
}

/** Exactly three homepage Spotlight positions (homepage only, below top 3). */
export async function getSpotlightPositions(): Promise<SpotlightPositions> {
  const pool = fixturesEnabled() ? fixtureSpotlightAds : [];
  const positions = [0, 1, 2].map((i) => pool[i] ?? null) as SpotlightPositions["positions"];
  return { positions };
}
