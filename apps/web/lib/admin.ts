import type { CampaignStatus, PlacementType, ProductStatus } from "@/lib/types";

export const adminNavigation = [
  {
    label: "WORKSPACE",
    items: [
      { label: "Overview", href: "/admin", icon: "overview" },
      { label: "Products", href: "/admin/products", icon: "products" },
      { label: "Users", href: "/admin/users", icon: "users" },
      { label: "Reports", href: "/admin/reports", icon: "reports" },
    ],
  },
  {
    label: "MONETIZATION",
    items: [
      {
        label: "Advertisements",
        href: "/admin/advertisements",
        icon: "advertisements",
      },
      { label: "Campaigns", href: "/admin/campaigns", icon: "campaigns" },
      { label: "Bookings", href: "/admin/bookings", icon: "bookings" },
      { label: "Orders", href: "/admin/orders", icon: "orders" },
      {
        label: "Subscriptions",
        href: "/admin/subscriptions",
        icon: "subscriptions",
      },
    ],
  },
  {
    label: "OPERATIONS",
    items: [
      { label: "Crawls", href: "/admin/crawls", icon: "crawls" },
      { label: "SEO", href: "/admin/seo", icon: "seo" },
      { label: "Audit logs", href: "/admin/audit-logs", icon: "audit" },
      { label: "Settings", href: "/admin/settings", icon: "settings" },
    ],
  },
] as const;

export type AdminPage =
  | "overview"
  | "products"
  | "users"
  | "reports"
  | "advertisements"
  | "campaigns"
  | "bookings"
  | "orders"
  | "subscriptions"
  | "crawls"
  | "seo"
  | "audit-logs"
  | "settings";
export type AdminIcon =
  (typeof adminNavigation)[number]["items"][number]["icon"];
export const adminPages = adminNavigation.flatMap<
  (typeof adminNavigation)[number]["items"][number]
>((group) => [...group.items]);
export const adminTitle = (path: string) =>
  adminPages.find((page) => page.href === path.replace(/\/+$/, ""))?.label ??
  "Overview";

export const adminInventory = [
  ...Array.from({ length: 4 }, (_, i) => ({
    id: `LEFT_${i + 1}`,
    family: "sidebar" as const,
    side: "left" as const,
    index: i,
  })),
  ...Array.from({ length: 4 }, (_, i) => ({
    id: `RIGHT_${i + 1}`,
    family: "sidebar" as const,
    side: "right" as const,
    index: i + 4,
  })),
  ...Array.from({ length: 3 }, (_, i) => ({
    id: `SPOTLIGHT_${i + 1}`,
    family: "spotlight" as const,
    side: null,
    index: i,
  })),
];

