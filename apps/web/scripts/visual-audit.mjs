import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.AUDIT_BASE ?? "http://127.0.0.1:3000";
const OUT = process.env.AUDIT_OUT ?? "/home/user/orindlecom/artifacts/ui/prompt-01";
const pages = [
  { name: "homepage", path: "/" },
  { name: "launches", path: "/launches" },
  { name: "product-detail", path: "/launches/flowline" },
  { name: "category", path: "/categories/ai-tools" },
  { name: "founder-profile", path: "/founders/mayaokonkwo" },
  { name: "submit", path: "/submit" },
  { name: "guides", path: "/guides" },
  { name: "categories", path: "/categories" },
];
const widths = [1440, 1024, 768, 390, 320];

fs.mkdirSync(OUT, { recursive: true });

const executablePath = process.env.CHROMIUM_PATH || undefined;
const browser = await chromium.launch({
  executablePath,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});

const report = { base: BASE, generatedAt: new Date().toISOString(), pages: [] };

for (const pageDef of pages) {
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(String(err)));

    const url = `${BASE}${pageDef.path}`;
    let status = 0;
    try {
      const response = await page.goto(url, { waitUntil: "networkidle", timeout: 90000 });
      status = response?.status() ?? 0;
      // let client rotation/ads settle
      await page.waitForTimeout(1200);
      // scroll through the page to trigger lazy content
      await page.evaluate(async () => {
        await new Promise((resolve) => {
          let y = 0;
          const step = () => {
            y += window.innerHeight;
            window.scrollTo(0, y);
            if (y < document.body.scrollHeight) setTimeout(step, 60);
            else resolve();
          };
          step();
        });
      });
      await page.waitForTimeout(600);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(400);

      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        scrollHeight: document.documentElement.scrollHeight,
        spotlightBanners: document.querySelectorAll('[aria-label="Sponsored spotlight"] > div').length,
        sponsoredLabels: Array.from(document.querySelectorAll("span")).filter((el) =>
          el.textContent?.trim().toLowerCase() === "sponsored",
        ).length,
      }));

      const overflow = metrics.scrollWidth > metrics.innerWidth + 1;
      const file = path.join(OUT, `${pageDef.name}-${width}.png`);
      await page.screenshot({ path: file, fullPage: true });

      report.pages.push({
        page: pageDef.name,
        url,
        width,
        status,
        overflow,
        scrollWidth: metrics.scrollWidth,
        innerWidth: metrics.innerWidth,
        pageHeight: metrics.scrollHeight,
        spotlightBanners: metrics.spotlightBanners,
        sponsoredLabels: metrics.sponsoredLabels,
        consoleErrors,
        pageErrors,
        screenshot: path.relative(process.cwd(), file),
      });

      console.log(
        `${status} ${pageDef.name} @${width} overflow=${overflow} h=${metrics.scrollHeight} spotlight=${metrics.spotlightBanners} sponsored=${metrics.sponsoredLabels} consoleErr=${consoleErrors.length} pageErr=${pageErrors.length}`,
      );
    } catch (error) {
      report.pages.push({
        page: pageDef.name,
        url,
        width,
        status,
        error: String(error),
        consoleErrors,
        pageErrors,
      });
      console.log(`ERR ${pageDef.name} @${width}: ${String(error).split("\n")[0]}`);
    }
    await context.close();
  }
}

await browser.close();
fs.writeFileSync(path.join(OUT, "audit.json"), JSON.stringify(report, null, 2));
console.log("REPORT WRITTEN");
