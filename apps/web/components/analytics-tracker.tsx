"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
export function AnalyticsTracker(){const path=usePathname();const sent=useRef("");useEffect(()=>{if(!process.env.NEXT_PUBLIC_SUPABASE_URL || sent.current===path)return;sent.current=path;let session=sessionStorage.getItem("orindle-session");if(!session){session=crypto.randomUUID();sessionStorage.setItem("orindle-session",session);}void fetch("/api/analytics",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"page_view",path,session}),keepalive:true}).catch(()=>{});},[path]);return null;}
