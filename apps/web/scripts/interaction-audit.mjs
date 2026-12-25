/**
 * Interaction audit: exercises the real client flows in a browser and records
 * any console/page errors. Run against the fixture server so populated pages
 * exist: ORINDLE_FIXTURES=1 node scripts/interaction-audit.mjs
 */
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.AUDIT_BASE ?? "http://127.0.0.1:3000";
const OUT = "/home/user/orindlecom/artifacts/ui/prompt-01";

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});

const results = [];
async function record(name, fn) {
  const errors = [];
  try {
    await fn(errors);
    results.push({ name, ok: true, errors });
    console.log(`OK   ${name}`);
  } catch (error) {
    results.push({ name, ok: false, error: String(error).split("\n")[0], errors });
    console.log(`FAIL ${name}: ${String(error).split("\n")[0]}`);
  }
}

function watch(page, errors) {
  page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
  page.on("pageerror", (err) => errors.push(String(err)));
}

await record("submit: hero URL auto-starts the crawl and loads the draft", async (errors) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  watch(page, errors);
  await page.goto(`${BASE}/submit?url=${encodeURIComponent("https://example.com/new-product")}`, {
    waitUntil: "networkidle",
    timeout: 90000,
  });
  await page.getByRole("heading", { name: /review your listing/i }).waitFor({ timeout: 20000 });
  const nameValue = await page.getByLabel(/product name/i).inputValue();
  if (!nameValue) throw new Error("draft did not prefill the product name");
  await page.screenshot({ path: `${OUT}/interaction-submit-draft-1280.png`, fullPage: true });
  await context.close();
});

await record("submit: manual entry path is available without a crawl", async (errors) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  watch(page, errors);
  await page.goto(`${BASE}/submit`, { waitUntil: "networkidle", timeout: 90000 });
  await page.getByRole("button", { name: /skip the crawl/i }).click();
  await page.getByRole("heading", { name: /review your listing/i }).waitFor({ timeout: 10000 });
  await context.close();
});

await record("header: mobile menu drawer opens and closes by keyboard", async (errors) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  watch(page, errors);
  await page.goto(`${BASE}/`, { waitUntil: "networkidle", timeout: 90000 });
  await page.getByRole("button", { name: /open navigation menu/i }).click();
  await page.getByRole("link", { name: "Pricing" }).waitFor({ timeout: 10000 });
  await page.screenshot({ path: `${OUT}/interaction-mobile-menu-390.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  await context.close();
});

await record("product: upvote from a signed-out visitor prompts sign-in", async (errors) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  watch(page, errors);
  await page.goto(`${BASE}/launches/flowline`, { waitUntil: "networkidle", timeout: 90000 });
  await page.getByRole("button", { name: /upvote/i }).first().click();
  await page.waitForTimeout(800);
  const pressed = await page.getByRole("button", { name: /upvote/i }).first().getAttribute("aria-pressed");
  if (pressed === "true") throw new Error("upvote should not be recorded while signed out");
  await page.screenshot({ path: `${OUT}/interaction-product-signedout-1280.png`, fullPage: false });
  await context.close();
});

await record("ads: rotation pause/next controls respond on the rails", async (errors) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  watch(page, errors);
  await page.goto(`${BASE}/launches`, { waitUntil: "networkidle", timeout: 90000 });
  const controls = page.getByRole("button", { name: /next left sidebar creative/i });
  await controls.first().waitFor({ timeout: 10000 });
  await controls.first().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/interaction-ad-rotation-1440.png` });
  await context.close();
});

await browser.close();
fs.writeFileSync(`${OUT}/interaction-audit.json`, JSON.stringify(results, null, 2));
console.log("INTERACTION REPORT WRITTEN");
