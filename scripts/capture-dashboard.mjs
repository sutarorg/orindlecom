import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const base = process.env.ORINDLE_BASE_URL ?? "http://127.0.0.1:3000";
const output = "artifacts/dashboard";
const routes = [
  "/dashboard",
  "/dashboard/products",
  "/dashboard/products/new",
  "/dashboard/profile",
  "/dashboard/saved",
  "/dashboard/bookings",
  "/dashboard/advertisements",
  "/dashboard/analytics",
  "/dashboard/settings",
  "/dashboard/notifications",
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
      ? ["/dashboard", "/dashboard/products/new"]
      : routes) {
      const response = await page.goto(`${base}${route}`, {
        waitUntil: "networkidle",
      });
      await page.getByRole("heading", { level: 1 }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => {
        document.documentElement.style.scrollBehavior = "auto";
        window.scrollTo(0, 0);
      });
      const slug =
        route === "/dashboard"
          ? "overview"
          : route.slice("/dashboard/".length).replaceAll("/", "-");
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
      if (name === "desktop" && route === "/dashboard/products/new") {
        await page.getByRole("button", { name: "Publish product" }).click();
        await page
          .getByText("Enter a product name (at least 2 characters).", {
            exact: true,
          })
          .waitFor();
        await page.screenshot({
          path: `${output}/editor-validation-desktop.png`,
          fullPage: true,
          animations: "disabled",
        });
      }
      if (name === "mobile" && route === "/dashboard") {
        await page.getByRole("button", { name: "Open navigation" }).click();
        await page.getByRole("dialog").waitFor();
        await page.screenshot({
          path: `${output}/navigation-mobile.png`,
          fullPage: false,
          animations: "disabled",
        });
        await page.keyboard.press("Escape");
      }
      if (name === "mobile" && route === "/dashboard/settings") {
        await page.getByRole("tab", { name: "Account", exact: true }).click();
        await page.getByRole("button", { name: "Request deletion" }).click();
        await page.getByRole("dialog").waitFor();
        await page.screenshot({
          path: `${output}/deletion-mobile.png`,
          fullPage: false,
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
