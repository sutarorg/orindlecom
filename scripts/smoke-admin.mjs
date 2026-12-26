import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const targets = [
  {
    name: "production",
    base: process.env.ORINDLE_PRODUCTION_URL ?? "http://127.0.0.1:3000",
    prefix: "",
  },
  {
    name: "pages",
    base: process.env.ORINDLE_PAGES_URL ?? "http://127.0.0.1:4173",
    prefix: "/orindlecom",
  },
];
const routes = [
  "/admin",
  "/admin/products",
  "/admin/advertisements",
  "/admin/campaigns",
  "/admin/bookings",
  "/admin/orders",
  "/admin/subscriptions",
  "/admin/users",
  "/admin/reports",
  "/admin/crawls",
  "/admin/seo",
  "/admin/settings",
  "/admin/audit-logs",
];
const output = "artifacts/admin";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const results = [];
try {
  for (const target of targets) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const route of routes) {
      const url = `${target.base}${target.prefix}${route}${target.prefix ? "/" : ""}`;
      const response = await page.goto(url, { waitUntil: "networkidle" });
      await page.getByRole("heading", { level: 1 }).waitFor();
      const result = {
        target: target.name,
        route,
        status: response?.status(),
        noindex: await page
          .locator('meta[name="robots"]')
          .getAttribute("content"),
        referrer: await page
          .locator('meta[name="referrer"]')
          .getAttribute("content"),
        ads: await page
          .locator(
            ".ad-rail,.mobile-sponsor-ticker,[data-placement],.spotlight-banner,.public-footer",
          )
          .count(),
        overflow: await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        errors: [...errors],
      };
      if (
        result.status !== 200 ||
        !result.noindex?.includes("noindex") ||
        result.referrer !== "no-referrer" ||
        result.ads ||
        result.overflow ||
        result.errors.length
      )
        throw new Error(JSON.stringify(result));
      results.push(result);
    }
    await page.goto(
      `${target.base}${target.prefix}/admin/advertisements${target.prefix ? "/" : ""}`,
      { waitUntil: "networkidle" },
    );
    if ((await page.locator("tbody tr").count()) !== 11)
      throw new Error(`${target.name}: expected 11 slots`);
    await page.getByRole("button", { name: "Configure" }).click();
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    await context.close();
  }
} finally {
  await browser.close();
}
await writeFile(
  `${output}/production-smoke.json`,
  JSON.stringify(results, null, 2),
);
console.log(JSON.stringify(results, null, 2));
