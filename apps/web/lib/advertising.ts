import type { PlacementType } from "@/lib/types";
import { advertisingPriceLabel, ORINDLE_PRICING } from "@/lib/pricing";

export const advertisingFormats = {
  sidebar: {
    name: "Sidebar",
    price: ORINDLE_PRICING.sidebar,
    priceLabel: advertisingPriceLabel("sidebar"),
    path: "/advertise/sidebar",
    bookingPath: "/book/sidebar",
    description: "A compact introduction beside the directory.",
    eyebrow: "A LITTLE SPACE. A BIG HELLO.",
    benefits: ["4 cards on the left and 4 on the right on desktop", "Sticky rails on desktop; a sponsored ticker on mobile", "Separate Sidebar pool with 5-second equal-opportunity rotation", "Clearly labelled sponsored links; never a paid ranking"],
  },
  spotlight: {
    name: "Spotlight",
    price: ORINDLE_PRICING.spotlight,
    priceLabel: advertisingPriceLabel("spotlight"),
    path: "/advertise/spotlight",
    bookingPath: "/book/spotlight",
    description: "A little more room to tell your story.",
    eyebrow: "PUT YOUR PRODUCT IN THE SPOTLIGHT.",
    benefits: ["Exactly 3 horizontal banners on the homepage", "Immediately after the top three homepage launches", "Separate Spotlight pool with 5-second equal-opportunity rotation", "Never shown on category, product or other public pages"],
  },
} as const satisfies Record<PlacementType, { name: string; price: number; priceLabel: string; path: string; bookingPath: string; description: string; eyebrow: string; benefits: string[] }>;

export const advertisingFaq = [
  { question: "Is this a one-time payment?", answer: `No. Sidebar is ${advertisingPriceLabel("sidebar")} and Spotlight is ${advertisingPriceLabel("spotlight")} per campaign. Each is a monthly recurring subscription, not a one-time purchase. The subscription renews each month until you cancel.` },
  { question: "How do I cancel?", answer: "You can cancel future renewals through your dashboard once account and billing management are connected. Cancel before the next renewal to stop future charges. No refund or prorated credit is promised here; any applicable refund terms will be shown before checkout." },
  { question: "How does rotation work?", answer: "Sidebar and Spotlight have separate pools. Eligible campaigns rotate every 5 seconds with equal opportunity, without duplicate campaigns in the same viewport. There are 8 physical Sidebar positions and 3 Spotlight positions, not 20 simultaneous positions." },
  { question: "What does the 20-campaign cap mean?", answer: "ORINDLE can have at most 20 active or bookable campaigns in total across both formats. The allocation between Sidebar and Spotlight is controlled by the admin and is not fixed in this frontend. The 11 physical display positions are separate from this campaign cap." },
  { question: "Are traffic, rankings or social posts guaranteed?", answer: "No. We do not guarantee traffic, clicks, leads, conversions, SEO or search rankings, Google traffic, or social posts. Sponsorship never affects launch rankings. There are no guaranteed backlinks or performance claims." },
  { question: "Can I book right now?", answer: "You can explore the formats and prepare a campaign preview. Live availability and Dodo checkout are not connected in this frontend. Nothing is reserved or activated, and no payment is collected here. An option is only available when the backend confirms it." },
];

export interface BookingDetails {
  brand: string;
  headline: string;
  description: string;
  website: string;
  email: string;
  logoUrl: string;
}

export const emptyBookingDetails: BookingDetails = { brand: "", headline: "", description: "", website: "", email: "", logoUrl: "" };

export type BookingErrors = Partial<Record<keyof BookingDetails, string>>;

export function normalizeWebsite(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^[a-z][a-z\d+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname.includes('.') || /\s/.test(trimmed) || url.username || url.password) return null;
    return url.href;
  } catch { return null; }
}

export function validateBookingDetails(details: BookingDetails): BookingErrors {
  const errors: BookingErrors = {};
  if (details.brand.trim().length < 2) errors.brand = "Enter a brand or product name (at least 2 characters).";
  else if (details.brand.trim().length > 60) errors.brand = "Keep your brand name to 60 characters or fewer.";
  if (details.headline.trim().length < 3) errors.headline = "Enter a headline (at least 3 characters).";
  else if (details.headline.trim().length > 70) errors.headline = "Keep your headline to 70 characters or fewer.";
  if (details.description.trim().length < 10) errors.description = "Enter a description (at least 10 characters).";
  else if (details.description.trim().length > 160) errors.description = "Keep your description to 160 characters or fewer.";
  if (!normalizeWebsite(details.website)) errors.website = "Enter a valid website URL, such as https://example.com.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) errors.email = "Enter a valid contact email address.";
  if (details.logoUrl.trim() && !/^data:image\/(png|jpeg|webp);base64,/i.test(details.logoUrl) && !/^https:\/\//i.test(details.logoUrl)) errors.logoUrl = "Use an HTTPS image URL or upload a PNG, JPG or WebP file.";
  else if (details.logoUrl.trim() && /^https:\/\//i.test(details.logoUrl) && !normalizeWebsite(details.logoUrl)) errors.logoUrl = "Enter a valid image URL, such as https://example.com/logo.png.";
  return errors;
}

export type CheckoutVerification =
  | { status: "unavailable" }
  | { status: "not-found" }
  | { status: "verified"; verification: "server-verified"; order: { id: string; orderStatus: string; subscriptionStatus: string; campaignName: string; campaignType: PlacementType; amount: number; currency: "USD"; billingPeriod: "month"; renewal: string; dashboardUrl: string } };

export const bookingService = {
  async getCheckoutStatus(reservation?:string): Promise<CheckoutVerification> { if(!reservation || !process.env.NEXT_PUBLIC_SUPABASE_URL) return {status:"unavailable"}; const {api}=await import("@/lib/api-client"); const result=await api<CheckoutVerification>(`/billing/status?reservation=${encodeURIComponent(reservation)}`); return result.ok?result.data:{status:"unavailable"}; },
  async continueToCheckout(details?:BookingDetails,type?:PlacementType,key?:string): Promise<{ok:true;data:{url:string;reservationId:string}}|{ok:false;message:string}> { if(!details || !type || !process.env.NEXT_PUBLIC_SUPABASE_URL) return {ok:false,message:"Dodo checkout isn't connected yet. No payment was collected, no spot was reserved and no campaign was activated."}; const {api}=await import("@/lib/api-client"); const result=await api<{url:string;reservationId:string}>("/billing/checkout",{body:{campaign:{...details,placement:type},key:key??crypto.randomUUID()}}); if(!result.ok)return {ok:false,message:result.message};return result; },
};
