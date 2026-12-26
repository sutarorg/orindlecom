import { z } from "zod";
import ipaddr from "ipaddr.js";

export const placementSchema = z.enum(["sidebar", "spotlight"]);
export const productStatusSchema = z.enum(["published", "removed", "archived"]);
export const pricingSchema = z.enum(["free", "freemium", "paid", "open-source"]);
export const emailSchema = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
export const idSchema = z.string().uuid();
export const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).min(2).max(100);
export const usernameSchema = z.string().regex(/^[a-zA-Z0-9_]{3,30}$/);
export const safeHttpSchema = z.string().trim().max(2048).refine((value) => !!safeWebUrl(value), "Enter a public HTTP or HTTPS URL.").transform((value) => safeWebUrl(value)!);
const optionalSocialSchema = z.union([safeHttpSchema,z.literal("")]).optional().default("");
export const categorySlugs = ["ai-productivity","ai-writing","ai-coding","ai-agents","ai-image","ai-video","ai-voice","ai-chatbots","ai-marketing","ai-sales","ai-design","ai-data","developer-tools","no-code","content-creation","productivity","design","communication","e-commerce","education","finance","health-fitness","social-media","open-source","security","devops","lifestyle","travel","music","other"] as const;
export const categorySchema = z.enum(categorySlugs);

export const productSchema = z.object({
  name: z.string().trim().min(2).max(100), tagline: z.string().trim().min(10).max(160),
  website: safeHttpSchema, description: z.string().trim().max(15000).default(""),
  category: categorySchema, tags: z.array(z.string().trim().min(1).max(35)).max(15).default([]),
  pricing: pricingSchema.default("free"), pricingDetails: z.string().max(200).optional().default(""),
  startingPrice: z.number().nonnegative().max(1000000).nullable().optional(), pricingCurrency: z.string().length(3).optional().nullable(),
  pricingUrl: safeHttpSchema.optional().nullable(), platforms: z.array(z.string().max(60)).max(15).default([]),
  features: z.array(z.string().max(300)).max(30).default([]), logoUrl: z.string().max(2048).optional().default(""),
  screenshots: z.array(z.string().max(2048)).max(8).default([]), x: optionalSocialSchema,
  linkedin: optionalSocialSchema, github: optionalSocialSchema,
  seoTitle: z.string().max(70).optional().default(""), seoDescription: z.string().max(160).optional().default(""),
  changelogTitle: z.string().max(120).optional().default(""), changelogBody: z.string().max(5000).optional().default(""),
  mediaIds: z.array(idSchema).max(9).optional(),
});
export const profileSchema = z.object({ name: z.string().trim().min(2).max(80), username: usernameSchema, bio: z.string().max(500).default(""), location: z.string().max(100).default(""), website: z.union([safeHttpSchema,z.literal("")]).optional().default(""), avatarUrl: z.string().max(2048).optional().default(""), coverUrl: z.string().max(2048).optional().default(""), x: optionalSocialSchema, linkedin: optionalSocialSchema, github: optionalSocialSchema, publicProfile: z.boolean().optional().default(true) });
export const contactSchema = z.object({ name: z.string().trim().min(2).max(100), email: emailSchema, subject: z.string().trim().min(2).max(140), message: z.string().trim().min(10).max(5000), website: z.string().max(200).optional().default("") });
export const newsletterSchema = z.object({ email: emailSchema, consent: z.literal(true) });
export const commentSchema = z.object({ content: z.string().trim().min(1).max(5000), parentId: idSchema.optional().nullable() });
export const updateSchema = z.object({ title: z.string().trim().min(2).max(120), body: z.string().trim().min(10).max(10000) });
export const campaignSchema = z.object({ placement: placementSchema, brand: z.string().trim().min(2).max(60), headline: z.string().trim().min(3).max(70), description: z.string().trim().min(10).max(160), website: safeHttpSchema, email: emailSchema, logoUrl: z.string().max(2048).optional().default("") });
export const impressionSchema = z.object({ campaignId: idSchema, slotId: z.string().regex(/^(LEFT_[1-4]|RIGHT_[1-4]|SPOTLIGHT_[1-3])$/), session: z.string().min(8).max(100), sequence: z.number().int().nonnegative().max(10000000), duration: z.number().int().min(1000).max(600000), visibility: z.number().min(.5).max(1), token: z.string().min(8).max(150) });
export const scheduledSchema = impressionSchema.omit({ duration:true,visibility:true,token:true });