export type AdminSlot = (typeof adminInventory)[number];
export type AdminProduct = {
  id: string;
  slug: string;
  name: string;
  owner: string;
  ownerId: string;
  category: string;
  publishedAt: string | null;
  indexable: boolean;
  views: number;
  reports: number;
  status: ProductStatus;
};
export type AdminCampaign = {
  id: string;
  name: string;
  owner: string;
  ownerId: string;
  type: PlacementType;
  status: CampaignStatus;
  url: string;
  logoUrl?: string;
  headline?: string;
  description?: string;
  subscriptionId?: string;
  entitled: boolean;
  startsAt: string;
  endsAt: string;
  impressions: number;
  clicks: number;
  scheduled: number;
};
export type AdminBooking = {
  id: string;
  campaign: string;
  owner: string;
  type: PlacementType;
  state: "reserved" | "paid" | "expired" | "issue";
  providerId?: string;
  startsAt?: string;
  endsAt?: string;
  issue?: string;
};
export type AdminOrder = {
  id: string;
  providerId: string;
  user: string;
  campaign: string;
  amount: number;
  currency: string;
  status: "succeeded" | "failed" | "refunded" | "disputed";
  confirmed: boolean;
  createdAt: string;
};
export type AdminSubscription = {
  id: string;
  providerId: string;
  user: string;
  campaign: string;
  type: PlacementType;
  status: "active" | "renewing" | "cancelled" | "on-hold" | "ended";
  renewal?: string;
  cancellation?: string;
  amount: number;
  currency: string;
  confirmed: boolean;
};
export type AdminUser = {
  id: string;
  name: string;
  email: string;
  status: "active" | "suspended";
  products: number;
  comments: number;
  reports: number;
  campaigns: number;
};
export type AdminReport = {
  id: string;
  type: "product" | "comment" | "user" | "advertisement";
  target: string;
  reporter: string;
  reason: string;
  status: "open" | "dismissed" | "resolved";
  createdAt: string;
};
export type AdminCrawl = {
  id: string;
  url: string;
  owner: string;
  status:
    | "queued"
    | "running"
    | "completed"
    | "partial"
    | "failed"
    | "cancelled";
  pages: number;
  screenshots: number;
  ai: "not-run" | "completed" | "failed";
  runtime?: number;
  error?: string;
  createdAt: string;
};
export type AdminAudit = {
  id: string;
  actor: string;
  action: string;
  resource: string;
  time: string;
  reason?: string;
  metadata?: Record<string, unknown>;
};
export type AdminSeo = {
  id: string;
  path: string;
  indexable: boolean;
  metadata: boolean;
  canonical: boolean;
  sitemap: boolean;
  searchConsole: "not-connected" | "indexed" | "excluded" | "unknown";
};
export type AdminSlotMetrics = {
  lastDisplay?: string;
  impressions: number;
  clicks: number;
};
export type AdminAlert = {
  id: string;
  title: string;
  description: string;
  href?: string;
};
export type AdminSession = { id: string; name: string; email: string };
export type AdminMetric = { value: number | null; data: boolean };
export type AdminMetrics = {
  users: AdminMetric;
  published: AdminMetric;
  advertisers: AdminMetric;
  campaigns: AdminMetric;
  sidebar: AdminMetric;
  spotlight: AdminMetric;
  revenue: AdminMetric;
  succeeded: AdminMetric;
  failed: AdminMetric;
  views: AdminMetric;
  visits: AdminMetric;
};
export type AdminChartPoint = {
  date: string;
  revenue: number;
  publications: number;
  users: number;
  impressions: number;
  clicks: number;
  sidebar: number;
  spotlight: number;
};
export type AdminData = {
  products: AdminProduct[];
  campaigns: AdminCampaign[];
  bookings: AdminBooking[];
  orders: AdminOrder[];
  subscriptions: AdminSubscription[];
  users: AdminUser[];
  reports: AdminReport[];
  crawls: AdminCrawl[];
  audit: AdminAudit[];
  seo: AdminSeo[];
  alerts: AdminAlert[];
  slotMetrics: Record<string, AdminSlotMetrics>;
  metrics: AdminMetrics;
  series: AdminChartPoint[];
  settings?: Record<string,unknown>;
  integrations?: Record<string,boolean>;
};

export const emptyAdminMetrics: AdminMetrics = {
  users: { value: 0, data: true },
  published: { value: 0, data: true },
  advertisers: { value: 0, data: true },
  campaigns: { value: 0, data: true },
  sidebar: { value: 0, data: true },
  spotlight: { value: 0, data: true },
  revenue: { value: null, data: false },
  succeeded: { value: null, data: false },
  failed: { value: null, data: false },
  views: { value: null, data: false },
  visits: { value: null, data: false },
};

export const emptyAdminData: AdminData = {
  products: [],
  campaigns: [],
  bookings: [],
  orders: [],
  subscriptions: [],
  users: [],
  reports: [],
  crawls: [],
  audit: [],
  seo: [],
  alerts: [],
  slotMetrics: {},
  metrics: emptyAdminMetrics,
  series: [],
};

