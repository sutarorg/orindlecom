"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Clock3, Info, Megaphone, ShieldCheck, Sparkles } from "lucide-react";
import type { PlacementType } from "@/lib/types";
import { advertisingFaq, advertisingFormats } from "@/lib/advertising";

export function AvailabilityStatus({ compact = false, type }: { compact?: boolean; type?: PlacementType }) {
  const [availability,setAvailability]=useState<{configured:boolean;available:boolean;sidebar:number|null;spotlight:number|null}|null>(null);
  useEffect(()=>{if(!process.env.NEXT_PUBLIC_SUPABASE_URL)return;let active=true;void fetch(`/api/ads/availability${type?`?type=${type}`:""}`,{cache:"no-store"}).then(r=>r.json()).then(r=>{if(active && r.ok)setAvailability(r.data);}).catch(()=>{});return()=>{active=false;};},[type]);
  const count=type?availability?.[type]:null;const connected=!!availability?.configured;
  return <div className={`advertising-availability ${compact ? "availability-compact" : ""}`} aria-label={connected?"Live availability":"Live availability is not connected"} role="status">
    <div className="availability-copy"><div className="availability-symbol"><Clock3 size={19} aria-hidden="true" /></div><div><strong>{connected?(count===0?"This format is full.":"Live availability confirmed."):"Live availability is loading."}</strong><p>{connected?(count===0?"No campaigns can be booked in this pool right now.":"Availability is confirmed by the server before checkout."):"Availability is not connected yet. No spots are shown as available."}</p></div></div>
    {!connected && <div className="availability-skeleton" aria-hidden="true"><i /><i /><i /></div>}
  </div>;
}

export function PricingCard({ type }: { type: PlacementType }) {
  const format = advertisingFormats[type];
  const Icon = type === "sidebar" ? Megaphone : Sparkles;
  return <section className={`pricing-card advertising-price-card ${type === "spotlight" ? "spotlight-pricing" : ""}`} id={type === "spotlight" ? "spotlight" : "sidebar"}>
    <div className="advertising-card-heading"><div className="pricing-icon"><Icon size={25} strokeWidth={1.8} aria-hidden="true" /></div><span className="advertising-card-tag">{type === "sidebar" ? "01 / THE SIDES" : "02 / THE BOARD"}</span></div>
    <h2>{format.name}<span>.</span></h2><p>{format.description}</p><div className="price"><span><strong>${format.price}</strong> USD / month</span></div><p className="advertising-per-campaign">Per campaign · monthly recurring subscription</p>
    <ul>{format.benefits.map((benefit) => <li key={benefit}><Check size={16} aria-hidden="true" />{benefit}</li>)}</ul>
    <div className="advertising-card-actions"><Link className="button button-primary" href={format.bookingPath}>Book this spot<ArrowUpRight size={16} aria-hidden="true" /></Link><Link className="text-link" href={format.path}>Explore {format.name}<ArrowRight size={15} aria-hidden="true" /></Link></div>
  </section>;
}

export function AdvertisingFaq() {
  return <section className="advertising-section advertising-faq" id="faq"><div className="advertising-section-heading"><span className="eyebrow"><Info size={15} aria-hidden="true" /> GOOD TO KNOW</span><h2>A few honest answers<span>.</span></h2><p>The important details, without the fine-print feeling.</p></div><div className="advertising-faq-list">{advertisingFaq.map((item) => <details key={item.question}><summary>{item.question}<ChevronDown size={19} aria-hidden="true" /></summary><p>{process.env.NEXT_PUBLIC_SUPABASE_URL && item.question === "Can I book right now?" ? "Live inventory and checkout are checked by the server. A booking is not confirmed until a successful payment is verified; no browser return alone activates a campaign." : item.answer}</p></details>)}</div></section>;
}

export function SponsorshipDisclosure() {
  return <section className="advertising-disclosure"><div><ShieldCheck size={23} strokeWidth={1.8} aria-hidden="true" /></div><div><h2>Sponsored, not paid rankings.</h2><p>Advertising is clearly labelled and never changes launch order or community votes. We don’t guarantee traffic, clicks, leads, conversions, SEO or rankings, Google traffic, or social posts. Sponsorship does not buy backlinks.</p></div></section>;
}

export function InventoryNote() {
  return <section className="advertising-inventory" id="how-it-works"><div><span className="eyebrow"><Sparkles size={15} aria-hidden="true" /> FAIR BY DESIGN</span><h2>11 places to show up. <span>20 campaigns at most.</span></h2><p>There are 8 physical Sidebar positions (4 left, 4 right) and 3 physical Spotlight positions on the homepage. Separately, the maximum is 20 active or bookable campaigns across both formats; the admin controls their allocation. The split is not fixed here.</p></div><div className="advertising-inventory-number"><strong>11</strong><span>physical display<br />positions</span></div></section>;
}
