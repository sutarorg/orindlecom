import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Megaphone, Sparkles } from "lucide-react";
import type { Campaign, DisplaySlot } from "@/lib/types";
import { formatAdvertisingPrice } from "@/lib/pricing";

export function AdCard({ slot, campaign }: { slot: DisplaySlot; campaign: Campaign | null }) {
  if (campaign) return <div className="ad-card ad-card-paid" data-slot={slot.id} data-campaign={campaign.id}>
    <span className="ad-eyebrow">Sponsored</span>
    {campaign.logoUrl ? <Image src={campaign.logoUrl} alt="" width={40} height={40} loading="lazy" unoptimized /> : <div className="ad-symbol"><Sparkles size={22} /></div>}
    <h3>{campaign.name}</h3><p>{campaign.headline ?? campaign.pitch}</p>{campaign.description && <p>{campaign.description}</p>}<a href={campaign.url} target="_blank" rel="sponsored noopener noreferrer">Visit website<ArrowUpRight size={14} /></a>
  </div>;
  const first = slot.index === 0;
  return <div className={`ad-card ${first ? "ad-card-featured" : "ad-card-house"}`} data-slot={slot.id}>
    <span className="ad-eyebrow">{first ? "A LITTLE SPACE. A BIG HELLO." : "YOUR BRAND HERE"}</span>
    <div className="ad-symbol"><Megaphone size={24} strokeWidth={1.7} /></div>
    <h3>{first ? "Good products deserve to be seen." : "Make yourself at home."}</h3>
    <p>{first ? "Put your product in front of curious makers." : "A small space for your next big thing."}</p>
    <span className="ad-price"><strong>{formatAdvertisingPrice("sidebar")}</strong><span>USD / month</span></span>
    <Link href="/advertise/sidebar" className="ad-link">Advertise here<ArrowUpRight size={13} /></Link>
  </div>;
}
