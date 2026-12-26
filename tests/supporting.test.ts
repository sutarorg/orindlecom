import assert from "node:assert/strict";
import test from "node:test";
import { faqGroups } from "../apps/web/content/faq";
import { getGuideSectionId, guides } from "../apps/web/content/guides";
import { policies } from "../apps/web/content/legal";
import { advertisingFormats } from "../apps/web/lib/advertising";
import { advertisingPriceLabel, ORINDLE_PRICING } from "../apps/web/lib/pricing";
import { renderNewsletterEmail } from "../apps/web/lib/email-template";
import { supportService } from "../apps/web/lib/support-service";

test("supporting pricing and FAQ use the same central monthly configuration", () => {
  assert.equal(ORINDLE_PRICING.sidebar, 99);
  assert.equal(ORINDLE_PRICING.spotlight, 299);
  assert.equal(advertisingFormats.sidebar.priceLabel, advertisingPriceLabel("sidebar"));
  assert.equal(advertisingFormats.spotlight.priceLabel, advertisingPriceLabel("spotlight"));
  const faq = faqGroups.flatMap<{ id: string; question: string; answer: string }>(group => [...group.questions]);
  assert.equal(faq.length, 19);
  assert.equal(new Set(faq.map(item => item.id)).size, faq.length);
  assert.ok(faq.some(item => item.answer.includes("$99 USD / month") && item.answer.includes("$299 USD / month")));
  assert.ok(faq.some(item => item.answer.includes("no human product approval queue")));
  assert.ok(faq.some(item => item.answer.includes("11 physical desktop positions")));
});

test("guide section anchors are stable and no publication date is invented", () => {
  assert.equal(guides.length, 6);
  for (const guide of guides) {
    assert.ok(guide.sections.length >= 4);
    assert.equal(new Set(guide.sections.map(section => getGuideSectionId(section.heading))).size, guide.sections.length);
    assert.equal(guide.publishedAt, undefined);
  }
  assert.equal(getGuideSectionId("Start with one clear outcome"), "start-with-one-clear-outcome");
});

test("legal policies cover required topics and distinguish active frontend from future services", () => {
  assert.deepEqual(Object.keys(policies), ["privacy", "terms", "cookies"]);
  const privacy = policies.privacy.sections.flatMap(section => section.paragraphs).join(" ");
  for (const text of ["Supabase", "OpenAI", "Dodo", "Resend", "retention", "cookies", "rights", "public", "newsletter", "crawler"]) assert.ok(privacy.toLowerCase().includes(text.toLowerCase()), text);
  const terms = policies.terms.sections.flatMap(section => [section.title, ...section.paragraphs]).join(" ");
  for (const text of ["instant", "moderation", "refund", "backlinks", "suspend", "copyright"]) assert.ok(terms.toLowerCase().includes(text.toLowerCase()), text);
  assert.ok(policies.cookies.sections.some(section => section.title.includes("Essential")));
  assert.ok(policies.cookies.sections.some(section => section.title.includes("Optional")));
});

test("support adapters never report fake contact delivery or unsubscribe", async () => {
  const contact = await supportService.contact({ name: "Tejas", email: "maker@example.com", subject: "General question", message: "A genuine inquiry for testing." });
  const unsubscribe = await supportService.unsubscribe("opaque_token_for_test_123");
  assert.equal(contact.ok, false);
  assert.equal(unsubscribe.ok, false);
  if (!contact.ok) assert.equal(contact.code, "unavailable");
  if (!unsubscribe.ok) assert.equal(unsubscribe.code, "unavailable");
});

test("newsletter renderer provides escaped HTML, plain text and secure one-click headers", () => {
  const output = renderNewsletterEmail({ title: "A <good> week", intro: "Hello & welcome.", items: [{ title: "A useful guide", description: "Read this.", href: "https://orindle.com/guides" }], unsubscribeUrl: "https://orindle.com/newsletter/unsubscribe?token=opaque_token_for_test_123", postalAddress: "Provided mailing address" });
  assert.ok(output.html.includes("A &lt;good&gt; week"));
  assert.ok(output.html.includes("Hello &amp; welcome."));
  assert.ok(output.html.includes("#FFF8DD"));
  assert.ok(output.html.includes("#FFEEA2"));
  assert.ok(output.html.includes("Provided mailing address"));
  assert.ok(output.text.includes("A <good> week"));
  assert.equal(output.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
  assert.ok(output.headers["List-Unsubscribe"].includes("token="));
  assert.throws(() => renderNewsletterEmail({ title: "Hello", intro: "Hi", unsubscribeUrl: "https://orindle.com/newsletter/unsubscribe?email=maker@example.com" }), /opaque token/);
  assert.throws(() => renderNewsletterEmail({ title: "Hello", intro: "Hi", unsubscribeUrl: "http://orindle.com/newsletter/unsubscribe?token=opaque_token_for_test_123" }), /HTTPS/);
});
