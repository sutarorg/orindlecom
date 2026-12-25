/** Design-verification probe: asserts the new visual elements exist and are
 *  laid out as intended. Run against the fixture server. */
import { chromium } from "playwright";

const BASE = process.env.AUDIT_BASE ?? "http://127.0.0.1:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});

const checks = [
  { path: "/", widths: [1440, 390] },
  { path: "/categories", widths: [1440, 390] },
  { path: "/guides", widths: [1440, 390] },
];

for (const check of checks) {
  for (const width of check.widths) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}${check.path}`, { waitUntil: "networkidle", timeout: 90000 });
    await page.waitForTimeout(900);
    const result = await page.evaluate(() => {
      const hero = document.querySelector("h1");
      const heroAlign = hero ? getComputedStyle(hero).textAlign : null;
      const chips = Array.from(document.querySelectorAll("li")).filter((li) =>
        /^(ChatGPT|Claude|Gemini|Grok|Perplexity|Copilot|Llama|Mistral)$/.test(
          li.textContent?.trim() ?? "",
        ),
      ).length;
      const categoryTiles = document.querySelectorAll(
        'a[href^="/categories/"] span[class*="bg-highlight-"]',
      ).length;
      const spotlightTints = new Set(
        Array.from(
          document.querySelectorAll('[aria-label="Sponsored spotlight"] > div > div'),
        ).map((el) => getComputedStyle(el).backgroundColor),
      ).size;
      const guideCovers = document.querySelectorAll(
        'img[src^="/editorial/guide-"]',
      ).length;
      const newsletterPanels = document.querySelectorAll(
        "form div.grid, form + div, div.md\\:grid-cols-\\[1fr_1\\.2fr\\]",
      ).length;
      const top3Highlight = document.querySelectorAll(
        'section[aria-labelledby="top-launches-heading"] a[class*="bg-highlight-butter"]',
      ).length;
      return {
        heroAlign,
        aiChips: chips,
        categoryTiles,
        spotlightTints,
        guideCovers,
        newsletterPanels,
        top3Highlight,
        vw: window.innerWidth,
      };
    });
    console.log(`${check.path} @${width}`, JSON.stringify(result));
    await context.close();
  }
}
await browser.close();
