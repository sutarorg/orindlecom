import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const base = process.env.ORINDLE_BASE_URL ?? "http://127.0.0.1:3000";
const output = "artifacts/auth";
const routes = ["/login", "/signup", "/forgot-password", "/reset-password", "/verify-email"];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const captures = [];
try {
  for (const [name, width, height] of [["desktop", 1440, 1000], ["tablet", 768, 1024], ["mobile", 390, 844], ["small-mobile", 320, 720]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const route of routes) {
      const response = await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 0); });
      const slug = route.slice(1);
      const path = `${output}/${slug}-${name}.png`;
      await page.screenshot({ path, fullPage: true, animations: "disabled" });
      captures.push({ route, name, path, status: response?.status(), width, height, overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), title: await page.title(), errors: [...errors] });
      if (name === "desktop" && route === "/login") {
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        await page.getByText("Enter your email address.", { exact: true }).waitFor();
        await page.screenshot({ path: `${output}/login-validation-desktop.png`, fullPage: true, animations: "disabled" });
        await page.getByLabel("Email address").fill("maker@example.com");
        await page.getByLabel("Password", { exact: true }).fill("a unique passphrase");
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        await page.getByRole("status").waitFor();
        await page.screenshot({ path: `${output}/login-unavailable-desktop.png`, fullPage: true, animations: "disabled" });
      }
      if (name === "mobile" && route === "/signup") {
        await page.getByLabel("Password", { exact: true }).fill("a unique passphrase");
        await page.getByLabel("Confirm password", { exact: true }).fill("different");
        await page.getByRole("button", { name: "Create account", exact: true }).click();
        await page.getByText("Your passwords don’t match.", { exact: true }).waitFor();
        await page.screenshot({ path: `${output}/signup-validation-mobile.png`, fullPage: true, animations: "disabled" });
      }
    }
    await context.close();
  }
} finally { await browser.close(); }
await writeFile(`${output}/captures.json`, JSON.stringify(captures, null, 2));
console.log(JSON.stringify(captures, null, 2));
