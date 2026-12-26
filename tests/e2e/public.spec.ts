import { expect, test } from "@playwright/test";
import { categories } from "../../apps/web/lib/config";
import { guides } from "../../apps/web/content/guides";

test("homepage preserves the reference shell and honest empty state", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Launch your SaaS.");
  await expect(page.locator(".launch-countdown time")).toHaveText(/\d+d \d+h \d+m \d+s/);
  await expect(page.getByRole("heading", { name: "Hey, I'm Tejas 👋" })).toBeVisible();
  await expect(page.locator(".brand-mark svg.lucide-rocket")).toHaveCount(2);
  await expect(page.locator(".hero-background img")).toHaveCount(2);
  await expect(page.locator("[data-guide-image]")).toHaveCount(guides.length);
  await expect(page.locator(".category-chips .category-chip > svg")).toHaveCount(categories.length);
  await expect(page.locator(".left-rail [data-slot]")).toHaveCount(4);
  await expect(page.locator(".right-rail [data-slot]")).toHaveCount(4);
  await expect(page.locator("[data-placement='spotlight']")).toHaveCount(3);
  await expect(page.locator("[data-product-row]")).toHaveCount(0);
  await expect(page.getByTestId("visitors")).toHaveText("0");
  await expect(page.getByTestId("page-views")).toHaveText("0");
  await expect(page.getByTestId("visits-sent")).toHaveText("0");
  const order = await page.locator(".launch-list > li").evaluateAll((items) => items.slice(0, 6).map((item) => item.getAttribute("data-rank") ?? item.querySelector("[data-slot]")?.getAttribute("data-slot")));
  expect(order).toEqual(["1", "2", "3", "SPOTLIGHT_1", "SPOTLIGHT_2", "SPOTLIGHT_3"]);
});

