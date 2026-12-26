import assert from "node:assert/strict";
import test from "node:test";
import {
  dashboardChangelogSchema,
  dashboardCtr,
  dashboardFilter,
  dashboardInitials,
  dashboardNumber,
  dashboardProductHref,
  dashboardProductSchema,
  dashboardProfileSchema,
  dashboardTitle,
  emptyDashboardPreferences,
  emptyDashboardProduct,
  emptyDashboardProfile,
} from "../apps/web/lib/dashboard";
import {
  dashboardOptimistic,
  dashboardPreferenceValue,
  dashboardProfileValue,
  dashboardService,
} from "../apps/web/lib/dashboard-service";

const validProduct = {
  ...emptyDashboardProduct,
  name: "Useful tool",
  tagline: "A useful independent tool",
  url: "https://example.com",
  category: "productivity",
};
const validProfile = {
  ...emptyDashboardProfile,
  name: "A Maker",
  username: "a_maker",
  bio: "Building useful things.",
};

test("dashboard routes and titles are explicit and never use fake identities", () => {
  assert.equal(dashboardTitle("/dashboard"), "Overview");
  assert.equal(dashboardTitle("/dashboard/products/new"), "Launch a product");
  assert.equal(dashboardTitle("/dashboard/products/abc"), "Product editor");
  assert.equal(dashboardTitle("/dashboard/notifications"), "Notifications");
  assert.equal(
    dashboardProductHref("owner product"),
    "/dashboard/products/owner%20product",
  );
  assert.equal(dashboardInitials("A Maker"), "AM");
  assert.equal(dashboardInitials(""), "");
  assert.deepEqual(dashboardProfileValue(null), emptyDashboardProfile);
  assert.deepEqual(dashboardPreferenceValue(null), emptyDashboardPreferences);
});

test("dashboard service exposes no session, owner records or fabricated analytics", async () => {
  assert.equal(dashboardService.available, false);
  assert.equal(await dashboardService.getSession(), null);
  assert.deepEqual(await dashboardService.getOverview(), {
    metrics: null,
    activity: [],
  });
  assert.deepEqual(await dashboardService.getProducts(), []);
  assert.equal(await dashboardService.getProduct("someone-else"), null);
  assert.equal(await dashboardService.getProfile(), null);
  assert.deepEqual(await dashboardService.getSaved(), []);
  assert.deepEqual(await dashboardService.getBookings(), []);
  assert.deepEqual(await dashboardService.getCampaigns(), []);
  assert.deepEqual(await dashboardService.getNotifications(), []);
  assert.deepEqual(await dashboardService.getAnalytics("products", "30"), {
    points: [],
    campaignPoints: [],
    topProducts: [],
  });
  assert.deepEqual(await dashboardService.getAnalytics("campaigns", "7"), {
    points: [],
    campaignPoints: [],
    topProducts: [],
  });
});

test("dashboard mutations are unavailable and never claim success", async () => {
  const results = await Promise.all([
    dashboardService.saveProduct(null, validProduct),
    dashboardService.publishUpdate("id", "Update", "Useful details."),
    dashboardService.archiveProduct("id"),
    dashboardService.saveProfile(validProfile),
    dashboardService.removeBookmark("id"),
    dashboardService.savePreferences(emptyDashboardPreferences),
    dashboardService.requestAccountDeletion(),
    dashboardService.signOut(),
    dashboardService.markNotificationsRead(),
    dashboardService.updateCampaign("id", {
      name: "A",
      pitch: "B",
      url: "https://example.com",
    }),
    dashboardService.manageSubscription("id", true),
    dashboardService.paymentHistory("id"),
  ]);
  for (const result of results) {
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.code, "unavailable");
  }
});

test("product schema validates basics and safe optional links without inventing a status", () => {
  assert.equal(dashboardProductSchema.safeParse(validProduct).success, true);
  assert.equal(
    dashboardProductSchema.safeParse({
      ...validProduct,
      url: "javascript:alert(1)",
    }).success,
    false,
  );
  assert.equal(
    dashboardProductSchema.safeParse({
      ...validProduct,
      category: "not-a-category",
    }).success,
    false,
  );
  assert.equal(
    dashboardProductSchema.safeParse({
      ...validProduct,
      github: "https://user:secret@example.com",
    }).success,
    false,
  );
  assert.equal(
    dashboardProductSchema.safeParse({
      ...validProduct,
      screenshots: Array.from({ length: 9 }, () => "blob:local"),
    }).success,
    false,
  );
  assert.equal("status" in dashboardProductSchema.shape, false);
});

test("profile schema validates a unique-username format and does not allow self-assigned badges", () => {
  assert.equal(dashboardProfileSchema.safeParse(validProfile).success, true);
  assert.equal(
    dashboardProfileSchema.safeParse({ ...validProfile, username: "Bad Name" })
      .success,
    false,
  );
  assert.equal(
    dashboardProfileSchema.safeParse({ ...validProfile, bio: " " }).success,
    false,
  );
  assert.equal(
    dashboardProfileSchema.safeParse({
      ...validProfile,
      website: "javascript:alert(1)",
    }).success,
    false,
  );
  assert.equal("verifiedMaker" in dashboardProfileSchema.shape, false);
  assert.equal("email" in dashboardProfileSchema.shape, false);
});

test("optimistic dashboard changes rollback on failure and thrown errors", async () => {
  const updates: number[] = [];
  const apply = (value: number) => updates.push(value);
  const failed = await dashboardOptimistic(2, 1, apply, async () => ({
    ok: false,
  }));
  assert.equal(failed.ok, false);
  assert.deepEqual(updates, [1, 2]);
  updates.length = 0;
  await assert.rejects(
    dashboardOptimistic(2, 1, apply, async () => {
      throw new Error("offline");
    }),
  );
  assert.deepEqual(updates, [1, 2]);
  updates.length = 0;
  await dashboardOptimistic(2, 1, apply, async () => ({ ok: true }));
  assert.deepEqual(updates, [1]);
});

test("changelog, filters and metric formatting stay honest", () => {
  assert.equal(
    dashboardChangelogSchema.safeParse({
      title: "New release",
      body: "A useful update for makers.",
    }).success,
    true,
  );
  assert.equal(
    dashboardChangelogSchema.safeParse({ title: "", body: "" }).success,
    false,
  );
  assert.deepEqual(
    dashboardFilter(
      [
        { name: "Useful tool", category: "productivity", status: "published" },
        { name: "Other", category: "ai", status: "archived" },
      ],
      "useful",
      "productivity",
      "published",
    ),
    [{ name: "Useful tool", category: "productivity", status: "published" }],
  );
  assert.equal(dashboardNumber(null), "—");
  assert.equal(dashboardNumber(0), "0");
  assert.equal(dashboardCtr(0, 0), "—");
  assert.equal(dashboardCtr(2, 100), "2.00%");
});
