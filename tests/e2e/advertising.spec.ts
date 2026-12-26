import { expect, test } from "@playwright/test";

const routes = ["/advertise", "/advertise/sidebar", "/advertise/spotlight", "/book/sidebar", "/book/spotlight", "/book/success", "/book/cancel"];

test("advertising routes link together, retain the public shell and explain honest inventory", async ({ page }) => {
  await page.goto("/advertise");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Good products deserve");
  await expect(page.locator(".left-rail [data-slot]")).toHaveCount(4);
  await expect(page.locator(".right-rail [data-slot]")).toHaveCount(4);
  await expect(page.locator(".advertising-price-card").first()).toContainText("$99 USD / month");
  await expect(page.locator(".advertising-price-card").last()).toContainText("$299 USD / month");
  await expect(page.getByRole("status")).toContainText("No spots are shown as available");
  await page.getByRole("link", { name: "Explore Sidebar" }).click();
  await expect(page).toHaveURL(/\/advertise\/sidebar$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Make yourself");
  await page.getByRole("link", { name: "Book this spot" }).first().click();
  await expect(page).toHaveURL(/\/book\/sidebar$/);
  await expect(page.locator(".ad-rail,.mobile-sponsor-ticker")).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await expect(page.locator("footer")).toBeVisible();
  await page.getByRole("link", { name: "Cancel checkout" }).click();
  await expect(page).toHaveURL(/\/book\/cancel$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Nothing was activated");
  await page.getByRole("link", { name: "Check checkout status" }).click();
  await expect(page).toHaveURL(/\/book\/success$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("can’t confirm");
});

test("Sidebar wizard validates, previews and reports unavailable checkout without fake success", async ({ page }) => {
  await page.goto("/book/sidebar");
  await expect(page.getByRole("status")).toContainText("No spots are shown as available");
  await page.getByRole("button", { name: "Continue to details" }).click();
  await page.getByRole("button", { name: "Continue to preview" }).click();
  await expect(page.getByText("Enter a brand or product name", { exact: false })).toBeVisible();
  await expect(page.getByText("Enter a valid contact email address.")).toBeVisible();
  await page.getByLabel(/Brand or product name/).fill("Test Brand");
  await page.getByLabel(/^Headline/).fill("A clear headline");
  await page.getByLabel(/Short description/).fill("A useful description for an independent product.");
  await page.getByLabel(/Website URL/).fill("https://example.com");
  await page.getByLabel(/Contact email/).fill("maker@example.com");
  await page.getByRole("button", { name: "Continue to preview" }).click();
  await expect(page.locator('[data-preview="sidebar"]')).toContainText("Test Brand");
  await expect(page.locator('[data-preview="sidebar"]')).toContainText("A clear headline");
  await expect(page.locator('[data-preview="sidebar"]')).toContainText("A useful description");
  await page.getByRole("button", { name: "Continue to review" }).click();
  await expect(page.locator(".booking-review")).toContainText("$99 USD / month / campaign");
  await expect(page.locator(".booking-review")).toContainText("maker@example.com");
  await page.getByRole("button", { name: "Continue to Dodo checkout" }).click();
  await expect(page.getByRole("status")).toContainText("Dodo checkout isn't connected yet");
  await expect(page.getByRole("status")).toContainText("no campaign was activated");
  await expect(page).toHaveURL(/\/book\/sidebar$/);
});

test("Spotlight positions are not falsely available and its preview matches the format", async ({ page }) => {
  await page.goto("/book/spotlight");
  await expect(page.getByRole("radio", { name: /Position 1/ })).toBeDisabled();
  await expect(page.getByRole("radio", { name: /Automatic allocation preference/ })).toBeChecked();
  await page.getByRole("button", { name: "Continue to details" }).click();
  await page.getByLabel(/Brand or product name/).fill("Test Spotlight");
  await page.getByLabel(/^Headline/).fill("A spotlight headline");
  await page.getByLabel(/Short description/).fill("A short description for this spotlight preview.");
  await page.getByLabel(/Website URL/).fill("https://example.com");
  await page.getByLabel(/Contact email/).fill("maker@example.com");
  await page.getByRole("button", { name: "Continue to preview" }).click();
  await expect(page.locator('[data-preview="spotlight"]')).toContainText("Test Spotlight");
  await expect(page.locator('[data-preview="spotlight"] .booking-preview-launch')).toHaveCount(3);
  await expect(page.locator('[data-preview="spotlight"] .spotlight-banner')).toHaveCount(1);
  await page.getByRole("button", { name: "Continue to review" }).click();
  await expect(page.locator(".booking-review")).toContainText("$299 USD / month / campaign");
});

test("success ignores browser return parameters and cancellation is explicit", async ({ page }) => {
  await page.goto("/book/success?status=succeeded&order_id=made-up&subscription_id=made-up");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("can’t confirm");
  await expect(page.getByText("This order and subscription were verified", { exact: false })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Go to dashboard" })).toHaveCount(0);
  await page.goto("/book/cancel");
  await expect(page.getByText("Checkout wasn’t completed", { exact: false })).toBeVisible();
  await expect(page.getByText("No campaign was activated", { exact: false })).toBeVisible();
});

test("Spotlight diagram controls work and reduced motion starts paused", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/advertise/spotlight");
  await expect(page.getByRole("button", { name: "Play Spotlight diagram" })).toBeVisible();
  await expect(page.locator(".advertising-demo-controls")).toContainText("position 1 of 3");
  await page.getByRole("button", { name: "Next Spotlight diagram position" }).click();
  await expect(page.locator(".advertising-demo-controls")).toContainText("position 2 of 3");
  await page.getByRole("button", { name: "Previous Spotlight diagram position" }).click();
  await expect(page.locator(".advertising-demo-controls")).toContainText("position 1 of 3");
});

test("Spotlight diagram pauses for focus and hidden tabs and resumes when visible", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T00:00:00Z") });
  await page.goto("/advertise/spotlight", { waitUntil: "networkidle" });
  const label = page.locator(".advertising-demo-controls");
  await expect(label).toContainText("position 1 of 3");
  await page.clock.fastForward(5100);
  await expect(label).toContainText("position 2 of 3");
  await page.getByRole("button", { name: "Pause Spotlight diagram" }).focus();
  await page.clock.fastForward(5100);
  await expect(label).toContainText("position 2 of 3");
  await page.getByRole("button", { name: "Pause Spotlight diagram" }).blur();
  await page.clock.fastForward(5100);
  await expect(label).toContainText("position 3 of 3");
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
  await page.clock.fastForward(5100);
  await expect(label).toContainText("position 3 of 3");
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
  await page.clock.fastForward(5100);
  await expect(label).toContainText("position 1 of 3");
});

test("all seven routes fit desktop, tablet and mobile without overflow", async ({ page }) => {
  test.setTimeout(90_000);
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), `${route} at ${width}px`).toBe(false);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  }
});
