import test from "node:test";
import assert from "node:assert/strict";
import {
  adminInventory,
  adminNavigation,
  adminPages,
  adminTitle,
  campaignActionAllowed,
  confirmedRecurringRevenue,
  confirmedRevenue,
  crawlActionAllowed,
  emptyAdminData,
  filterAdminRows,
  validateAllocation,
} from "../apps/web/lib/admin";
import { adminService } from "../apps/web/lib/admin-service";
import { advertisingConfig } from "../apps/web/lib/config";
import { advertisingFormats } from "../apps/web/lib/advertising";
import { scheduleCampaigns } from "../apps/web/lib/ads";

const campaign = {
  id: "test",
  name: "Test",
  owner: "Owner",
  ownerId: "owner",
  type: "sidebar" as const,
  status: "paused" as const,
  url: "https://example.com",
  entitled: true,
  startsAt: "2026-01-01",
  endsAt: "2027-01-01",
  impressions: 0,
  clicks: 0,
  scheduled: 0,
};

test("admin routes include all required pages and distinct campaigns navigation", () => {
  assert.deepEqual(
    adminPages.map((page) => page.href),
    [
      "/admin",
      "/admin/products",
      "/admin/users",
      "/admin/reports",
      "/admin/advertisements",
      "/admin/campaigns",
      "/admin/bookings",
      "/admin/orders",
      "/admin/subscriptions",
      "/admin/crawls",
      "/admin/seo",
      "/admin/audit-logs",
      "/admin/settings",
    ],
  );
  assert.equal(adminNavigation.length, 3);
  assert.equal(adminTitle("/admin/products/"), "Products");
  assert.equal(adminTitle("/admin/campaigns"), "Campaigns");
});

test("admin inventory uses exactly the required 11 stable slot IDs", () => {
  assert.deepEqual(
    adminInventory.map((slot) => slot.id),
    [
      "LEFT_1",
      "LEFT_2",
      "LEFT_3",
      "LEFT_4",
      "RIGHT_1",
      "RIGHT_2",
      "RIGHT_3",
      "RIGHT_4",
      "SPOTLIGHT_1",
      "SPOTLIGHT_2",
      "SPOTLIGHT_3",
    ],
  );
  assert.equal(
    adminInventory.filter((slot) => slot.family === "sidebar").length,
    8,
  );
  assert.equal(
    adminInventory.filter((slot) => slot.family === "spotlight").length,
    3,
  );
  assert.equal(advertisingConfig.maxCampaigns, 20);
  assert.equal(advertisingConfig.sidebarAllocation, null);
  assert.equal(advertisingConfig.spotlightAllocation, null);
  assert.equal(advertisingConfig.rotationMilliseconds, 5000);
  assert.equal(advertisingFormats.sidebar.price, 99);
  assert.equal(advertisingFormats.spotlight.price, 299);
});

test("allocation validates whole numbers, combined cap and protection for paid campaigns", () => {
  assert.deepEqual(validateAllocation("", ""), {
    sidebar: null,
    spotlight: null,
    error: null,
  });
  assert.match(validateAllocation("5", "")!.error ?? "", /both/);
  assert.match(validateAllocation("-1", "1")!.error ?? "", /whole/);
  assert.match(validateAllocation("1.5", "1")!.error ?? "", /whole/);
  assert.match(validateAllocation("15", "6")!.error ?? "", /20/);
  assert.match(validateAllocation("3", "4", 4, 0)!.error ?? "", /paid/);
  assert.deepEqual(validateAllocation("11", "9", 4, 3), {
    sidebar: 11,
    spotlight: 9,
    error: null,
  });
});

