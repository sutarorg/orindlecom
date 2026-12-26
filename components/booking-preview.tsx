"use client";

import Image from "next/image";
import { ArrowUpRight, ImagePlus, Megaphone, Sparkles } from "lucide-react";
import type { PlacementType } from "@/lib/types";
import { normalizeWebsite } from "@/lib/advertising";
import type { BookingDetails } from "@/lib/advertising";

export function BookingPreview({ type, details }: { type: PlacementType; details: BookingDetails }) {
  const logo = details.logoUrl ? <span className="booking-logo-image"><ImagePlus size={23} strokeWidth={1.6} aria-hidden="true" /><Image key={details.logoUrl} src={details.logoUrl} alt="" width={42} height={42} unoptimized onError={(event) => { event.currentTarget.style.display = "none"; }} /></span> : <ImagePlus size={23} strokeWidth={1.6} aria-hidden="true" />;
  const brand = details.brand.trim() || "Your brand";
  const headline = details.headline.trim() || "Your headline goes here";
  const description = details.description.trim() || "A short introduction to what you’re building.";
  const website = normalizeWebsite(details.website);
  if (type === "sidebar") return <div className="booking-creative-preview" data-preview="sidebar"><div className="booking-preview-desktop"><span className="booking-preview-label">DESKTOP / SIDEBAR CARD</span><div className="ad-card ad-card-paid"><span className="ad-eyebrow">Sponsored · preview</span><div className="ad-symbol booking-preview-logo">{logo}</div><h3>{brand}</h3><p className="booking-preview-headline">{headline}</p><p>{description}</p>{website ? <a className="ad-link" href={website} target="_blank" rel="noopener noreferrer">Visit website<ArrowUpRight size={13} aria-hidden="true" /></a> : <span className="ad-link">Website not set</span>}</div></div><div className="booking-preview-mobile"><span className="booking-preview-label">MOBILE / SPONSORED TICKER</span><div className="booking-ticker-preview"><Megaphone size={17} aria-hidden="true" /><span><b>{brand}</b> — {headline}</span><ArrowUpRight size={15} aria-hidden="true" /></div></div></div>;
  return <div className="booking-creative-preview" data-preview="spotlight"><span className="booking-preview-label">HOMEPAGE / SPOTLIGHT BANNER</span><div className="booking-spotlight-preview"><div className="booking-preview-launch"><b>01</b><i /><span>Launch #1</span></div><div className="booking-preview-launch"><b>02</b><i /><span>Launch #2</span></div><div className="booking-preview-launch"><b>03</b><i /><span>Launch #3</span></div><div className="spotlight-banner"><div className="spotlight-logo">{details.logoUrl ? logo : <Sparkles size={23} strokeWidth={1.6} aria-hidden="true" />}</div><div className="spotlight-copy"><div><h3>{brand}</h3><span className="spotlight-label">Sponsored · preview</span></div><p className="booking-preview-headline">{headline}</p><p>{description}</p></div>{website ? <a className="button button-primary button-sm" href={website} target="_blank" rel="noopener noreferrer">Visit website<ArrowUpRight size={14} aria-hidden="true" /></a> : <span className="booking-preview-unavailable">Website not set</span>}</div></div><p className="booking-preview-note">The three launch labels above are diagram placeholders, not real products. The three Spotlight positions are immediately after the top three homepage launches.</p></div>;
}
