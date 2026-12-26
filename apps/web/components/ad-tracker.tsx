"use client";
import { useEffect, useRef, type ReactNode } from "react";
import type { Campaign, DisplaySlot } from "@/lib/types";

export function AdTracker({campaign,slot,sequence,children}:{campaign:Campaign|null;slot:DisplaySlot;sequence:number;children:ReactNode}) {
  const ref=useRef<HTMLDivElement>(null);
  const sent=useRef("");
  const allocation=useRef<{identity:string;sequence:number|null}>({identity:"",sequence:null});
  useEffect(()=>{
    if(!campaign || !process.env.NEXT_PUBLIC_SUPABASE_URL || !ref.current) return;
    const target=ref.current.firstElementChild??ref.current;
    const identity=`${campaign.id}:${slot.id}:${sequence}`;
    if(allocation.current.identity!==identity) allocation.current={identity,sequence:null};
    let session:string;
    try { session=sessionStorage.getItem("orindle-ad-session") || crypto.randomUUID(); sessionStorage.setItem("orindle-ad-session",session); } catch { session=crypto.randomUUID(); }
    const nextSequence=()=>{
      if(allocation.current.sequence!==null) return allocation.current.sequence;
      let next=0;
      try { next=Math.max(0,Number(sessionStorage.getItem("orindle-ad-sequence")||0)+1); sessionStorage.setItem("orindle-ad-sequence",String(next)); } catch { next=Date.now()%10000000; }
      allocation.current.sequence=next; return next;
    };
    const base=()=>({campaignId:campaign.id,slotId:slot.id,session,sequence:nextSequence()});
    let scheduled=false,start=0,ratio=0;
    let timer:ReturnType<typeof setTimeout>|undefined;
    const schedule=()=>{
      if(scheduled) return;
      scheduled=true;
      void fetch("/api/ads/scheduled",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(base()),keepalive:true}).catch(()=>{});
    };
    if(target.getClientRects().length) schedule();
    const observer=new IntersectionObserver(entries=>{
      const entry=entries[0];ratio=entry.intersectionRatio;
      if(!scheduled && entry.boundingClientRect.width>0 && entry.boundingClientRect.height>0) schedule();
      if(entry.isIntersecting && ratio>=0.5 && !start) {
        start=Date.now();
        timer=setTimeout(()=>{
          const payload=base(),key=`${campaign.id}:${slot.id}:${payload.sequence}`;
          if(sent.current===key) return;
          const duration=Date.now()-start;
          if(duration<1000 || ratio<0.5) return;
          sent.current=key;
          void fetch("/api/ads/impressions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,duration:Math.min(duration,600000),visibility:ratio,token:crypto.randomUUID()}),keepalive:true}).catch(()=>{});
        },1000);
      } else if(ratio<0.5) { start=0;if(timer)clearTimeout(timer); }
    },{threshold:[0,.5,1]});
    observer.observe(target);
    return()=>{observer.disconnect();if(timer)clearTimeout(timer);};
  },[campaign,slot.id,sequence]);
  return <div ref={ref} style={{display:"contents"}}>{children}</div>;
}
