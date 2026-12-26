import { z } from "zod";
import { categories } from "@/lib/config";
import type {
  CampaignStatus,
  PlacementType,
  PricingType,
  ProductStatus,
} from "@/lib/types";

export const dashboardNavigation = [
  {
    label: "WORKSPACE",
    items: [
      { label: "Overview", href: "/dashboard", icon: "overview" },
      { label: "My products", href: "/dashboard/products", icon: "products" },
      { label: "My profile", href: "/dashboard/profile", icon: "profile" },
      { label: "Saved products", href: "/dashboard/saved", icon: "saved" },
    ],
  },
  {
    label: "GROWTH",
    items: [
      { label: "My bookings", href: "/dashboard/bookings", icon: "bookings" },
      {
        label: "My advertisements",
        href: "/dashboard/advertisements",
        icon: "advertisements",
      },
      { label: "Analytics", href: "/dashboard/analytics", icon: "analytics" },
    ],
  },
  {
    label: "ACCOUNT",
    items: [
      { label: "Settings", href: "/dashboard/settings", icon: "settings" },
    ],
  },
] as const;

export const dashboardPageTitles = [
  ["/dashboard", "Overview"],
  ["/dashboard/products", "My products"],
  ["/dashboard/profile", "My profile"],
  ["/dashboard/saved", "Saved products"],
  ["/dashboard/bookings", "My bookings"],
  ["/dashboard/advertisements", "My advertisements"],
  ["/dashboard/analytics", "Analytics"],
  ["/dashboard/settings", "Settings"],
  ["/dashboard/notifications", "Notifications"],
] as const;

export function dashboardTitle(path: string): string {
  const clean = path.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
  if (clean.startsWith("/dashboard/products/"))
    return clean === "/dashboard/products/new"
      ? "Launch a product"
      : "Product editor";
  return (
    dashboardPageTitles.find(([route]) => route === clean)?.[1] ?? "Overview"
  );
}

export type DashboardSession = {
  id: string;
  name: string;
  username: string | null;
  avatarUrl?: string;
};
export type DashboardMetricKey =
  | "publishedProducts"
  | "pageViews"
  | "outboundVisits"
  | "upvotes"
  | "bookmarks"
  | "comments"
  | "activeSubscriptions";
export type DashboardMetrics = Record<DashboardMetricKey, number>;
export type DashboardActivity = {
  id: string;
  title: string;
  description: string;
  date: string;
  href?: string;
};
export type DashboardProduct = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  logoUrl?: string;
  status: ProductStatus;
  publishedAt?: string;
  views: number;
  outboundClicks: number;
  upvotes: number;
  featured?: boolean;
};
export type DashboardSaved = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  logoUrl?: string;
};
export type DashboardBooking = {
  id: string;
  campaign: string;
  placement: PlacementType;
  status: string;
  monthlyPrice: number;
  periodStart?: string;
  periodEnd?: string;
  nextRenewal?: string;
  cancelAtPeriodEnd: boolean;
};
export type DashboardCampaign = {
  id: string;
  name: string;
  pitch: string;
  placement: PlacementType;
  status: CampaignStatus;
  price: number;
  logoUrl?: string;
  url?: string;
  impressions: number;
  clicks: number;
  renewal?: string;
};
export type DashboardNotification = {
  id: string;
  title: string;
  description: string;
  date: string;
  read: boolean;
  href?: string;
};
export type DashboardAnalyticsPoint = {
  date: string;
  views: number;
  outbound: number;
  upvotes: number;
  bookmarks: number;
  comments: number;
};
export type DashboardCampaignAnalyticsPoint = {
  date: string;
  impressions: number;
  clicks: number;
};
export type DashboardAnalytics = {
  points: DashboardAnalyticsPoint[];
  campaignPoints: DashboardCampaignAnalyticsPoint[];
  topProducts: { id: string; name: string; views: number; outbound: number }[];
};
export type DashboardProfile = {
  name: string;
  username: string;
  bio: string;
  location: string;
  website: string;
  x: string;
  linkedin: string;
  github: string;
  avatarUrl?: string;
  coverUrl?: string;
  showLocation: boolean;
  showWebsite: boolean;
  showSocials: boolean;
  publicProfile?: boolean;
};
export type DashboardPreferences = {
  weekly: boolean;
  comments: boolean;
  updates: boolean;
  marketing: boolean;
  publicProfile: boolean;
};

export const emptyDashboardProfile: DashboardProfile = {
  name: "",
  username: "",
  bio: "",
  location: "",
  website: "",
  x: "",
  linkedin: "",
  github: "",
  showLocation: false,
  showWebsite: false,
  showSocials: false,
};
export const emptyDashboardPreferences: DashboardPreferences = {
  weekly: false,
  comments: false,
  updates: false,
  marketing: false,
  publicProfile: true,
};

export type DashboardProductForm = {
  name: string;
  tagline: string;
  url: string;
  category: string;
  tags: string;
  description: string;
  features: string;
  pricing: PricingType;
  pricingDetails: string;
  platforms: string;
  logoUrl: string;
  screenshots: string[];
  x: string;
  linkedin: string;
  github: string;
  seoTitle: string;
  seoDescription: string;
  changelogTitle: string;
  changelogBody: string;
};
export const emptyDashboardProduct: DashboardProductForm = {
  name: "",
  tagline: "",
  url: "",
  category: "",
  tags: "",
  description: "",
  features: "",
  pricing: "free",
  pricingDetails: "",
  platforms: "",
  logoUrl: "",
  screenshots: [],
  x: "",
  linkedin: "",
  github: "",
  seoTitle: "",
  seoDescription: "",
  changelogTitle: "",
  changelogBody: "",
};

const urlSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      !value ||
      (/^https?:\/\//i.test(value) &&
        (() => {
          try {
            const u = new URL(value);
            return !!u.hostname && !u.username && !u.password;
          } catch {
            return false;
          }
        })()),
    "Enter a valid http:// or https:// URL.",
  );
const requiredUrl = z
  .string()
  .trim()
  .min(1, "Enter your product website.")
  .refine(
    (value) =>
      /^https?:\/\//i.test(value) &&
      (() => {
        try {
          const u = new URL(value);
          return !!u.hostname && !u.username && !u.password;
        } catch {
          return false;
        }
      })(),
    "Enter a valid http:// or https:// URL.",
  );
export const dashboardProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter a product name (at least 2 characters).")
    .max(80, "Keep the name to 80 characters or fewer."),
  tagline: z
    .string()
    .trim()
    .min(5, "Enter a tagline (at least 5 characters).")
    .max(120, "Keep the tagline to 120 characters or fewer."),
  url: requiredUrl,
  category: z
    .string()
    .refine(
      (value) => categories.some((category) => category.slug === value),
      "Choose a category.",
    ),
  tags: z.string().max(240, "Keep tags to 240 characters or fewer."),
  description: z
    .string()
    .max(3000, "Keep the description to 3,000 characters or fewer."),
  features: z.string().max(2000, "Keep features to 2,000 characters or fewer."),
  pricing: z.enum(["free", "freemium", "paid", "open-source"]),
  pricingDetails: z
    .string()
    .max(240, "Keep pricing details to 240 characters or fewer."),
  platforms: z.string().max(240, "Keep platforms to 240 characters or fewer."),
  logoUrl: z.string(),
  screenshots: z.array(z.string()).max(8, "Add up to 8 screenshots."),
  x: urlSchema,
  linkedin: urlSchema,
  github: urlSchema,
  seoTitle: z.string().max(60, "Keep the SEO title to 60 characters or fewer."),
  seoDescription: z
    .string()
    .max(160, "Keep the SEO description to 160 characters or fewer."),
  changelogTitle: z
    .string()
    .max(100, "Keep the update title to 100 characters or fewer."),
  changelogBody: z
    .string()
    .max(2000, "Keep the update to 2,000 characters or fewer."),
});

export const dashboardProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your full name (at least 2 characters).")
    .max(100, "Keep your name to 100 characters or fewer."),
  username: z
    .string()
    .trim()
    .min(3, "Use at least 3 characters for your username.")
    .max(30, "Keep your username to 30 characters or fewer.")
    .regex(
      /^[a-z0-9_]+$/,
      "Use lowercase letters, numbers or underscores only.",
    ),
  bio: z
    .string()
    .trim()
    .min(1, "Enter a short bio.")
    .max(400, "Keep your bio to 400 characters or fewer."),
  location: z
    .string()
    .max(100, "Keep your location to 100 characters or fewer."),
  website: urlSchema,
  x: urlSchema,
  linkedin: urlSchema,
  github: urlSchema,
  avatarUrl: z.string().optional(),
  coverUrl: z.string().optional(),
  showLocation: z.boolean(),
  showWebsite: z.boolean(),
  showSocials: z.boolean(),
  publicProfile: z.boolean().optional(),
});

export const dashboardChangelogSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Enter an update title (at least 3 characters).")
    .max(100, "Keep the title to 100 characters or fewer."),
  body: z
    .string()
    .trim()
    .min(10, "Describe the update (at least 10 characters).")
    .max(2000, "Keep the update to 2,000 characters or fewer."),
});

export type DashboardErrors = Record<string, string | undefined>;
export function dashboardErrors(error: z.ZodError): DashboardErrors {
  return Object.fromEntries(
    error.issues.map((issue) => [
      String(issue.path[0] ?? "form"),
      issue.message,
    ]),
  );
}
export function dashboardInitials(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toUpperCase();
}
export function dashboardFilter<
  T extends { name: string; category?: string; status?: string },
>(items: T[], search: string, category = "all", status = "all"): T[] {
  const term = search.trim().toLowerCase();
  return items.filter(
    (item) =>
      (!term || item.name.toLowerCase().includes(term)) &&
      (category === "all" || item.category === category) &&
      (status === "all" || item.status === status),
  );
}
export function dashboardDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeZone: "UTC",
      }).format(date);
}
export function dashboardNumber(value: number | null): string {
  return value === null
    ? "—"
    : new Intl.NumberFormat("en", { maximumFractionDigits: 0 }).format(value);
}
export function dashboardCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}
export function dashboardCtr(clicks: number, impressions: number): string {
  return impressions ? `${((clicks / impressions) * 100).toFixed(2)}%` : "—";
}
export function dashboardProductHref(id: string): string {
  return `/dashboard/products/${encodeURIComponent(id)}`;
}
