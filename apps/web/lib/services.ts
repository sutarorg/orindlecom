import { categories, founder } from "@/lib/config";
import { getNextLaunchBoundary } from "@/lib/weeks";
import type { Comment, PublicDataService, ServiceResult } from "@/lib/types";
import { api, legacy } from "@/lib/api-client";
const available=!!(process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY));
const unavailable=(message:string):ServiceResult<never>=>({ok:false,code:"unavailable",message});
export const publicService:PublicDataService={
  async listProducts(query={}) { if(!available)return {products:[],total:0,page:query.page??1,pageSize:20,hasMore:false};const params=new URLSearchParams();for(const [key,value] of Object.entries(query))if(value!==undefined)params.set(key,String(value));const r=await api<Awaited<ReturnType<PublicDataService["listProducts"]>>>(`/products?${params}`);return r.ok?r.data:{products:[],total:0,page:query.page??1,pageSize:20,hasMore:false}; },
  async getProduct(slug) { if(!available)return null;const r=await api<Awaited<ReturnType<PublicDataService["getProduct"]>>>(`/products/slug/${encodeURIComponent(slug)}`);return r.ok?r.data:null; },
  async listComments(id) { if(!available)return [];const r=await api<Comment[]>(`/products/${id}/comments`);return r.ok?r.data:[]; },
  async listFounders() { if(!available)return [founder];const r=await api<Awaited<ReturnType<PublicDataService["listFounders"]>>>("/founders");return r.ok?r.data:[founder]; },
  async getFounder(username) { if(!available)return username===founder.username?founder:null;const r=await api<Awaited<ReturnType<PublicDataService["getFounder"]>>>(`/founders/${encodeURIComponent(username)}`);return r.ok?r.data:username===founder.username?founder:null; },
  async getAnalytics() { if(!available)return {visitors:0,pageViews:0,visitsSent:0};const r=await api<Awaited<ReturnType<PublicDataService["getAnalytics"]>>>("/analytics");return r.ok?r.data:{visitors:0,pageViews:0,visitsSent:0}; },
  async getCategoryCounts() { if(!available)return Object.fromEntries(categories.map(c=>[c.slug,0]));const r=await api<Record<string,number>>("/categories");return r.ok?r.data:Object.fromEntries(categories.map(c=>[c.slug,0])); },
  async getCampaigns(type) { if(!available)return [];const r=await api<{campaigns:Awaited<ReturnType<PublicDataService["getCampaigns"]>>}>(`/ads/rotation?type=${type}`);return r.ok?r.data.campaigns:[]; },
  async getLaunchCycle() { if(!available)return {boundary:getNextLaunchBoundary()};const r=await api<{boundary:string|null}>("/launch-cycle");return r.ok?r.data:{boundary:getNextLaunchBoundary()}; },
  async subscribeNewsletter(email,consent) { if(!available)return unavailable("Newsletter delivery isn't connected yet. Your email has not been sent or saved. You can contact Tejas to request the newsletter.");return legacy(await api<undefined>("/newsletter",{body:{email,consent}})); },
  async submitProduct(url) { if(!available)return unavailable(`Publishing isn't connected yet. Your website (${url}) has not been submitted. You can email Tejas to arrange your launch.`);const r=await api<{id:string;status:string;url:string}>("/ai",{body:{url}});if(!r.ok)return legacy(r);return {ok:true,data:{url:r.data.url,jobId:r.data.id}}; },
  async vote(id) { if(!available)return unavailable("Voting is not connected yet. No vote has been recorded.");return legacy(await api<{upvotes:number;hasVoted:boolean}>(`/products/${id}/vote`,{body:{}})); },
  async bookmark(id) { if(!available)return unavailable("Bookmarks are not connected yet. Nothing has been saved.");return legacy(await api<{bookmarked:boolean}>(`/products/${id}/bookmark`,{body:{}})); },
  async comment(id,body,parentId) { if(!available)return unavailable("Comments are not connected yet. Your message has not been posted.");return legacy(await api<Comment>(`/products/${id}/comments`,{body:{content:body,parentId}})); },
  async likeComment(id) { if(!available)return unavailable("Comment likes are not connected yet. Nothing has been recorded.");return legacy(await api<{likes:number}>(`/comments/${id}/likes`,{body:{}})); },
  async reportComment(id,reason) { if(!available)return unavailable("Reporting is not connected yet. Please email Tejas with your concern.");return legacy(await api<undefined>(`/comments/${id}/reports`,{body:{reason}})); },
};
