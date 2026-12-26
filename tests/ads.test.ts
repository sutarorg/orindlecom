import assert from "node:assert/strict";
import test from "node:test";
import { eligibleCampaigns, scheduleCampaigns } from "../apps/web/lib/ads";
import { displaySlots } from "../apps/web/lib/config";
import type { Campaign } from "../apps/web/lib/types";

const now = Date.UTC(2026, 11, 25);
const campaigns: Campaign[] = Array.from({ length: 10 }, (_, index) => ({ id: `test-${index}`, type: "sidebar", status: "active", name: `Synthetic ${index}`, pitch: "Isolated test fixture", url: "https://example.com", startsAt: "2026-01-01", endsAt: "2027-01-01" }));

test("11 stable physical slots exist, with exactly 8 Sidebar and 3 Spotlight", () => {
  assert.equal(displaySlots.length, 11);
  assert.equal(displaySlots.filter((slot) => slot.type === "sidebar").length, 8);
  assert.deepEqual(displaySlots.filter((slot) => slot.type === "spotlight").map((slot) => slot.id), ["SPOTLIGHT_1", "SPOTLIGHT_2", "SPOTLIGHT_3"]);
});

test("scheduler is deterministic and never duplicates a campaign in a viewport", () => {
  const slots = displaySlots.filter((slot) => slot.type === "sidebar");
  for (let tick = 0; tick < 20; tick++) {
    const selected = scheduleCampaigns(campaigns, slots, "sidebar", tick, now).filter(Boolean);
    assert.equal(new Set(selected.map((campaign) => campaign!.id)).size, selected.length);
    assert.deepEqual(scheduleCampaigns(campaigns, slots, "sidebar", tick, now), scheduleCampaigns([...campaigns].reverse(), slots, "sidebar", tick, now));
  }
});

test("fair scheduling gives every eligible campaign equal opportunity", () => {
  const slots = displaySlots.filter((slot) => slot.type === "sidebar");
  const counts = new Map<string, number>();
  for (let tick = 0; tick < 10; tick++) for (const campaign of scheduleCampaigns(campaigns, slots, "sidebar", tick, now)) if (campaign) counts.set(campaign.id, (counts.get(campaign.id) ?? 0) + 1);
  assert.equal(counts.size, 10);
  assert.ok([...counts.values()].every((count) => count === 8));
});

test("placement pools never mix and missing unique campaigns use house cards", () => {
  const sidebar = displaySlots.filter((slot) => slot.type === "sidebar");
  assert.equal(scheduleCampaigns(campaigns.slice(0, 2), sidebar, "sidebar", 0, now).filter(Boolean).length, 2);
  assert.equal(scheduleCampaigns(campaigns.slice(0, 2), sidebar, "sidebar", 0, now).filter((campaign) => campaign === null).length, 6);
  assert.equal(eligibleCampaigns(campaigns, "spotlight", now).length, 0);
});

test("expired, paused and duplicate campaigns are not eligible", () => {
  const pool = [campaigns[0], campaigns[0], { ...campaigns[1], status: "paused" as const }, { ...campaigns[2], endsAt: "2026-01-01" }];
  assert.deepEqual(eligibleCampaigns(pool, "sidebar", now).map((campaign) => campaign.id), ["test-0"]);
});
