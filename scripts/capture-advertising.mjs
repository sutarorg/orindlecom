import { chromium } from "playwright";
import fs from "node:fs/promises";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || "/tmp/chromium";
const base = process.env.CAPTURE_BASE_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
await fs.mkdir("artifacts/advertising", { recursive: true });
const routes = [["overview", "/advertise"], ["sidebar", "/advertise/sidebar"], ["spotlight", "/advertise/spotlight"], ["booking-sidebar", "/book/sidebar"], ["booking-spotlight", "/book/spotlight"], ["success", "/book/success"], ["cancel", "/book/cancel"]];
for (const [device, width, height] of [["desktop", 1440, 1000], ["tablet", 768, 1024], ["mobile", 390, 844]]) {
  for (const [name, route] of routes) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `artifacts/advertising/${name}-${device}.png`, fullPage: true });
    const geometry = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }));
    console.log(`${name}-${device}`, response?.status(), geometry, errors);
    if (response?.status() !== 200 || geometry.scrollWidth > geometry.width || errors.length) process.exitCode = 1;
    await page.close();
  }
}
for (const [device, width, height] of [["desktop", 1440, 1000], ["mobile", 390, 844]]) {
  for (const type of ["sidebar", "spotlight"]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.goto(`${base}/book/${type}`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Continue to details" }).click();
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({ path: `artifacts/advertising/wizard-${type}-details-${device}.png`, fullPage: true });
    await page.locator('input[name="brand"]').fill("Your brand");
    await page.locator('input[name="headline"]').fill("Your headline goes here.");
    await page.locator('textarea[name="description"]').fill("A short introduction to what you’re building.");
    await page.locator('input[name="website"]').fill("https://example.com");
    await page.locator('input[name="email"]').fill("you@example.com");
    await page.getByRole("button", { name: "Continue to preview" }).click();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({ path: `artifacts/advertising/wizard-${type}-preview-${device}.png`, fullPage: true });
    await page.getByRole("button", { name: "Continue to review" }).click();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({ path: `artifacts/advertising/wizard-${type}-review-${device}.png`, fullPage: true });
    console.log(`wizard-${type}-${device}`, await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth })));
    await page.close();
  }
}
await browser.close();
