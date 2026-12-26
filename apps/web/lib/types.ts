export type ProductStatus = "published" | "removed" | "archived";
export type PlacementType = "sidebar" | "spotlight";
export type CampaignStatus = "active" | "paused" | "ended";
export type PricingType = "free" | "freemium" | "paid" | "open-source";
export type SortOrder = "popular" | "newest" | "trending";

export interface Category {
  slug: string;
  name: string;
  description: string;
  icon: string;
}

export interface Founder {
  username: string;
  name: string;
  bio: string;
  avatarUrl?: string;
  coverUrl?: string;
  location?: string;
  verifiedMaker: boolean;
  socialLinks: { label: string; url: string }[];
  products: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  website: string;
  logoUrl?: string;
  status: ProductStatus;
  indexEligible: boolean;
  metaTitle?: string;
  metaDescription?: string;
  startingPrice?: number | null;
  pricingCurrency?: string | null;
  publishedAt: string;
  launchWeek: string;
  categories: string[];
  tags: string[];
  pricing: PricingType;
  pricingDetails?: string;
  platforms: string[];
  features: string[];
  screenshots: { url: string; alt: string; source: "founder" | "verified-capture" }[];
  socialLinks: { label: string; url: string }[];
  founder: Founder;
  upvotes: number;
  hasVoted: boolean;
  bookmarked: boolean;
  changelog: { id: string; title: string; body: string; date: string }[];
}

export interface Comment {
  id: string;
  author: { name: string; username: string; avatarUrl?: string };
  body: string;
  createdAt: string;
  likes: number;
  maker: boolean;
  replies: Comment[];
}

export interface Campaign {
  id: string;
  type: PlacementType;
  status: CampaignStatus;
  name: string;
  pitch: string;
  headline?: string;
  description?: string;
  url: string;
  logoUrl?: string;
  startsAt: string;
  endsAt: string;
}

export interface AdvertisingConfig {
  maxCampaigns: 20;
  sidebarAllocation: number | null;
  spotlightAllocation: number | null;
  rotationMilliseconds: 5000;
}

export interface DisplaySlot {
  id: string;
  type: PlacementType;
  side?: "left" | "right";
  index: number;
}

export interface ScheduledDisplay {
  slotId: string;
  campaignId: string;
  scheduledAt: string;
}

export interface ViewableImpression {
  displayId: string;
  campaignId: string;
  slotId: string;
  visibleAt: string;
  visibleForMs: number;
}

export interface LaunchWeek {
  id: string;
  number: number;
  year: number;
  start: string;
  end: string;
  label: string;
}

export interface Analytics {
  visitors: number;
  pageViews: number;
  visitsSent: number;
}

export interface ProductQuery {
  search?: string;
  category?: string;
  sort?: SortOrder;
  week?: string;
  pricing?: PricingType;
  page?: number;
}

export interface ProductPage {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export type ServiceResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; code: "unavailable" | "validation" | "unauthorized" | "not-found"; message: string; errors?: Record<string,string> };

export interface PublicDataService {
  listProducts(query?: ProductQuery): Promise<ProductPage>;
  getProduct(slug: string): Promise<Product | null>;
  listComments(productId: string): Promise<Comment[]>;
  listFounders(): Promise<Founder[]>;
  getFounder(username: string): Promise<Founder | null>;
  getAnalytics(): Promise<Analytics>;
  getCategoryCounts(): Promise<Record<string, number>>;
  getCampaigns(type: PlacementType): Promise<Campaign[]>;
  getLaunchCycle(): Promise<{ boundary: string | null }>;
  subscribeNewsletter(email: string, consent: boolean): Promise<ServiceResult>;
  submitProduct(url: string): Promise<ServiceResult<{ url: string; jobId?: string }>>;
  vote(productId: string): Promise<ServiceResult<{ upvotes: number; hasVoted: boolean }>>;
  bookmark(productId: string): Promise<ServiceResult<{ bookmarked: boolean }>>;
  comment(productId: string, body: string, parentId?: string): Promise<ServiceResult<Comment>>;
  likeComment(commentId: string): Promise<ServiceResult<{ likes: number }>>;
  reportComment(commentId: string, reason: string): Promise<ServiceResult>;
}