test("campaign actions are gated and crawl retry/cancel states are explicit", () => {
  assert.equal(campaignActionAllowed(campaign, "resume"), true);
  assert.equal(
    campaignActionAllowed({ ...campaign, entitled: false }, "resume"),
    false,
  );
  assert.equal(
    campaignActionAllowed({ ...campaign, status: "ended" }, "resume"),
    false,
  );
  assert.equal(
    campaignActionAllowed({ ...campaign, status: "active" }, "pause"),
    true,
  );
  assert.equal(
    crawlActionAllowed(
      { status: "queued" } as Parameters<typeof crawlActionAllowed>[0],
      "cancel",
    ),
    true,
  );
  assert.equal(
    crawlActionAllowed(
      { status: "running" } as Parameters<typeof crawlActionAllowed>[0],
      "cancel",
    ),
    false,
  );
  assert.equal(
    crawlActionAllowed(
      { status: "partial" } as Parameters<typeof crawlActionAllowed>[0],
      "retry",
    ),
    true,
  );
  assert.equal(
    crawlActionAllowed(
      { status: "completed" } as Parameters<typeof crawlActionAllowed>[0],
      "retry",
    ),
    false,
  );
});

test("revenue counts only provider-confirmed records and recurring subscriptions", () => {
  const orders = [
    { amount: 99, status: "succeeded", confirmed: true },
    { amount: 299, status: "succeeded", confirmed: false },
    { amount: 99, status: "failed", confirmed: true },
  ] as Parameters<typeof confirmedRevenue>[0];
  const subscriptions = [
    { amount: 99, status: "active", confirmed: true },
    { amount: 299, status: "renewing", confirmed: true },
    { amount: 99, status: "cancelled", confirmed: true },
    { amount: 299, status: "active", confirmed: false },
  ] as Parameters<typeof confirmedRecurringRevenue>[0];
  assert.equal(confirmedRevenue(orders), 99);
  assert.equal(confirmedRecurringRevenue(subscriptions), 398);
});

test("admin frontend service is empty and mutations never fake success", async () => {
  assert.equal(adminService.available, false);
  assert.equal(await adminService.getSession(), null);
  const data = await adminService.getData();
  assert.deepEqual(data, emptyAdminData);
  assert.equal(data.products.length, 0);
  assert.equal(data.campaigns.length, 0);
  assert.equal(data.audit.length, 0);
  assert.equal(data.metrics.revenue.value, null);
  const result = await adminService.mutate({
    action: "Remove",
    resource: "product",
    resourceId: "x",
    reason: "test",
  });
  assert.equal(result.ok, false);
  if (!result.ok)
    assert.match(result.message, /not performed.*no audit entry/i);
});

test("admin filters combine status and search without mutating input", () => {
  const rows = [
    { id: "1", name: "Alpha", status: "published" },
    { id: "2", name: "Beta", status: "removed" },
  ];
  assert.deepEqual(filterAdminRows(rows, "alpha", "published", ["name"]), [
    rows[0],
  ]);
  assert.deepEqual(filterAdminRows(rows, "alpha", "removed", ["name"]), []);
  assert.equal(rows.length, 2);
});

test("admin scheduler keeps separate deterministic pools and no duplicate campaigns", () => {
  const campaigns = [
    { ...campaign, id: "a", status: "active" as const, pitch: "Test" },
    { ...campaign, id: "b", status: "active" as const, pitch: "Test" },
    {
      ...campaign,
      id: "c",
      type: "spotlight" as const,
      status: "active" as const,
      pitch: "Test",
    },
  ];
  const sidebar = adminInventory
    .filter((slot) => slot.family === "sidebar")
    .map((slot) => ({ id: slot.id, type: slot.family, index: slot.index }));
  const spotlight = adminInventory
    .filter((slot) => slot.family === "spotlight")
    .map((slot) => ({ id: slot.id, type: slot.family, index: slot.index }));
  const now = Date.parse("2026-06-01");
  const first = scheduleCampaigns(campaigns, sidebar, "sidebar", 0, now);
  assert.deepEqual(
    first.map((item) => item?.id),
    [
      "a",
      "b",
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ],
  );
  assert.deepEqual(
    scheduleCampaigns(campaigns, sidebar, "sidebar", 1, now).map(
      (item) => item?.id,
    ),
    [
      "b",
      "a",
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ],
  );
  assert.deepEqual(
    scheduleCampaigns(campaigns, spotlight, "spotlight", 0, now).map(
      (item) => item?.id,
    ),
    ["c", undefined, undefined],
  );
});
