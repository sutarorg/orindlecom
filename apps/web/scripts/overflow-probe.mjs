import { chromium } from "playwright";

const BASE = process.env.AUDIT_BASE ?? "http://127.0.0.1:3000";
const executablePath = process.env.CHROMIUM_PATH || undefined;
const browser = await chromium.launch({
  executablePath,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});

const targets = [
  { path: "/", width: 768 },
  { path: "/", width: 390 },
  { path: "/launches", width: 768 },
  { path: "/submit", width: 768 },
];

for (const t of targets) {
  const context = await browser.newContext({ viewport: { width: t.width, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${BASE}${t.path}`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(1500);
  const offenders = await page.evaluate(() => {
    const vw = window.innerWidth;
    const out = [];
    document.querySelectorAll("*").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.width > vw + 1 || rect.right > vw + 1) {
        out.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.className?.baseVal ?? el.className ?? "").toString().slice(0, 120),
          w: Math.round(rect.width),
          right: Math.round(rect.right),
          text: (el.textContent ?? "").trim().slice(0, 40),
        });
      }
    });
    return { vw, out: out.slice(0, 25) };
  });
  console.log(`\n=== ${t.path} @${t.width} vw=${offenders.vw}`);
  for (const o of offenders.out) {
    console.log(`${o.tag} w=${o.w} right=${o.right} :: ${o.cls} :: "${o.text}"`);
  }
  await context.close();
}
await browser.close();
