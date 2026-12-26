import { test, expect } from "@playwright/test";

const routes = [
  ["/admin", "Overview"],
  ["/admin/products", "Products"],
  ["/admin/advertisements", "Advertisements"],
  ["/admin/campaigns", "Campaigns"],
  ["/admin/bookings", "Bookings"],
  ["/admin/orders", "Orders"],
  ["/admin/subscriptions", "Subscriptions"],
  ["/admin/users", "Users"],
  ["/admin/reports", "Reports"],
  ["/admin/crawls", "Crawls"],
  ["/admin/seo", "SEO"],
  ["/admin/settings", "Settings"],
  ["/admin/audit-logs", "Audit logs"],
] as const;

test("all admin routes share a private shell and honest empty states", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const [path, title] of routes) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1, name: `${title}.` }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Admin navigation" }),
    ).toBeVisible();
    await expect(page.locator(".admin-topbar")).toBeVisible();
    await expect(
      page.locator(
        ".public-header, .public-footer, .ad-rail, .mobile-sponsor-ticker, .spotlight-section",
      ),
    ).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex.*nofollow/,
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("overview filters, charts, alerts and account menu work without fake data", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/admin");
  await expect(page.getByText("No data yet").first()).toBeVisible();
  await page.getByRole("button", { name: "Publications", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Publications", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Clicks", exact: true }).click();
  await expect(
    page.getByText("No click data has been recorded."),
  ).toBeVisible();
  await page.getByLabel("Overview time period").selectOption("7");
  await expect(page.getByLabel("Overview time period")).toHaveValue("7");
  await page.getByRole("button", { name: "Alerts", exact: true }).click();
  await expect(page.getByText("You’re all caught up.")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Account menu" }).click();
  await expect(
    page.getByText("Admin sign-in isn’t connected.", { exact: false }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Export", exact: true }).click();
  await page.getByRole("button", { name: "Confirm action" }).click();
  await expect(page.getByRole("status")).toContainText("not performed");
});

test("global search finds routes and desktop sidebar collapses", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/admin");
  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  await expect(page.locator(".admin-app")).toHaveClass(/admin-is-collapsed/);
  await page.getByRole("button", { name: "Expand sidebar" }).click();
  await expect(page.locator(".admin-app")).not.toHaveClass(
    /admin-is-collapsed/,
  );
  await page.getByLabel("Global admin search").fill("campaign");
  await expect(
    page
      .locator("#admin-search-results")
      .getByRole("link", { name: /Campaigns/ }),
  ).toBeVisible();
  await page
    .locator("#admin-search-results")
    .getByRole("link", { name: /Campaigns/ })
    .click();
  await expect(page).toHaveURL(/\/admin\/campaigns/);
});

test("inventory shows exactly 11 slots, correct cap and validated allocation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/admin/advertisements");
  await expect(page.locator("tbody tr")).toHaveCount(11);
  for (const id of [
    "LEFT_1",
    "LEFT_2",
    "LEFT_3",
    "LEFT_4",
    "RIGHT_1",
    "RIGHT_2",
    "RIGHT_3",
    "RIGHT_4",
    "SPOTLIGHT_1",
    "SPOTLIGHT_2",
    "SPOTLIGHT_3",
  ])
    await expect(page.getByText(id, { exact: true })).toBeVisible();
  await expect(page.getByText("$99", { exact: false })).toBeVisible();
  await expect(page.getByText("$299", { exact: false })).toBeVisible();
  await page.getByLabel("Filter slot family").selectOption("spotlight");
  await expect(page.locator("tbody tr")).toHaveCount(3);
  await page.getByRole("button", { name: "Configure" }).click();
  await page.getByLabel("Sidebar campaigns").fill("15");
  await page.getByLabel("Spotlight campaigns").fill("6");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("alert")).toContainText("20 or fewer");
  await page.getByLabel("Spotlight campaigns").fill("5");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(
    page.getByRole("dialog", { name: "Save allocation" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Confirm action" }).click();
  await expect(
    page.getByText("Enter a reason", { exact: false }),
  ).toBeVisible();
  await page
    .getByLabel("Reason", { exact: false })
    .fill("Verify configuration boundary");
  await page.getByRole("button", { name: "Confirm action" }).click();
  await expect(page.getByRole("status")).toContainText(
    "no audit entry was created",
  );
});

test("campaign destination validation is local and does not activate anything", async ({
  page,
}) => {
  await page.goto("/admin/campaigns");
  await expect(page.getByText("No campaigns yet")).toBeVisible();
  await page.getByRole("button", { name: "Validate destination" }).click();
  await page.getByLabel("Destination URL").fill("javascript:alert(1)");
  await page.getByRole("button", { name: "Validate", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("valid HTTP or HTTPS");
  await page.getByLabel("Destination URL").fill("example.com");
  await page.getByRole("button", { name: "Validate", exact: true }).click();
  await expect(page.getByRole("status")).toContainText(
    "Valid format: https://example.com/",
  );
  await expect(page.getByRole("button", { name: /activate/i })).toHaveCount(0);
});

test("settings tabs, secrets boundary and audited save feedback work", async ({
  page,
}) => {
  await page.goto("/admin/settings");
  await page.getByRole("tab", { name: "Providers" }).click();
  await expect(page.getByText("Dodo Payments", { exact: true })).toBeVisible();
  await expect(
    page.getByText("No API keys, secrets or credentials are displayed.", {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "SEO & flags" }).click();
  await expect(
    page.getByText("Search Console", { exact: true }).first(),
  ).toBeVisible();
  await page.getByRole("tab", { name: "General" }).click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await page
    .getByLabel("Reason", { exact: false })
    .fill("Review configuration");
  await page.getByRole("button", { name: "Confirm action" }).click();
  await expect(page.getByRole("status")).toContainText("nothing was saved");
});

test("tablet and mobile use a Sheet and keep tables inside their viewport", async ({
  page,
}) => {
  for (const width of [768, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/admin/advertisements");
    await expect(
      page.getByRole("button", { name: "Open admin navigation" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Open admin navigation" }).click();
    await expect(
      page.getByRole("dialog", { name: "Admin navigation" }),
    ).toBeVisible();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: "Products", exact: true })
      .click();
    await expect(page).toHaveURL(/\/admin\/products/);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(
      await page
        .locator(".admin-table-scroll")
        .evaluate((element) => element.scrollWidth >= element.clientWidth),
    ).toBe(true);
  }
});
