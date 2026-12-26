import assert from "node:assert/strict";
import test from "node:test";
import { profileMediaReference } from "../apps/web/lib/profile-media";
import { normalizeProductQuery, productPageNumber, productQuery, productWeekBounds } from "../apps/web/lib/product-query";
import { getNextLaunchBoundary, launchCountdown } from "../apps/web/lib/weeks";
import { profileSchema } from "../packages/shared/src/index";

const user = "11111111-1111-4111-8111-111111111111";
const media = "22222222-2222-4222-8222-222222222222";

test("profile media round-trips aliases and rejects foreign paths", () => {
  assert.deepEqual(profileMediaReference(undefined, user, "avatar"), { kind: "existing" });
  assert.deepEqual(profileMediaReference("", user, "avatar"), { kind: "empty" });
  assert.deepEqual(profileMediaReference(`/api/media/profile/${user}`, user, "avatar"), { kind: "existing" });
  assert.deepEqual(profileMediaReference(`/api/media/profile/${user}?cover=1`, user, "cover"), { kind: "existing" });
  assert.deepEqual(profileMediaReference(`/api/media/${media}`, user, "avatar"), { kind: "upload", id: media });
  assert.deepEqual(profileMediaReference(`/api/media/profile/${media}`, user, "avatar"), { kind: "invalid" });
  assert.deepEqual(profileMediaReference("https://example.com/avatar.png", user, "avatar"), { kind: "invalid" });
});

test("profile PATCH preserves omitted privacy and media", () => {
  const parsed = profileSchema.parse({ name: "A Maker", username: "a_maker" });
  assert.equal(parsed.publicProfile, undefined);
  assert.equal(parsed.avatarUrl, undefined);
  assert.equal(profileSchema.parse({ name: "A Maker", username: "a_maker", publicProfile: false }).publicProfile, false);
});

test("public API accepts search aliases and validates filters and bounded pages", () => {
  assert.deepEqual(productQuery(new URLSearchParams("search=hello&page=2&sort=newest&pricing=free")).data, { search: "hello", page: 2, sort: "newest", pricing: "free" });
  assert.deepEqual(productQuery(new URLSearchParams("q=hello&search=ignored")).data, { search: "hello" });
  for (const input of ["page=NaN", "page=-1", "page=1001", "sort=invalid", "pricing=invalid", "category=../../", "week=2026-99x"]) assert.equal(productQuery(new URLSearchParams(input)).success, false, input);
  assert.equal(productPageNumber(NaN), 1);
  assert.equal(productPageNumber(0), 1);
  assert.equal(productPageNumber(1001), 1000);
  assert.deepEqual(productWeekBounds("2026-W52"), { start: "2026-12-21T00:00:00.000Z", end: "2026-12-28T00:00:00.000Z" });
  assert.equal(productWeekBounds("2025-53"), null);
  assert.equal(productWeekBounds("2026-53")?.start, "2026-12-28T00:00:00.000Z");
  assert.equal(productQuery(new URLSearchParams("week=2025-53")).success, false);
  assert.equal(normalizeProductQuery({ page: NaN }).page, 1);
});

test("launch countdown uses real UTC Mondays and never goes negative", () => {
  const boundary = getNextLaunchBoundary(new Date("2026-12-25T12:00:00Z"));
  assert.equal(boundary, "2026-12-28T00:00:00.000Z");
  assert.equal(getNextLaunchBoundary(new Date("2026-12-28T00:00:00Z")), "2027-01-04T00:00:00.000Z");
  assert.equal(launchCountdown(boundary, new Date("2026-12-26T12:00:00Z")), "1d 12h 0m 0s");
  assert.equal(launchCountdown(boundary, new Date("2026-12-29T00:00:00Z")), "0d 0h 0m 0s");
  assert.equal(launchCountdown("invalid"), "");
});
