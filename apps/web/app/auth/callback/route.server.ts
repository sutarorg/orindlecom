import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { cookieClient } from "@/lib/server/db";
import { safeAuthRedirect } from "@/lib/auth-paths";

export async function GET(request:NextRequest) {
  const url=request.nextUrl; const code=url.searchParams.get("code"); const token=url.searchParams.get("token_hash"); const type=url.searchParams.get("type"); const requested=url.searchParams.get("next"); const next=requested==="/reset-password"||requested==="/verify-email"?requested:safeAuthRedirect(requested); const client=await cookieClient();
  if(!client) return redirect("/login?error=configuration");
  let result;
  if(code) result=await client.auth.exchangeCodeForSession(code);
  else if(token && (type==="signup" || type==="recovery" || type==="email" || type==="email_change")) result=await client.auth.verifyOtp({token_hash:token,type});
  if(!result || result.error) return redirect(type==="recovery"?"/reset-password?error=invalid":"/verify-email?error=invalid");
  if(type==="recovery" && result.data.user) { const store=await cookies(); store.set("orindle_recovery",result.data.user.id,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:900}); }
  return redirect(next==="/dashboard" && type!=="recovery" ? "/verify-email?verified=1" : next);
}

function redirect(path:string) { return new NextResponse(null,{status:307,headers:{Location:path}}); }