test("search, submission validation and newsletter give honest feedback", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search ORINDLE" }).click();
  await page.getByRole("textbox", { name: "Search ORINDLE" }).fill("AI Coding");
  await expect(page.getByRole("link", { name: "AI Coding", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("textbox", { name: "Your product website URL" }).fill("yourproduct.com");
  await page.getByRole("button", { name: "Submit product", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Publishing isn't connected yet");
  await page.getByRole("textbox", { name: "Email address" }).fill("maker@example.com");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Send me the weekly email" }).click();
  await expect(page.getByRole("status").last()).toContainText("Newsletter delivery isn't connected yet");
});

test("all public routes render and Spotlight stays homepage-only", async ({ page }) => {
  test.setTimeout(60_000);
  for (const route of ["/launches", "/categories", "/categories/ai-coding", "/founders", "/founders/tejas", "/guides", "/guides/first-product-launch", "/advertise", "/pricing", "/contact", "/privacy", "/terms", "/cookies"]) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("[data-placement='spotlight']")).toHaveCount(0);
  }
  await page.goto("/submit");
  await expect(page).toHaveURL(/\/#submit$/);
  await page.goto("/leaderboards");
  await expect(page).toHaveURL(/\/launches$/);
  const missing = await page.goto("/launches/not-a-published-product");
  expect(missing?.status()).toBe(404);
});

test("responsive layout has no overflow from 320px to 2560px", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow, `overflow at ${width}px`).toBe(false);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarWidth)).toBe("none");
    const hero = await page.locator(".hero").evaluate((element) => {
      const rect = (selector: string) => element.querySelector(selector)!.getBoundingClientRect();
      const hero = element.getBoundingClientRect();
      const left = rect(".hero-decoration-left");
      const right = rect(".hero-decoration-right");
      const heading = rect("h1");
      const form = rect(".submission-form");
      const background = getComputedStyle(element.querySelector(".hero-background")!);
      return { hero: { x: hero.x, y: hero.y, width: hero.width, right: hero.right }, left: { x: left.x, y: left.y, right: left.right, bottom: left.bottom, width: left.width, height: left.height, display: getComputedStyle(element.querySelector(".hero-decoration-left")!).display, opacity: Number(getComputedStyle(element.querySelector(".hero-decoration-left")!).opacity), top: getComputedStyle(element.querySelector(".hero-decoration-left")!).top }, right: { x: right.x, y: right.y, right: right.right, bottom: right.bottom, width: right.width, height: right.height, display: getComputedStyle(element.querySelector(".hero-decoration-right")!).display, opacity: Number(getComputedStyle(element.querySelector(".hero-decoration-right")!).opacity) }, heading: { y: heading.y, z: getComputedStyle(element.querySelector("h1")!).zIndex }, form: { bottom: form.bottom, z: getComputedStyle(element.querySelector(".submission-wrap")!).zIndex }, background: { z: background.zIndex, pointer: background.pointerEvents } };
    });
    expect(hero.left.display).not.toBe("none");
    expect(hero.right.display).not.toBe("none");
    expect(hero.left.opacity).toBeGreaterThan(0);
    expect(hero.right.opacity).toBeGreaterThan(0);
    expect(hero.left.top).toBe(`${width >= 1600 ? 185 : width >= 1400 ? 160 : width >= 1200 ? 140 : width >= 901 ? 150 : width >= 768 ? 110 : 125}px`);
    expect(hero.left.width).toBeGreaterThan(50);
    expect(hero.right.width).toBeGreaterThan(50);
    expect(hero.left.x).toBeGreaterThanOrEqual(hero.hero.x - 13);
    expect(hero.right.right).toBeLessThanOrEqual(hero.hero.right + 13);
    expect(hero.left.x).toBeLessThan(hero.hero.x + hero.hero.width * .3);
    expect(hero.right.x).toBeGreaterThan(hero.hero.x + hero.hero.width * .6);
    expect(Math.abs(hero.left.y - hero.right.y)).toBeLessThan(1);
    expect(Math.abs(hero.left.width - hero.right.width)).toBeLessThan(1);
    expect(hero.left.y).toBeGreaterThan(hero.hero.y);
    expect(hero.left.bottom).toBeGreaterThan(hero.heading.y);
    expect(hero.left.y).toBeLessThan(hero.form.bottom);
    expect(hero.background).toEqual({ z: "0", pointer: "none" });
    expect(hero.heading.z).toBe("1");
    expect(hero.form.z).toBe("1");
    await expect.poll(() => page.locator(".hero-background img").evaluateAll((images) => images.every((image) => { const item = image as HTMLImageElement; return item.complete && item.naturalWidth === 240 && item.naturalHeight === 320; }))).toBe(true);
    if (width < 1200) await expect(page.locator(".mobile-sponsor-ticker")).toBeVisible();
    else await expect(page.locator(".left-rail")).toBeVisible();
    if (width < 768) {
      expect(await page.locator(".mobile-sponsor-ticker").evaluate((element) => getComputedStyle(element).position)).toBe("sticky");
      await expect(page.getByRole("button", { name: "Open navigation" })).toBeVisible();
      if (width === 390) {
        await page.getByRole("button", { name: "Open navigation" }).click();
        await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
        await page.getByRole("button", { name: "Close navigation" }).click();
        await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toHaveCount(0);
        await page.mouse.wheel(0, 400);
        await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
      }
    }
  }
});

test("all configured categories and guides are crawlable and missing public pages return 404", async ({ page, request }) => {
  test.setTimeout(60_000);
  for (const category of categories) {
    const route = `/categories/${category.slug}`;
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://orindle.com${route}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(category.name);
  }
  for (const guide of guides) {
    const route = `/guides/${guide.slug}`;
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://orindle.com${route}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(guide.title);
    await expect(page.locator(".guide-detail img, .guide-detail [data-guide-cover]")).toHaveCount(0);
    await expect(page.locator('.guide-body section')).toHaveCount(guide.sections.length);
    expect(guide.sections.length, guide.slug).toBeGreaterThanOrEqual(6);
    const wordCount = guide.sections.flatMap((section) => section.paragraphs).join(" ").trim().split(/\s+/).length;
    expect(wordCount, guide.slug).toBeGreaterThanOrEqual(650);
    await expect(page.locator('.guide-body p')).toHaveCount(guide.sections.reduce((total, section) => total + section.paragraphs.length, 0));
    await expect(page.locator('.guide-detail .eyebrow')).toContainText(`${guide.minutes} MIN READ`);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new RegExp(`/images/guides/${guide.slug}\\.webp$`));
  }
  for (const route of ["/categories/not-a-category", "/founders/not-a-founder", "/guides/not-a-guide"]) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(404);
  }
  expect((await request.get("/robots.txt")).status()).toBe(200);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain("https://orindle.com/categories/ai-coding");
});
