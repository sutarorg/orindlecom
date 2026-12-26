import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request:NextRequest) {
  let response=NextResponse.next({request});
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(url && key) {
    const client=createServerClient(url,key,{cookies:{getAll:()=>request.cookies.getAll(),setAll:(values)=>{values.forEach(({name,value})=>request.cookies.set(name,value)); response=NextResponse.next({request}); values.forEach(({name,value,options})=>response.cookies.set(name,value,options));}}});
    await client.auth.getClaims();
  }
  const pathname=request.nextUrl.pathname;
  if(pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) response.headers.set("X-Robots-Tag","noindex, nofollow");
  if(pathname.startsWith("/api/")) response.headers.set("Cache-Control","no-store");
  return response;
}
export const config={matcher:["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)"]};
