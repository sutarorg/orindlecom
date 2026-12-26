import { expect, test } from "@playwright/test";

test("backend routes enforce origin, authorization and explicit disabled fallbacks", async ({ request }) => {
  test.skip(!!process.env.NEXT_PUBLIC_SUPABASE_URL, "These assertions exercise the explicitly unconfigured local fallback.");
  const crossOrigin = await request.post("/api/auth/login", { headers: { Origin: "https://evil.example" }, data: { email: "maker@example.com", password: "not-a-real-password" } });
  expect(crossOrigin.status()).toBe(403);
  expect(await crossOrigin.json()).toMatchObject({ ok: false, code: "forbidden" });
  const login = await request.post("/api/auth/login", { data: { email: "maker@example.com", password: "not-a-real-password" } });
  expect(login.status()).toBe(503);
  expect(await login.json()).toMatchObject({ ok: false, code: "unavailable" });
  expect(login.headers()["cache-control"]).toContain("no-store");
  const admin = await request.get("/api/admin/data");
  expect(admin.status()).toBe(401);
  expect(await admin.json()).toMatchObject({ ok: false, code: "unauthorized" });
  const webhook = await request.post("/api/webhooks/dodo", { data: { type: "payment.succeeded" } });
  expect(webhook.status()).toBe(503);
  expect(await webhook.json()).toMatchObject({ ok: false, code: "unavailable" });
  const contact = await request.post("/api/contact", { data: { name: "M", email: "invalid", subject: "x", message: "short" } });
  expect(contact.status()).toBe(422);
  expect(await contact.json()).toMatchObject({ ok: false, code: "validation" });
  const outbound = await request.get("/api/analytics/outbound?product=invalid");
  expect(outbound.status()).toBe(422);
  expect(await outbound.json()).toMatchObject({ ok: false, code: "validation" });
});