export const adminDescriptions: Record<AdminPage, string> = {
  overview: "A clear view of what’s happening across ORINDLE.",
  products: "Manage published products and keep the directory healthy.",
  users: "Manage accounts, inspect activity and handle account restrictions.",
  reports: "Review reports and take clear, accountable moderation actions.",
  advertisements: "Monitor physical placements and manage campaign capacity.",
  campaigns: "Inspect creatives, subscriptions and campaign performance.",
  bookings: "Track reservations, paid periods and booking issues.",
  orders: "Review Dodo payment records and confirmed revenue.",
  subscriptions: "Monitor recurring payments, renewals and cancellations.",
  crawls: "Inspect website crawling, screenshots and AI processing jobs.",
  seo: "Monitor indexability, metadata and search visibility.",
  "audit-logs": "A read-only history of administrative actions and reasons.",
  settings: "Manage site configuration and integration status.",
};

export const adminSettingsTabs = [
  "General",
  "Advertising",
  "Providers",
  "SEO & flags",
] as const;
export type AdminSettingsTab = (typeof adminSettingsTabs)[number];

export function adminSearchItems() {
  return adminPages.map((page) => ({
    ...page,
    description:
      adminDescriptions[
        page.href === "/admin" ? "overview" : (page.href.slice(7) as AdminPage)
      ],
  }));
}

export function adminDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);
}
export function adminDateTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
      }).format(date);
}

export function adminMoney(value: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export function confirmedRevenue(orders: AdminOrder[]) {
  return orders
    .filter((order) => order.confirmed && order.status === "succeeded")
    .reduce((sum, order) => sum + order.amount, 0);
}

export function confirmedRecurringRevenue(subscriptions: AdminSubscription[]) {
  return subscriptions
    .filter(
      (subscription) =>
        subscription.confirmed &&
        (subscription.status === "active" ||
          subscription.status === "renewing"),
    )
    .reduce((sum, subscription) => sum + subscription.amount, 0);
}

export function validateAllocation(
  sidebar: string,
  spotlight: string,
  protectedSidebar = 0,
  protectedSpotlight = 0,
) {
  if (!sidebar.trim() && !spotlight.trim())
    return { sidebar: null, spotlight: null, error: null };
  if (!sidebar.trim() || !spotlight.trim())
    return {
      sidebar: null,
      spotlight: null,
      error: "Enter both allocations, or clear both to leave allocation unset.",
    };
  const left = Number(sidebar),
    right = Number(spotlight);
  if (
    !Number.isInteger(left) ||
    !Number.isInteger(right) ||
    left < 0 ||
    right < 0
  )
    return {
      sidebar: null,
      spotlight: null,
      error: "Use whole numbers of zero or more.",
    };
  if (left + right > 20)
    return {
      sidebar: null,
      spotlight: null,
      error: "Sidebar and Spotlight must total 20 or fewer campaigns.",
    };
  if (left < protectedSidebar || right < protectedSpotlight)
    return {
      sidebar: null,
      spotlight: null,
      error: "An allocation cannot be reduced below existing paid campaigns.",
    };
  return { sidebar: left, spotlight: right, error: null };
}

export function campaignActionAllowed(
  campaign: AdminCampaign,
  action: "pause" | "resume",
) {
  return action === "pause"
    ? campaign.status === "active"
    : campaign.status === "paused" && campaign.entitled;
}
export function crawlActionAllowed(
  crawl: AdminCrawl,
  action: "retry" | "cancel",
) {
  return action === "cancel"
    ? crawl.status === "queued"
    : crawl.status === "partial" || crawl.status === "failed";
}

export function filterAdminRows<T>(
  rows: T[],
  query: string,
  status: string,
  fields: (keyof T)[],
) {
  const value = query.trim().toLowerCase();
  return rows.filter(
    (row) =>
      (status === "all" ||
        String(
          (row as Record<string, unknown>).status ??
            (row as Record<string, unknown>).state ??
            "",
        ) === status) &&
      (!value ||
        fields.some((field) =>
          String(row[field] ?? "")
            .toLowerCase()
            .includes(value),
        )),
  );
}
