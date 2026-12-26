import { expect, test } from "@playwright/test";

const routes = [
  "/dashboard",
  "/dashboard/products",
  "/dashboard/products/new",
  "/dashboard/profile",
  "/dashboard/saved",
  "/dashboard/bookings",
  "/dashboard/advertisements",
  "/dashboard/analytics",
  "/dashboard/settings",
  "/dashboard/notifications",
];

test("dashboard routes are private, ad-free and responsive without fake data", async ({
  page,
  request,
}) => {
  test.setTimeout(120_000);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), `${route} at ${width}`).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/,
      );
      await expect(page.locator('meta[name="referrer"]')).toHaveAttribute(
        "content",
        "no-referrer",
      );
      await expect(
        page.locator(
          ".ad-rail,.mobile-sponsor-ticker,[data-placement],.spotlight-banner,.public-header,.public-footer",
        ),
      ).toHaveCount(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        `${route} at ${width}`,
      ).toBe(false);
    }
  }
  const sitemap = await request.get("/sitemap.xml");
  const text = await sitemap.text();
  for (const route of routes)
    expect(text).not.toContain(`https://orindle.com${route}`);
});

test("overview shows useful launch actions without fake activity or active subscriptions", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Make room for what’s next",
  );
  await expect(page.getByText("Your numbers will appear here when account data is connected.")).toBeVisible();
  await expect(page.locator(".dashboard-metric strong").first()).toHaveText("—");
  await expect(
    page.getByText("Active subscriptions", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Recent activity" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Your workspace is ready" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Launch a product", exact: true }).first(),
  ).toHaveAttribute("href", "/dashboard/products/new");
  await page
    .getByRole("link", { name: "Launch a product", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/dashboard\/products\/new$/);
});

test("mobile sheet, tablet collapse and account menu are accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Open navigation" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("heading", { name: "ORINDLE workspace" }),
  ).toBeVisible();
  await dialog.getByRole("link", { name: "Saved products" }).click();
  await expect(page).toHaveURL(/\/dashboard\/saved$/);
  await expect(dialog).toHaveCount(0);
  await page.getByRole("button", { name: "Account menu" }).click();
  await expect(
    page.getByRole("link", { name: "Settings", exact: true }).last(),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Account menu" }),
  ).toHaveAttribute("aria-expanded", "false");
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/dashboard");
  await expect(
    page.getByRole("button", { name: "Expand navigation" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Expand navigation" }).click();
  await expect(
    page.getByRole("button", { name: "Collapse navigation" }),
  ).toHaveAttribute("aria-expanded", "true");
});

test("product editor validates, previews and preserves form data on unavailable publication", async ({
  page,
}) => {
  await page.goto("/dashboard/products/new");
  await page.getByRole("button", { name: "Publish product" }).click();
  await expect(
    page.getByText("Enter a product name (at least 2 characters).", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByLabel("Product name", { exact: true })).toBeFocused();
  await page.getByLabel("Product name", { exact: true }).fill("Useful tool");
  await page
    .getByLabel("Website URL", { exact: true })
    .fill("https://example.com");
  await page
    .getByLabel("Tagline", { exact: true })
    .fill("A useful independent tool");
  await page
    .getByLabel("Category", { exact: true })
    .selectOption("productivity");
  await expect(page.locator(".dashboard-product-preview")).toContainText(
    "Useful tool",
  );
  await page.getByRole("tab", { name: "Description & features" }).click();
  await page
    .getByRole("textbox", { name: "Description Optional" })
    .fill("A useful description for people.");
  await page.getByRole("tab", { name: "SEO metadata" }).click();
  await page.getByLabel(/SEO title/).fill("Useful tool for makers");
  await page.getByRole("button", { name: "Publish product" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Nothing was published or saved",
  );
  await page.getByRole("tab", { name: "Basics", exact: true }).click();
  await expect(page.getByLabel("Product name", { exact: true })).toHaveValue(
    "Useful tool",
  );
  await page.getByRole("tab", { name: "Changelog", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Publish update" }),
  ).toHaveCount(0);
});

test("profile preview is local, privacy controls work and public profile never impersonates a founder", async ({
  page,
}) => {
  await page.goto("/dashboard/profile");
  await page.getByRole("button", { name: "View public profile" }).click();
  await expect(page.getByRole("status")).toContainText(
    "A public profile isn’t connected yet",
  );
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(
    page.getByText("Enter your full name (at least 2 characters).", {
      exact: true,
    }),
  ).toBeVisible();
  await page.getByLabel("Full name", { exact: true }).fill("A Maker");
  await page.getByLabel("Username", { exact: true }).fill("a_maker");
  await page.getByLabel("Bio", { exact: true }).fill("Building useful things.");
  await page.getByLabel(/Location/).fill("Pune, India");
  await page.getByRole("checkbox", { name: "Show location" }).check();
  await expect(page.locator(".dashboard-profile-preview")).toContainText(
    "A Maker",
  );
  await expect(page.locator(".dashboard-profile-preview")).toContainText(
    "Pune, India",
  );
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Nothing was saved or uploaded",
  );
  await expect(page.getByLabel("Full name", { exact: true })).toHaveValue(
    "A Maker",
  );
  await expect(page.getByText("Verified Maker", { exact: false })).toHaveCount(
    1,
  );
});

test("settings preserve choices and deletion needs explicit confirmation", async ({
  page,
}) => {
  await page.goto("/dashboard/settings");
  await page.getByRole("checkbox", { name: /Public profile/ }).uncheck();
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(page.getByRole("status")).toContainText("Nothing was saved");
  await expect(
    page.getByRole("checkbox", { name: /Public profile/ }),
  ).not.toBeChecked();
  await page.getByRole("tab", { name: "Email & notifications" }).click();
  await expect(
    page.getByRole("checkbox", { name: /Weekly ORINDLE newsletter/ }),
  ).not.toBeChecked();
  await page.getByRole("button", { name: "Change email" }).click();
  await expect(page.getByRole("status")).toContainText(
    "No email was changed or sent",
  );
  await page.getByRole("tab", { name: "Account", exact: true }).click();
  await page.getByRole("button", { name: "Request deletion" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Confirm deletion request" }),
  ).toBeDisabled();
  await dialog.getByRole("textbox").fill("DELETE");
  await dialog
    .getByRole("button", { name: "Confirm deletion request" })
    .click();
  await expect(page.getByRole("status")).toContainText("No request was sent");
});

test("analytics separates campaigns and unknown products cannot expose another owner", async ({
  page,
}) => {
  await page.goto("/dashboard/analytics?scope=campaigns");
  await expect(
    page.getByRole("heading", { name: "Campaign analytics" }),
  ).toBeVisible();
  await expect(
    page.getByText("Viewable impressions", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("CTR", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Top products", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Products", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Top products", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Date range").selectOption("7");
  await expect(
    page.getByText("Not enough data yet", { exact: true }),
  ).toBeVisible();
  const response = await page.goto("/dashboard/products/not-owned");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "This item isn’t available",
  );
});
