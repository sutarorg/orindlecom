import { chromium } from "playwright";
const BASE = process.env.AUDIT_BASE ?? "http://127.0.0.1:3000";
const ORIGIN = new URL(BASE).origin;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--no-sandbox","--disable-gpu","--disable-dev-shm-usage"] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const bad = [];
const seen = new Set();
async function walk(url, depth) {
  if (seen.has(url) || depth > 2) return;
  seen.add(url);
  let res;
  try {
    res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  } catch (error) {
    bad.push(`NAVFAIL ${url} :: ${String(error).split("\n")[0]}`);
    return;
  }
  const status = res?.status() ?? 0;
  if (status >= 400) bad.push(`${status} ${url}`);
  if (status === 200) {
    const hrefs = await page.$$eval("a[href^='/']", (els) => els.map((e) => e.getAttribute("href")));
    for (const href of new Set(hrefs)) {
      const clean = href.split("#")[0].split("?")[0];
      if (clean && clean.startsWith("/") && !clean.startsWith("//")) {
        await walk(`${ORIGIN}${clean}`, depth + 1);
      }
    }
  }
}
await walk(BASE, 0);
console.log("visited", seen.size, "routes");
console.log(bad.length ? "BAD:\n" + bad.join("\n") : "no broken internal links");
await browser.close();
