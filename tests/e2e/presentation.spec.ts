import { expect, test } from "@playwright/test";
import { categories } from "../../apps/web/lib/config";
import { guides } from "../../apps/web/content/guides";

test("guide artwork stays 16:9 above readable titles, descriptions and metadata", async ({ page }) => {
  for (const [route, width] of [["/guides", 320], ["/guides", 390], ["/guides", 768], ["/guides", 1440], ["/", 390]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(route);
    await expect(page.locator(".guide-row")).toHaveCount(guides.length);
    await page.waitForLoadState("networkidle");
    await page.locator("[data-guide-image]").evaluateAll((images) => images.forEach((image) => { (image as HTMLImageElement).loading = "eager"; }));
    await expect.poll(() => page.locator("[data-guide-image]").evaluateAll((images) => images.every((image) => { const item = image as HTMLImageElement; return item.complete && item.naturalWidth > 0 && Math.abs(item.naturalWidth / item.naturalHeight - 16 / 9) < .01; }))).toBe(true);
    for (const guide of guides) {
      const card = page.locator(".guide-row").filter({ hasText: guide.title });
      await expect(card).toHaveAttribute("href", `/guides/${guide.slug}`);
      await expect(card.locator(".guide-description")).toHaveText(guide.description);
      await expect(card.locator(".guide-description")).toBeVisible();
      await expect(card.locator(".guide-duration")).toContainText(`${guide.minutes} min read`);
      await expect(card.locator(".guide-art-badge svg")).toHaveCount(1);
      const geometry = await card.evaluate((element) => {
        const art = element.querySelector(".guide-art")!.getBoundingClientRect();
        const copy = element.querySelector(".guide-copy")!.getBoundingClientRect();
        const title = element.querySelector(".guide-copy strong")!.getBoundingClientRect();
        const description = element.querySelector(".guide-description")!.getBoundingClientRect();
        const meta = element.querySelector(".guide-meta")!.getBoundingClientRect();
        const duration = element.querySelector(".guide-duration")!.getBoundingClientRect();
        return { art: { x: art.x, y: art.y, width: art.width, height: art.height, bottom: art.bottom }, copy: { x: copy.x, y: copy.y, width: copy.width }, title: { bottom: title.bottom }, description: { y: description.y, bottom: description.bottom }, meta: { y: meta.y }, duration: { y: duration.y } };
      });
      expect(Math.abs(geometry.art.width / geometry.art.height - 16 / 9), `${guide.slug} at ${width}px`).toBeLessThan(.02);
      expect(geometry.copy.y).toBeGreaterThanOrEqual(geometry.art.bottom - 1);
      expect(Math.abs(geometry.copy.x - geometry.art.x)).toBeLessThan(1);
      expect(Math.abs(geometry.copy.width - geometry.art.width)).toBeLessThan(1);
      expect(geometry.description.y).toBeGreaterThan(geometry.title.bottom);
      expect(geometry.meta.y).toBeGreaterThanOrEqual(geometry.description.bottom);
      expect(geometry.duration.y).toBeGreaterThan(geometry.description.bottom);
    }
  }
});

test("founder identity stays below the banner at mobile and desktop widths", async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/founders/tejas");
    const banner = page.locator(".founder-cover");
    const identity = page.locator(".founder-profile-header h1");
    await expect(identity).toBeVisible();
    const geometry = await identity.evaluate((element) => {
      const name = element.getBoundingClientRect();
      const cover = document.querySelector(".founder-cover")!.getBoundingClientRect();
      const avatar = document.querySelector(".founder-profile-header .founder-avatar")!.getBoundingClientRect();
      return { coverBottom: cover.bottom, nameTop: name.top, nameRight: name.right, avatarRight: avatar.right, avatarLeft: avatar.left };
    });
    expect(geometry.nameTop, `founder name at ${width}px`).toBeGreaterThanOrEqual(geometry.coverBottom + 8);
    expect(geometry.nameRight).toBeLessThanOrEqual(width);
    expect(geometry.avatarRight).toBeLessThan(width);
    expect(geometry.avatarLeft).toBeGreaterThanOrEqual(0);
    await expect(banner).toBeVisible();
  }
});

test("pointer selection does not draw a rectangular button highlight", async ({ page }) => {
  await page.goto("/");
  const input = page.getByRole("textbox", { name: "Your product website URL" });
  const submit = page.getByRole("button", { name: "Submit product", exact: true });
  await input.fill("yourproduct.com");
  await submit.hover();
  await page.mouse.down();
  await expect(submit).toBeFocused();
  const focus = await submit.evaluate((element) => ({ button: getComputedStyle(element).outlineStyle, form: getComputedStyle(document.querySelector(".submission-form")!).outlineStyle, visible: element.matches(":focus-visible") }));
  expect(focus).toEqual({ button: "none", form: "none", visible: false });
  await page.mouse.up();
  await expect(page.getByRole("status")).toContainText("Publishing isn't connected yet");
  expect(await page.locator(".submission-form").evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("none");
  await submit.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(submit).toBeFocused();
  const keyboardFocus = await submit.evaluate((element) => ({ outline: getComputedStyle(element).outlineStyle, decoration: getComputedStyle(element).textDecorationLine, visible: element.matches(":focus-visible") }));
  expect(keyboardFocus.visible).toBe(true);
  expect(keyboardFocus.outline).toBe("none");
  expect(keyboardFocus.decoration).toBe("underline");
  await page.goto("/founders/tejas");
  const contact = page.locator(".founder-profile-actions").getByRole("link", { name: "Say hello" });
  await contact.focus();
  expect(await contact.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("none");
});

test("every category index entry displays its own visible icon", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/categories");
    await expect(page.locator(".category-index article")).toHaveCount(categories.length);
    const iconNames = new Set<string>();
    for (const category of categories) {
      const link = page.locator(`.category-index a[href='/categories/${category.slug}']`);
      await expect(link).toContainText(category.name);
      const icon = link.locator("svg.category-icon");
      await expect(icon).toHaveCount(1);
      await expect(icon).toBeVisible();
      await expect(icon).toHaveAttribute("aria-hidden", "true");
      const detail = await icon.evaluate((element) => ({ width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height, icon: [...element.classList].find((name) => name.startsWith("lucide-") && name !== "lucide") ?? "" }));
      expect(detail.width).toBeGreaterThanOrEqual(15);
      expect(detail.height).toBeGreaterThanOrEqual(15);
      expect(detail.icon).not.toBe("");
      iconNames.add(detail.icon);
    }
    expect(iconNames.size).toBe(categories.length);
  }
});
