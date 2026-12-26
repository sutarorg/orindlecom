import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const base = process.env.ORINDLE_BASE_URL ?? "http://127.0.0.1:3000";
const output = "artifacts/admin";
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
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const captures = [];
try {
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["tablet", 768, 1024],
    ["mobile", 390, 844],
    ["small-mobile", 320, 720],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const route of name === "small-mobile"
      ? ["/admin", "/admin/advertisements"]
      : routes) {
      const response = await page.goto(`${base}${route}`, {
        waitUntil: "networkidle",
      });
      await page.getByRole("heading", { level: 1 }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      const slug =
        route === "/admin" ? "overview" : route.slice("/admin/".length);
      const path = `${output}/${slug}-${name}.png`;
      await page.screenshot({ path, fullPage: true, animations: "disabled" });
      captures.push({
        route,
        name,
        path,
        status: response?.status(),
        width,
        height,
        overflow: await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        title: await page.title(),
        errors: [...errors],
      });
      if (name === "mobile" && route === "/admin") {
        await page
          .getByRole("button", { name: "Open admin navigation" })
          .click();
        await page.getByRole("dialog").waitFor();
        await page.screenshot({
          path: `${output}/navigation-mobile.png`,
          animations: "disabled",
        });
        await page.keyboard.press("Escape");
      }
      if (name === "desktop" && route === "/admin/advertisements") {
        await page.getByRole("button", { name: "Configure" }).click();
        await page.getByRole("dialog").waitFor();
        await page.screenshot({
          path: `${output}/allocation-desktop.png`,
          animations: "disabled",
        });
        await page.keyboard.press("Escape");
      }
      if (name === "mobile" && route === "/admin/settings") {
        await page.getByRole("button", { name: "Save changes" }).click();
        await page.getByRole("dialog").waitFor();
        await page.screenshot({
          path: `${output}/confirmation-mobile.png`,
          animations: "disabled",
        });
        await page.keyboard.press("Escape");
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
}
await writeFile(`${output}/captures.json`, JSON.stringify(captures, null, 2));
console.log(JSON.stringify(captures, null, 2));
