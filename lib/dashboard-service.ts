import type {
  DashboardAnalytics,
  DashboardBooking,
  DashboardCampaign,
  DashboardMetricKey,
  DashboardNotification,
  DashboardPreferences,
  DashboardProduct,
  DashboardProductForm,
  DashboardProfile,
  DashboardSaved,
  DashboardSession,
} from "@/lib/dashboard";
import {
  emptyDashboardPreferences,
  emptyDashboardProfile,
} from "@/lib/dashboard";

export type DashboardResult<T = undefined> =
  | { ok: true; data: T }
  | {
      ok: false;
      code: "unavailable" | "unauthorized" | "validation" | "not-found";
      message: string;
      errors?: Record<string, string>;
    };
export type DashboardOverview = {
  metrics: Record<DashboardMetricKey, number> | null;
  activity: {
    id: string;
    title: string;
    description: string;
    date: string;
    href?: string;
  }[];
};

export interface DashboardService {
  readonly available: boolean;
  getSession(): Promise<DashboardSession | null>;
  getOverview(): Promise<DashboardOverview>;
  getProducts(): Promise<DashboardProduct[]>;
  getProduct(id: string): Promise<DashboardProductForm | null>;
  getProfile(): Promise<DashboardProfile | null>;
  getSaved(): Promise<DashboardSaved[]>;
  getBookings(): Promise<DashboardBooking[]>;
  getCampaigns(): Promise<DashboardCampaign[]>;
  getAnalytics(
    scope: "products" | "campaigns",
    range: string,
  ): Promise<DashboardAnalytics>;
  getNotifications(): Promise<DashboardNotification[]>;
  getPreferences(): Promise<DashboardPreferences | null>;
  saveProduct(
    id: string | null,
    data: DashboardProductForm,
  ): Promise<DashboardResult>;
  publishUpdate(
    id: string,
    title: string,
    body: string,
  ): Promise<DashboardResult>;
  archiveProduct(id: string): Promise<DashboardResult>;
  saveProfile(data: DashboardProfile): Promise<DashboardResult>;
  removeBookmark(id: string): Promise<DashboardResult>;
  savePreferences(data: DashboardPreferences): Promise<DashboardResult>;
  requestAccountDeletion(): Promise<DashboardResult>;
  signOut(): Promise<DashboardResult>;
  markNotificationsRead(): Promise<DashboardResult>;
  updateCampaign(
    id: string,
    data: { name: string; pitch: string; url: string },
  ): Promise<DashboardResult>;
  manageSubscription(id: string, cancel: boolean): Promise<DashboardResult>;
  paymentHistory(id: string): Promise<DashboardResult<{ url: string }>>;
}

const messages = {
  product:
    "Publishing and product edits aren’t connected yet. Nothing was published or saved.",
  update: "Product updates aren’t connected yet. No update was published.",
  archive: "Archiving isn’t connected yet. The product was not changed.",
  profile:
    "Profile updates aren’t connected yet. Nothing was saved or uploaded.",
  bookmark: "Bookmarks aren’t connected yet. Nothing was changed.",
  preferences: "Preferences aren’t connected yet. Nothing was saved.",
  deletion:
    "Account deletion isn’t connected yet. No request was sent and your account was not changed.",
  signout: "Sign-out isn’t connected yet. No session was changed.",
  notifications:
    "Notifications aren’t connected yet. Nothing was marked as read.",
  campaign: "Creative editing isn’t connected yet. Nothing was changed.",
  subscription:
    "Subscription management isn’t connected yet. Nothing was cancelled or changed.",
  payments:
    "Payment history isn’t connected yet. No billing information is available.",
} as const;
function unavailable(message: string): DashboardResult<never> {
  return { ok: false, code: "unavailable", message };
}

/** Frontend boundary only. Prompt 07 must verify the session and enforce owner-scoped reads/writes server-side. */
export const dashboardService: DashboardService = {
  available: false,
  async getSession() {
    return null;
  },
  async getOverview() {
    return { metrics: null, activity: [] };
  },
  async getProducts() {
    return [];
  },
  async getProduct() {
    return null;
  },
  async getProfile() {
    return null;
  },
  async getSaved() {
    return [];
  },
  async getBookings() {
    return [];
  },
  async getCampaigns() {
    return [];
  },
  async getAnalytics() {
    return { points: [], campaignPoints: [], topProducts: [] };
  },
  async getNotifications() {
    return [];
  },
  async getPreferences() {
    return null;
  },
  async saveProduct() {
    return unavailable(messages.product);
  },
  async publishUpdate() {
    return unavailable(messages.update);
  },
  async archiveProduct() {
    return unavailable(messages.archive);
  },
  async saveProfile() {
    return unavailable(messages.profile);
  },
  async removeBookmark() {
    return unavailable(messages.bookmark);
  },
  async savePreferences() {
    return unavailable(messages.preferences);
  },
  async requestAccountDeletion() {
    return unavailable(messages.deletion);
  },
  async signOut() {
    return unavailable(messages.signout);
  },
  async markNotificationsRead() {
    return unavailable(messages.notifications);
  },
  async updateCampaign() {
    return unavailable(messages.campaign);
  },
  async manageSubscription() {
    return unavailable(messages.subscription);
  },
  async paymentHistory() {
    return unavailable(messages.payments);
  },
};

export function dashboardProfileValue(
  profile: DashboardProfile | null,
): DashboardProfile {
  return profile ?? emptyDashboardProfile;
}
export function dashboardPreferenceValue(
  preferences: DashboardPreferences | null,
): DashboardPreferences {
  return preferences ?? emptyDashboardPreferences;
}
export function dashboardMutationMessage(
  result: Extract<DashboardResult<unknown>, { ok: false }>,
): string {
  return result.message;
}

/** Apply only when a real service is connected; rollback on failure or a thrown error. */
export async function dashboardOptimistic<T, R extends { ok: boolean }>(
  previous: T,
  next: T,
  apply: (value: T) => void,
  request: () => Promise<R>,
): Promise<R> {
  apply(next);
  try {
    const result = await request();
    if (!result.ok) apply(previous);
    return result;
  } catch (error) {
    apply(previous);
    throw error;
  }
}

export { messages as dashboardUnavailableMessages };
