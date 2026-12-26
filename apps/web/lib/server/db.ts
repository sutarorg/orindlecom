import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { idSchema as sharedIdSchema, type ApiEnvelope } from "@orindle/shared";
export const idSchema=sharedIdSchema;

export type Row = Record<string, unknown>;
export const configured = () => !!(process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY));
export const databaseConfigured = () => !!(configured() && process.env.SUPABASE_SERVICE_ROLE_KEY);
export function database() {
  if (!databaseConfigured()) throw new AppError(503,"unavailable","Database access is not configured. No change was made.");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
}
export async function cookieClient() {
  if (!configured()) return null;
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)!, {cookies:{getAll:()=>store.getAll(),setAll:(values)=>{try {for(const value of values) store.set(value.name,value.value,value.options);} catch { /* Server Components cannot mutate cookies; proxy refresh handles that. */ }}}});
}
export async function currentUser() { const client=await cookieClient(); if (!client) return null; const {data,error}=await client.auth.getUser(); return error ? null : data.user; }
export async function requireUser() { const user=await currentUser(); if(!user) throw new AppError(401,"unauthorized","Sign in to continue."); const db=database(); const {data}=await db.from("user_suspensions").select("id").eq("user_id",user.id).or("expires_at.is.null,expires_at.gt."+new Date().toISOString()).limit(1); if(data?.length) throw new AppError(403,"forbidden","This account is suspended."); return user; }
export async function requireAdmin() { const user=await requireUser(); const db=database(); const {data}=await db.from("user_roles").select("role").eq("user_id",user.id).in("role",["admin","super_admin"]).limit(1); if(!data?.length) throw new AppError(403,"forbidden","Administrator access is required."); return user; }
export const str=(v:unknown,fallback="")=>typeof v === "string" ? v : fallback;
export const num=(v:unknown,fallback=0)=>typeof v === "number" ? v : typeof v === "string" && v.trim() && Number.isFinite(Number(v)) ? Number(v) : fallback;
export const bool=(v:unknown)=>v===true;
export const record=(v:unknown):Row=>v && typeof v === "object" && !Array.isArray(v) ? v as Row : {};
export const rows=(v:unknown):Row[]=>Array.isArray(v) ? v.map(record) : [];
export function fail(error:unknown): never { if(error instanceof AppError) throw error; if(error && typeof error === "object" && "message" in error) { const message=String(error.message); if(message.includes("duplicate key") || message.includes("unique constraint")) throw new AppError(409,"conflict","This record already exists. Please choose a different value."); } throw new AppError(503,"unavailable","The database could not complete this request. No change is confirmed."); }
export function checked<T>(response:{data:T;error:unknown}):T { if(response.error) fail(response.error); return response.data; }
export class AppError extends Error { constructor(public status:number,public code:string,message:string,public errors?:Record<string,string>){super(message);} }
export function json<T>(data:T,status=200,headers?:HeadersInit) { return NextResponse.json({ok:true,data} satisfies ApiEnvelope<T>,{status,headers:{"Cache-Control":"no-store",...headers}}); }
export function failure(error:unknown) { if(error instanceof AppError) return NextResponse.json({ok:false,code:error.code,message:error.message,...(error.errors?{errors:error.errors}:{})},{status:error.status,headers:{"Cache-Control":"no-store"}}); return NextResponse.json({ok:false,code:"internal","message":"The request could not be completed. No change is confirmed."},{status:500,headers:{"Cache-Control":"no-store"}}); }
export function safeOrigin(request:Request) { const origin=request.headers.get("origin"); if(!origin) return true; const allowed=new Set([new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://orindle.com").origin,new URL(request.url).origin]); const host=request.headers.get("x-forwarded-host") || request.headers.get("host"); if(host) { try { if(new URL(origin).host===host) allowed.add(origin); } catch { return false; } } return allowed.has(origin); }
export async function body(request:Request,max=65536,checkOrigin=true):Promise<unknown> { if(checkOrigin && !safeOrigin(request)) throw new AppError(403,"forbidden","This origin is not allowed."); const length=Number(request.headers.get("content-length") || 0); if(length>max) throw new AppError(413,"payload_too_large","The request is too large."); const text=await request.text(); if(Buffer.byteLength(text)>max) throw new AppError(413,"payload_too_large","The request is too large."); try{return JSON.parse(text);}catch{throw new AppError(400,"validation","Send a valid JSON object.");} }
export async function rate(key:string,limit:number,seconds:number) { if(!databaseConfigured()) throw new AppError(503,"unavailable","Rate limiting is not configured. No change was made."); const {data,error}=await database().rpc("consume_rate_limit",{p_key:key,p_limit:limit,p_seconds:seconds}); if(error) fail(error); if(!data) throw new AppError(429,"rate_limited","Too many requests. Please try again later."); }
export const ip=(request:Request)=>request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
export function validate<T>(schema:{safeParse:(value:unknown)=>{success:true;data:T}|{success:false;error:{issues:{path:PropertyKey[];message:string}[]}}},value:unknown):T { const result=schema.safeParse(value); if(result.success) return result.data; const errors:Record<string,string>={}; for(const issue of result.error.issues) errors[String(issue.path[0] || "form")]=issue.message; throw new AppError(422,"validation","Please check your details.",errors); }
export async function owner(table:string,id:string,user:string,column="owner_id") { if(!/^[a-z_]+$/.test(table)) throw new AppError(400,"validation","Invalid resource."); const result=await database().from(table).select("*").eq("id",id).eq(column,user).maybeSingle(); if(result.error) fail(result.error); if(!result.data) throw new AppError(404,"not-found","This record was not found or is not yours."); return record(result.data); }
export async function audit(user:string,action:string,resource:string,id?:string,reason?:string,metadata:Row={}) { const result=await database().from("admin_audit_logs").insert({actor_id:user,action,resource,resource_id:id,reason,metadata}); if(result.error) fail(result.error); }