export function safeWebUrl(value: string): string | null {
  if (!value || value.length > 2048 || /\s/.test(value)) return null;
  try {
    const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const parsed = new URL(candidate);
    if (!['http:','https:'].includes(parsed.protocol) || parsed.username || parsed.password || !parsed.hostname || (parsed.port && !['80','443'].includes(parsed.port))) return null;
    const host = parsed.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '').toLowerCase();
    if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal') || host === 'metadata.google.internal' || host === 'instance-data' || (!host.includes('.') && !host.includes(':'))) return null;
    if (ipaddr.isValid(host) && !isPublicAddress(host)) return null;
    if (/^0x[0-9a-f]+$/i.test(host) || /^\d+$/.test(host)) return null;
    return parsed.toString();
  } catch { return null; }
}
export function normalizedDomain(value: string): string | null { try { const url = new URL(safeWebUrl(value) ?? ''); return url.hostname.toLowerCase().replace(/^www\./,'').replace(/\.$/,''); } catch { return null; } }
export function isPublicAddress(value: string): boolean {
  try { let address = ipaddr.parse(value); if (address.kind() === 'ipv6' && (address as ipaddr.IPv6).isIPv4MappedAddress()) address = (address as ipaddr.IPv6).toIPv4Address(); return address.range() === 'unicast'; } catch { return false; }
}
export function sameDomain(a: string,b: string): boolean { const x=normalizedDomain(a),y=normalizedDomain(b); return !!x && x===y; }
export function slugify(value: string): string { return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90) || 'product'; }
export function indexability(input: { description?: string | null; tagline?: string | null; website?: string | null; duplicate?: boolean; inaccessible?: boolean; status?: string }): { indexable: boolean; reason: string } {
  if(input.status && input.status !== 'published') return {indexable:false,reason:'not_published'};
  if(input.duplicate) return {indexable:false,reason:'duplicate_domain'};
  if(input.inaccessible) return {indexable:false,reason:'inaccessible'};
  if(!input.website || !safeWebUrl(input.website)) return {indexable:false,reason:'invalid_website'};
  if((input.description?.trim().length ?? 0) < 120 || (input.tagline?.trim().length ?? 0) < 10) return {indexable:false,reason:'insufficient_original_information'};
  return {indexable:true,reason:'published_with_substantive_information'};
}
export const slotDefinitions = [ ...Array.from({length:4},(_,i)=>({id:`LEFT_${i+1}`,type:'sidebar' as const,side:'left',index:i})), ...Array.from({length:4},(_,i)=>({id:`RIGHT_${i+1}`,type:'sidebar' as const,side:'right',index:i+4})), ...Array.from({length:3},(_,i)=>({id:`SPOTLIGHT_${i+1}`,type:'spotlight' as const,side:null,index:i})) ];
export const prices = { sidebar: 9900, spotlight: 29900 } as const;
export function entitlementActive(input:{confirmed:boolean;status:string;paidThrough?:string|null;graceUntil?:string|null;cancelAtPeriodEnd?:boolean;now?:number}):boolean { const now=input.now??Date.now(); const paid=input.paidThrough?new Date(input.paidThrough).getTime():0; const grace=input.graceUntil?new Date(input.graceUntil).getTime():0; if(!input.confirmed)return false; if(input.status==="active"||input.status==="renewing")return !paid || paid>now; if(input.status==="cancelled")return input.cancelAtPeriodEnd===true && paid>now; if(input.status==="past_due")return grace>now || paid>now; return false; }
export function entitlementEnd(status:string,paidThrough?:string|null,graceUntil?:string|null):string|null { if(status==="past_due" && graceUntil) { if(!paidThrough || new Date(graceUntil).getTime()>new Date(paidThrough).getTime()) return graceUntil; } return paidThrough||null; }
export type Placement = z.infer<typeof placementSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type ImpressionInput = z.infer<typeof impressionSchema>;
export { renderTransactionalEmail, type EmailContent } from "./email";
export type ApiEnvelope<T = undefined> = {ok:true;data:T} | {ok:false;code:string;message:string;errors?:Record<string,string>};
export function fairSchedule<T extends {id:string;type:Placement}>(campaigns:T[],type:Placement,tick:number,count:number): (T|null)[] { const pool=[...new Map(campaigns.filter(c=>c.type===type).map(c=>[c.id,c])).values()].sort((a,b)=>a.id.localeCompare(b.id)); return Array.from({length:count},(_,i)=>i<pool.length?pool[(((tick%pool.length)+pool.length)%pool.length+i)%pool.length]:null); }
