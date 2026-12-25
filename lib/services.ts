import { categories, founder } from "@/lib/config";
import type { PublicDataService, ServiceResult } from "@/lib/types";

function unavailable(message: string): ServiceResult<never> {
  return { ok: false, code: "unavailable", message };
}

/** Frontend-only boundary. Replace this adapter in Prompt 07; no fake records or successes. */
export const publicService: PublicDataService = {
  async listProducts(query = {}) {
    return { products: [], total: 0, page: query.page ?? 1, pageSize: 20, hasMore: false };
  },
  async getProduct() { return null; },
  async listComments() { return []; },
  async listFounders() { return [founder]; },
  async getFounder(username) { return username === founder.username ? founder : null; },
  async getAnalytics() { return { visitors: 0, pageViews: 0, visitsSent: 0 }; },
  async getCategoryCounts() { return Object.fromEntries(categories.map((category) => [category.slug, 0])); },
  async getCampaigns() { return []; },
  async getLaunchCycle() { return { boundary: null }; },
  async subscribeNewsletter(email, consent) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, code: "validation", message: "Enter a valid email address." };
    if (!consent) return { ok: false, code: "validation", message: "Please confirm that you'd like to receive the weekly email." };
    return unavailable("Newsletter delivery isn't connected yet. Your email has not been sent or saved. You can contact Tejas to request the newsletter.");
  },
  async submitProduct(url) {
    return unavailable(`Publishing isn't connected yet. Your website (${url}) has not been submitted. You can email Tejas to arrange your launch.`);
  },
  async vote() { return unavailable("Voting is not connected yet. No vote has been recorded."); },
  async bookmark() { return unavailable("Bookmarks are not connected yet. Nothing has been saved."); },
  async comment() { return unavailable("Comments are not connected yet. Your message has not been posted."); },
  async likeComment() { return unavailable("Comment likes are not connected yet. Nothing has been recorded."); },
  async reportComment() { return unavailable("Reporting is not connected yet. Please email Tejas with your concern."); },
};
