import assert from "node:assert/strict";
import test from "node:test";
import { advertisingFormats, bookingService, emptyBookingDetails, normalizeWebsite, validateBookingDetails } from "../apps/web/lib/advertising";
import { advertisingConfig } from "../apps/web/lib/config";
import { scheduleCampaigns } from "../apps/web/lib/ads";
import { displaySlots } from "../apps/web/lib/config";
import type { Campaign } from "../apps/web/lib/types";

const now = Date.UTC(2026, 11, 25);
const campaigns: Campaign[] = Array.from({ length: 6 }, (_, index) => ({ id: `test-${index}`, type: index < 4 ? "sidebar" : "spotlight", status: "active", name: `Synthetic ${index}`, pitch: "Isolated test fixture", url: "https://example.com", startsAt: "2026-01-01", endsAt: "2027-01-01" }));

test("advertising prices are recurring USD per campaign and allocation is not fixed", () => {
  assert.equal(advertisingFormats.sidebar.priceLabel, "$99 USD / month");
  assert.equal(advertisingFormats.spotlight.priceLabel, "$299 USD / month");
  assert.equal(advertisingConfig.maxCampaigns, 20);
  assert.equal(advertisingConfig.sidebarAllocation, null);
  assert.equal(advertisingConfig.spotlightAllocation, null);
  assert.equal(advertisingConfig.rotationMilliseconds, 5000);
});

test("booking details validate clearly and normalize safe websites", () => {
  assert.deepEqual(Object.keys(validateBookingDetails(emptyBookingDetails)), ["brand", "headline", "description", "website", "email"]);
  assert.equal(normalizeWebsite("example.com"), "https://example.com/");
  assert.equal(normalizeWebsite("javascript:alert(1)"), null);
  assert.equal(normalizeWebsite("https://user:password@example.com"), null);
  const valid = { brand: "Test brand", headline: "A clear headline", description: "A useful description for a product.", website: "https://example.com", email: "test@example.com", logoUrl: "" };
  assert.deepEqual(validateBookingDetails(valid), {});
  assert.ok(validateBookingDetails({ ...valid, logoUrl: "javascript:alert(1)" }).logoUrl);
});

test("checkout boundaries never report browser-return success", async () => {
  assert.deepEqual(await bookingService.getCheckoutStatus(), { status: "unavailable" });
  const checkout = await bookingService.continueToCheckout();
  assert.equal(checkout.ok, false);
  assert.match(checkout.message, /No payment was collected/);
  assert.match(checkout.message, /no campaign was activated/);
});

test("negative previous ticks stay deterministic and pools remain separate", () => {
  const sidebar = displaySlots.filter((slot) => slot.type === "sidebar");
  const spotlight = displaySlots.filter((slot) => slot.type === "spotlight");
  assert.deepEqual(scheduleCampaigns(campaigns, sidebar, "sidebar", -1, now), scheduleCampaigns(campaigns, sidebar, "sidebar", 3, now));
  assert.equal(scheduleCampaigns(campaigns, spotlight, "spotlight", 0, now).filter(Boolean).length, 2);
  assert.ok(scheduleCampaigns(campaigns, spotlight, "spotlight", 0, now).filter(Boolean).every((campaign) => campaign!.type === "spotlight"));
});
