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
const output = "artifacts/dashboard";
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
            ".ad-rail,.mobile-sponsor-ticker,[data-placement],.spotlight-banner",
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
      `${target.base}${target.prefix}/dashboard/products/new${target.prefix ? "/" : ""}`,
      { waitUntil: "networkidle" },
    );
    await page.getByRole("button", { name: "Publish product" }).click();
    await page
      .getByText("Enter a product name (at least 2 characters).", {
        exact: true,
      })
      .waitFor();
    await page.getByLabel("Product name", { exact: true }).fill("Useful tool");
    await page
      .getByLabel("Website URL", { exact: true })
      .fill("https://example.com");
    await page
      .getByLabel("Tagline", { exact: true })
      .fill("A useful independent tool");
    await page
      .getByLabel("Category", { exact: true })
      .selectOption("productivity");
    await page.getByRole("button", { name: "Publish product" }).click();
    await page.getByRole("status").waitFor();
    const feedback = await page.getByRole("status").innerText();
    if (!feedback.includes("Nothing was published or saved"))
      throw new Error(`Unexpected mutation feedback: ${feedback}`);
    const missing = await page.goto(
      `${target.base}${target.prefix}/dashboard/products/not-owned${target.prefix ? "/" : ""}`,
      { waitUntil: "networkidle" },
    );
    if (missing?.status() !== 404)
      throw new Error(
        `${target.name} missing product returned ${missing?.status()}`,
      );
    if (target.name === "production")
      await page
        .getByRole("heading", { name: "This item isn’t available." })
        .waitFor();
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
