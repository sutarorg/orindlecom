import { expect, test } from "@playwright/test";
import { categories } from "../../lib/config";
import { guides } from "../../content/guides";

test("guide artwork stays 16:9 above readable titles, descriptions and metadata", async ({ page }) => {
  for (const [route, width] of [["/guides", 320], ["/guides", 390], ["/guides", 768], ["/guides", 1440], ["/", 390]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(route);
    await expect(page.locator(".guide-row")).toHaveCount(guides.length);
    await page.locator("[data-guide-image]").evaluateAll((images) => images.forEach((image) => { (image as HTMLImageElement).loading = "eager"; }));
    await expect.poll(() => page.locator("[data-guide-image]").evaluateAll((images) => images.every((image) => { const item = image as HTMLImageElement; return item.complete && item.naturalWidth > 0 && Math.abs(item.naturalWidth / item.naturalHeight - 16 / 9) < .01; }))).toBe(true);
    for (const guide of guides) {
      const card = page.getByRole("link", { name: guide.title, exact: true });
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
