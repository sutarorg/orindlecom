import type { ServiceResult } from "@/lib/types";
import { api, legacy } from "@/lib/api-client";
export type ContactInput={name:string;email:string;subject:string;message:string};
export type ContactResult=ServiceResult<{accepted:true}>;
export type UnsubscribeResult=ServiceResult<{unsubscribed:true}>;
const available=!!(process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY));
export const supportService={async contact(input:ContactInput):Promise<ContactResult>{if(!available)return {ok:false,code:"unavailable",message:"Contact delivery isn't connected yet. Your message has not been sent or saved. Email Tejas directly instead."};return legacy(await api<{accepted:true}>("/contact",{body:input}));},async unsubscribe(token:string):Promise<UnsubscribeResult>{if(!available)return {ok:false,code:"unavailable",message:"Unsubscribe isn't connected yet. No subscription change was made. Use the unsubscribe link in a real newsletter email or contact Tejas to request removal."};return legacy(await api<{unsubscribed:true}>("/newsletter/unsubscribe",{body:{token}}));}};
