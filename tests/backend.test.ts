import assert from "node:assert/strict";
import test from "node:test";
import { entitlementActive, entitlementEnd, fairSchedule, indexability, isPublicAddress, normalizedDomain, productSchema, renderTransactionalEmail, safeWebUrl, sameDomain } from "../packages/shared/src/index";
import { publicLinks } from "../apps/crawler-worker/src/network";
import { suggestionSchema } from "../apps/crawler-worker/src/ai";

const product = { name: "Synthetic tool", tagline: "A useful synthetic tool", website: "example.com", category: "other", pricing: "free" } as const;

test("public URL guard rejects credentials and private, loopback, link-local and metadata targets", () => {
  for (const value of ["http://127.0.0.1", "https://127.1", "https://10.0.0.1", "https://169.254.169.254", "https://[::1]", "https://[::ffff:127.0.0.1]", "https://localhost", "https://service.internal", "javascript:alert(1)", "https://user:pass@example.com", "https://example.com:8080"]) assert.equal(safeWebUrl(value), null, value);
  assert.equal(safeWebUrl("example.com/tool"), "https://example.com/tool");
  assert.equal(isPublicAddress("8.8.8.8"), true);
  assert.equal(isPublicAddress("192.168.1.1"), false);
  assert.equal(isPublicAddress("::ffff:127.0.0.1"), false);
});

test("domain and crawl selection stay root-first, same-domain, useful and bounded", () => {
  assert.equal(normalizedDomain("https://www.example.com/tool"), "example.com");
  assert.equal(sameDomain("https://example.com", "https://www.example.com/pricing"), true);
  assert.equal(sameDomain("https://example.com", "https://other.example"), false);
  const links = publicLinks("https://example.com", ["https://example.com/", "https://example.com/login", "https://example.com/privacy", "https://other.example/pricing", "https://example.com/image.png", "https://example.com/blog", "https://example.com/pricing", "https://example.com/features#top", "https://example.com/features#more", "https://example.com/about", "https://example.com/docs", "https://example.com/faq"]);
  assert.deepEqual(links, ["https://example.com/", "https://example.com/pricing", "https://example.com/features", "https://example.com/about", "https://example.com/docs"]);
  assert.deepEqual(publicLinks("https://example.com/start", ["https://example.com/start", "https://example.com/start#top"]), ["https://example.com/start"]);
});

test("product schema normalizes websites and rejects unsafe social links", () => {
  const parsed = productSchema.parse({ ...product, x: "https://example.com/profile" });
  assert.equal(parsed.website, "https://example.com/");
  assert.equal(parsed.x, "https://example.com/profile");
  assert.equal(productSchema.safeParse({ ...product, github: "javascript:alert(1)" }).success, false);
  assert.equal(productSchema.safeParse({ ...product, x: "http://127.0.0.1" }).success, false);
});

test("indexability is independent of publication and does not invent substantive content", () => {
  assert.deepEqual(indexability({ status: "removed", website: "https://example.com", description: "x".repeat(150), tagline: "Useful tagline" }), { indexable: false, reason: "not_published" });
  assert.deepEqual(indexability({ status: "published", website: "https://example.com", description: "short", tagline: "Useful tagline" }), { indexable: false, reason: "insufficient_original_information" });
  assert.equal(indexability({ status: "published", website: "https://example.com", description: "x".repeat(150), tagline: "Useful tagline" }).indexable, true);
  assert.equal(indexability({ status: "published", duplicate: true }).indexable, false);
});

test("AI suggestions explicitly support unknown pricing and evidence-only output", () => {
  const parsed = suggestionSchema.parse({ name: "", tagline: "", description: "", category: "other", features: [], tags: [], pricing: "unknown", platforms: [], confidence: "low", evidence: [], refusal: "No reliable evidence" });
  assert.equal(parsed.pricing, "unknown");
  assert.equal(parsed.refusal, "No reliable evidence");
});

test("transactional email escapes content and never accepts executable actions", () => {
  const email = renderTransactionalEmail("<script>", ["Hello <maker> & team"], { label: "Open", url: "https://example.com/?a=1&b=2" });
  assert.match(email.html, /&lt;script&gt;/);
  assert.match(email.html, /Hello &lt;maker&gt; &amp; team/);
  assert.match(email.html, /a=1&amp;b=2/);
  assert.throws(() => renderTransactionalEmail("Test", [], { label: "Bad", url: "javascript:alert(1)" }));
});

test("entitlement requires payment confirmation and rejects expired, failed and non-renewing states", () => {
  const now=Date.parse("2026-12-25T12:00:00Z"); const future="2026-12-26T12:00:00Z"; const past="2026-12-24T12:00:00Z";
  assert.equal(entitlementActive({confirmed:false,status:"active",paidThrough:future,now}),false);
  assert.equal(entitlementActive({confirmed:true,status:"active",paidThrough:future,now}),true);
  assert.equal(entitlementActive({confirmed:true,status:"active",paidThrough:past,now}),false);
  assert.equal(entitlementActive({confirmed:true,status:"renewing",paidThrough:future,now}),true);
  assert.equal(entitlementActive({confirmed:true,status:"cancelled",paidThrough:future,cancelAtPeriodEnd:true,now}),true);
  assert.equal(entitlementActive({confirmed:true,status:"cancelled",paidThrough:future,now}),false);
  assert.equal(entitlementActive({confirmed:true,status:"past_due",paidThrough:past,graceUntil:future,now}),true);
  assert.equal(entitlementActive({confirmed:true,status:"past_due",paidThrough:past,graceUntil:past,now}),false);
  assert.equal(entitlementActive({confirmed:true,status:"failed",paidThrough:future,now}),false);
});

test("campaign expiration preserves the later paid or provider grace deadline", () => {
  const future="2026-12-26T12:00:00Z"; const past="2026-12-24T12:00:00Z";
  assert.equal(entitlementEnd("past_due",past,future),future);
  assert.equal(entitlementEnd("past_due",future,past),future);
  assert.equal(entitlementEnd("past_due",null,future),future);
  assert.equal(entitlementEnd("active",past,future),past);
  assert.equal(entitlementEnd("cancelled",future,past),future);
  assert.equal(entitlementEnd("past_due",null,null),null);
});

test("shared scheduling never duplicates campaigns across a viewport", () => {
  const campaigns = [{ id: "a", type: "sidebar" as const }, { id: "b", type: "sidebar" as const }, { id: "c", type: "spotlight" as const }];
  assert.deepEqual(fairSchedule(campaigns, "sidebar", 0, 4).map(item => item?.id ?? null), ["a", "b", null, null]);
  assert.deepEqual(fairSchedule(campaigns, "sidebar", 1, 4).map(item => item?.id ?? null), ["b", "a", null, null]);
});
