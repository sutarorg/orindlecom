/**
 * Empty-state visual audit: captures the honest, no-data experience that real
 * visitors see before the backend is connected (ORINDLE_FIXTURES unset).
 * Run against a normal dev server: node scripts/visual-audit-empty.mjs
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.AUDIT_BASE ?? "http://127.0.0.1:3000";
const OUT =
  process.env.AUDIT_OUT ?? "/home/user/orindlecom/artifacts/ui/prompt-01/empty-states";
const pages = [
  { name: "homepage-empty", path: "/" },
  { name: "launches-empty", path: "/launches" },
  { name: "category-empty", path: "/categories/ai-tools" },
  { name: "founders-empty", path: "/founders" },
  { name: "guides-empty", path: "/guides" },
  { name: "submit-empty", path: "/submit" },
];
const widths = [1440, 390];

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});
const report = { base: BASE, mode: "fixtures-disabled", generatedAt: new Date().toISOString(), pages: [] };

for (const pageDef of pages) {
  for (const width of widths) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    page.on("console", (msg) => msg.type() === "error" && consoleErrors.push(msg.text()));
    page.on("pageerror", (err) => pageErrors.push(String(err)));

    const url = `${BASE}${pageDef.path}`;
    const response = await page.goto(url, { waitUntil: "networkidle", timeout: 90000 });
    await page.waitForTimeout(900);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    const overflow = metrics.scrollWidth > metrics.innerWidth + 1;
    const file = path.join(OUT, `${pageDef.name}-${width}.png`);
    await page.screenshot({ path: file, fullPage: true });
    report.pages.push({
      page: pageDef.name,
      url,
      width,
      status: response?.status() ?? 0,
      overflow,
      consoleErrors,
      pageErrors,
    });
    console.log(`${response?.status()} ${pageDef.name} @${width} overflow=${overflow}`);
    await context.close();
  }
}

await browser.close();
fs.writeFileSync(path.join(OUT, "audit.json"), JSON.stringify(report, null, 2));
console.log("EMPTY-STATE REPORT WRITTEN");
