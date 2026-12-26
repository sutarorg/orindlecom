import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { FocusEventHandler } from "react";
import type { Campaign, DisplaySlot } from "@/lib/types";
import { advertisingPriceLabel } from "@/lib/pricing";

export function SpotlightBanner({ slot, campaign, focusProps }: { slot: DisplaySlot; campaign: Campaign | null; focusProps?: { onFocusCapture: FocusEventHandler<HTMLElement>; onBlurCapture: FocusEventHandler<HTMLElement> } }) {
  return <li className="spotlight-list-item" {...focusProps}><div className="spotlight-banner" data-slot={slot.id} data-placement="spotlight">
    <div className="spotlight-logo">{campaign?.logoUrl ? <Image src={campaign.logoUrl} alt="" width={38} height={38} loading="lazy" unoptimized /> : <Sparkles size={25} strokeWidth={1.7} />}</div>
    <div className="spotlight-copy"><div><h3>{campaign ? campaign.name : "Your brand here"}</h3><span className="spotlight-label">{campaign ? "Sponsored" : `Spotlight 0${slot.index + 1} · ${advertisingPriceLabel("spotlight")}`}</span></div><p>{campaign ? campaign.headline ?? campaign.pitch : ["Put your product in the spotlight. A little more room to stand out.", "A clear, dedicated space to introduce what you're building.", "Good products deserve a proper introduction. Make yours here."][slot.index]}</p>{campaign?.description && <p>{campaign.description}</p>}</div>
    {campaign ? <a className="button button-primary button-sm" href={campaign.url} target="_blank" rel="sponsored noopener noreferrer">Visit website<ArrowUpRight size={14} /></a> : <Link href="/book/spotlight" className="button button-primary button-sm">Book this spot<ArrowUpRight size={14} /></Link>}
  </div></li>;
}
