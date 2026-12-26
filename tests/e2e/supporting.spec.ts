import { expect, test } from "@playwright/test";

const publicRoutes = ["/pricing", "/about", "/contact", "/faq", "/guides", "/guides/first-product-launch", "/privacy", "/terms", "/cookies", "/refunds", "/newsletter/unsubscribe"];

test("supporting routes render, expose one h1 and retain the public shell without Spotlight", async ({ page }) => {
  for (const route of publicRoutes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator(".public-header")).toBeVisible();
    await expect(page.locator(".public-footer")).toBeVisible();
    await expect(page.locator("[data-placement='spotlight']")).toHaveCount(0);
  }
  await page.goto("/pricing");
  await expect(page.getByRole("heading", { name: "Product listing." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sidebar." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Spotlight." })).toBeVisible();
  await expect(page.locator(".support-pricing-grid").getByText("$99", { exact: true })).toHaveCount(1);
  await expect(page.locator(".support-pricing-grid").getByText("$299", { exact: true })).toHaveCount(1);
});

test("founder photo is the supplied portrait on public founder surfaces", async ({ page }) => {
  for (const route of ["/", "/about", "/founders", "/founders/tejas"]) {
    await page.goto(route);
    const photo = page.locator(".founder-avatar img").first();
    await expect(photo).toBeVisible();
    await expect(photo).toHaveAttribute("src", /tejas\.webp/);
    await expect.poll(() => photo.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBe(400);
  }
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Hey, I'm Tejas 👋" })).toBeVisible();
  await expect(page.locator("[data-placement='spotlight']")).toHaveCount(3);
});

test("FAQ is grouped and supports Enter and Space with explicit state", async ({ page }) => {
  await page.goto("/faq");
  await expect(page.locator(".faq-group")).toHaveCount(6);
  const question = page.getByRole("button", { name: "Is it free to submit a product?" });
  await expect(question).toHaveAttribute("aria-expanded", "false");
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/There is no human product approval queue/)).toBeVisible();
  await page.keyboard.press("Space");
  await expect(question).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("navigation", { name: "FAQ topics" }).getByRole("link", { name: "Advertising and rotation" }).click();
  await expect(page).toHaveURL(/#advertising$/);
});

test("contact validates, focuses errors and never claims a message was sent", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByLabel("Name", { exact: false })).toBeFocused();
  await expect(page.getByText("Enter your name (at least 2 characters).")).toBeVisible();
  await page.getByLabel("Name", { exact: false }).fill("Tejas");
  await page.getByLabel("Email", { exact: false }).fill("maker@example.com");
  await page.getByLabel("Subject / category", { exact: false }).selectOption("General question");
  await page.getByLabel("Message", { exact: false }).fill("This is a real question about a product launch.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".contact-feedback")).toContainText("Your message has not been sent or saved");
  await expect(page.getByRole("link", { name: "tejassutar.business@gmail.com" }).first()).toHaveAttribute("href", "mailto:tejassutar.business@gmail.com");
});

test("guides provide TOC anchors and no invented publication date", async ({ page }) => {
  await page.goto("/guides");
  await expect(page.locator(".guide-index > li")).toHaveCount(6);
  await page.goto("/guides/first-product-launch");
  await expect(page.getByText("ORINDLE editorial")).toBeVisible();
  await expect(page.getByText("Publication date not recorded")).toBeVisible();
  await page.getByRole("navigation", { name: "In this guide" }).getByRole("link", { name: "Start with one clear outcome" }).click();
  await expect(page).toHaveURL(/#start-with-one-clear-outcome$/);
  await expect(page.getByRole("heading", { name: "Start with one clear outcome" })).toBeVisible();
});

test("unsubscribe is token-only and never confirms without a provider", async ({ page }) => {
  await page.goto("/newsletter/unsubscribe");
  await expect(page.getByRole("button", { name: "Unsubscribe" })).toBeDisabled();
  await expect(page.getByText(/No valid unsubscribe link/)).toBeVisible();
  await page.goto("/newsletter/unsubscribe?token=opaque_token_for_test_123");
  await page.getByRole("button", { name: "Unsubscribe" }).click();
  await expect(page.locator(".contact-feedback")).toContainText("No subscription change was made");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("unknown routes are genuine branded 404s", async ({ page }) => {
  for (const route of ["/not-a-real-route", "/guides/no-such-guide", "/launches/not-a-published-product"]) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "This page took a different path." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Explore the launches" })).toBeVisible();
  }
});

test("supporting pages adapt from 320px to desktop without overflow", async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/pricing", "/about", "/contact", "/faq", "/guides", "/privacy", "/newsletter/unsubscribe"]) {
      await page.goto(route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), `${route} at ${width}`).toBe(false);
    }
  }
});
