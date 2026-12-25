import { chromium } from "playwright";

const BASE = process.env.AUDIT_BASE ?? "http://127.0.0.1:3000";
const executablePath = process.env.CHROMIUM_PATH || undefined;
const browser = await chromium.launch({
  executablePath,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});

const checks = [
  { path: "/", widths: [1440, 1200, 1024, 768, 390, 320] },
  { path: "/launches", widths: [1440, 390] },
  { path: "/launches/flowline", widths: [1440, 390] },
];

for (const check of checks) {
  for (const width of check.widths) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}${check.path}`, { waitUntil: "networkidle", timeout: 90000 });
    await page.waitForTimeout(1200);
    const result = await page.evaluate(() => {
      const display = (el) => (el ? getComputedStyle(el).display : "missing");
      const rail = document.querySelector('aside[aria-label="left advertising rail"]');
      const railRight = document.querySelector('aside[aria-label="right advertising rail"]');
      const mobileBar = document.querySelector(".sticky.top-\\[57px\\]");
      const header = document.querySelector("header");
      const footer = document.querySelector("footer");
      const main = document.querySelector("#main-content");
      const spotlight = document.querySelector('[aria-label="Sponsored spotlight"]');
      const top3 = document.querySelector('section[aria-labelledby="top-launches-heading"]');
      const central = document.querySelector("main");
      const slots = Array.from(document.querySelectorAll('aside[aria-label="left advertising rail"] .h-\\[248px\\]'));
      const slotSizes = slots.map((s) => {
        const r = s.getBoundingClientRect();
        return `${Math.round(r.width)}x${Math.round(r.height)}`;
      });
      return {
        railLeft: display(rail),
        railRight: display(railRight),
        mobileBar: display(mobileBar),
        headerInCentral:
          header && main
            ? header.parentElement === main.parentElement &&
              header.getBoundingClientRect().width <=
                main.getBoundingClientRect().width + 1
            : null,
        footerInCentral:
          footer && main
            ? footer.parentElement === main.parentElement &&
              footer.getBoundingClientRect().width <=
                main.getBoundingClientRect().width + 1
            : null,
        spotlightCount: spotlight ? spotlight.children.length : null,
        spotlightAfterTop3:
          spotlight && top3
            ? Boolean(
                top3.compareDocumentPosition(spotlight) &
                  Node.DOCUMENT_POSITION_FOLLOWING,
              )
            : null,
        slotSizes: slotSizes.slice(0, 5),
        centralWidth: central ? Math.round(central.getBoundingClientRect().width) : null,
        headerWidth: header ? Math.round(header.getBoundingClientRect().width) : null,
        vw: window.innerWidth,
      };
    });
    console.log(`${check.path} @${width}`, JSON.stringify(result));
    await context.close();
  }
}
await browser.close();
