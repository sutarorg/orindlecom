import { chromium } from "playwright";
import fs from "node:fs/promises";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || "/tmp/chromium";
const browser = await chromium.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
await fs.mkdir("artifacts/screenshots", { recursive: true });
for (const [name, width, height] of [["desktop", 1440, 1000], ["wide", 1920, 1080], ["mobile", 390, 844], ["small-mobile", 320, 720]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => { const images = [...document.querySelectorAll("[data-guide-image]")]; for (const image of images) if (image instanceof HTMLImageElement) image.loading = "eager"; await Promise.all(images.map((image) => image instanceof HTMLImageElement && image.complete ? Promise.resolve() : new Promise((resolve) => { image.addEventListener("load", resolve, { once: true }); image.addEventListener("error", resolve, { once: true }); }))); window.scrollTo({ top: 0, behavior: "instant" }); });
  await page.waitForFunction(() => scrollY === 0);
  await page.screenshot({ path: `artifacts/screenshots/home-${name}.png`, fullPage: true });
  console.log(name, await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, header: document.querySelector("header")?.getBoundingClientRect().height, main: document.querySelector("main")?.getBoundingClientRect().width, board: document.querySelector(".launch-board")?.getBoundingClientRect().toJSON(), geometry: Object.fromEntries([".launch-cycle", ".hero h1", ".submission-form", ".launch-board-section .section-heading", ".public-footer"].map((selector) => { const rect = document.querySelector(selector)?.getBoundingClientRect(); return [selector, rect ? { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) } : null]; })), spotlight: document.querySelectorAll("[data-placement='spotlight']").length })));
  await page.close();
}
for (const [name, width, height, route] of [["guides-desktop", 1440, 1000, "/guides"], ["guide-detail-desktop", 1440, 1000, "/guides/first-product-launch"], ["guides-mobile", 390, 844, "/guides"], ["guide-detail-mobile", 390, 844, "/guides/first-product-launch"], ["categories-desktop", 1440, 1000, "/categories"], ["categories-mobile", 390, 844, "/categories"]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:3000${route}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => { const images = [...document.querySelectorAll("[data-guide-image], [data-guide-cover]")]; for (const image of images) if (image instanceof HTMLImageElement) image.loading = "eager"; await Promise.all(images.map((image) => image instanceof HTMLImageElement && image.complete ? Promise.resolve() : new Promise((resolve) => { image.addEventListener("load", resolve, { once: true }); image.addEventListener("error", resolve, { once: true }); }))); window.scrollTo({ top: 0, behavior: "instant" }); });
  await page.waitForFunction(() => scrollY === 0);
  await page.screenshot({ path: `artifacts/screenshots/${name}.png`, fullPage: true });
  console.log(name, await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, guideImages: document.querySelectorAll("[data-guide-image], [data-guide-cover]").length })));
  await page.close();
}
await browser.close();
