import assert from "node:assert/strict";
import test from "node:test";
import { publicService } from "../apps/web/lib/services";
import { getNextLaunchBoundary } from "../apps/web/lib/weeks";
import { normalizeWebsite } from "../apps/web/lib/utils";
import { getLaunchWeek, getWeekLabel } from "../apps/web/lib/weeks";

test("empty frontend services never fabricate products or analytics", async () => {
  assert.deepEqual(await publicService.listProducts(), { products: [], total: 0, page: 1, pageSize: 20, hasMore: false });
  assert.deepEqual(await publicService.getAnalytics(), { visitors: 0, pageViews: 0, visitsSent: 0 });
  assert.deepEqual(await publicService.getCampaigns("sidebar"), []);
  assert.equal(await publicService.getProduct("not-a-product"), null);
  assert.deepEqual(await publicService.listComments("not-a-product"), []);
  assert.equal((await publicService.getCategoryCounts())["ai-coding"], 0);
  assert.equal((await publicService.getLaunchCycle()).boundary, getNextLaunchBoundary());
});

test("mutations are explicit unavailable states, never fake success", async () => {
  assert.equal((await publicService.subscribeNewsletter("maker@example.com", true)).ok, false);
  assert.equal((await publicService.submitProduct("https://example.com")).ok, false);
  assert.equal((await publicService.vote("test-id")).ok, false);
});

test("website validation rejects unsafe and invalid inputs", () => {
  assert.equal(normalizeWebsite("yourproduct.com"), "https://yourproduct.com/");
  assert.equal(normalizeWebsite("https://example.com/path"), "https://example.com/path");
  assert.equal(normalizeWebsite("javascript:alert(1)"), null);
  assert.equal(normalizeWebsite("https://user:pass@example.com"), null);
  assert.equal(normalizeWebsite("not a website"), null);
});

test("ISO launch week uses real UTC Monday boundaries", () => {
  const week = getLaunchWeek(new Date("2026-12-25T12:00:00Z"));
  assert.equal(week.id, "2026-52");
  assert.equal(week.start, "2026-12-21T00:00:00.000Z");
  assert.equal(week.end, "2026-12-27T00:00:00.000Z");
  assert.equal(getWeekLabel(week), "Dec 21–27");
  assert.equal(getWeekLabel(getLaunchWeek(new Date("2026-12-30T12:00:00Z"))), "Dec 28–Jan 3");
});
