"use client";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Megaphone, Pause, Play } from "lucide-react";
import type { Campaign } from "@/lib/types";
import { eligibleCampaigns } from "@/lib/ads";
import { useSidebarRotation } from "@/components/rotation-provider";
import { advertisingPriceLabel } from "@/lib/pricing";
import { AdLink } from "@/components/ad-link";
import { AdTracker } from "@/components/ad-tracker";
export function MobileSponsorTicker({campaigns}:{campaigns:Campaign[]}){const {tick,paused,toggle,next,previous,focusProps}=useSidebarRotation();const pool=eligibleCampaigns(campaigns,"sidebar");const current=pool[((tick%(pool.length||1))+(pool.length||1))%(pool.length||1)];return <AdTracker campaign={current??null} slot={{id:"LEFT_1",type:"sidebar",side:"left",index:0}} sequence={tick}><div className="mobile-sponsor-ticker" aria-label="Sponsored announcement" {...focusProps}><Megaphone size={15} aria-hidden="true"/><span className="ticker-label">{current?"SPONSORED":"SIDEBAR"}</span>{current?<AdLink campaign={current.id} slot="LEFT_1">{current.name} — {current.headline??current.pitch}<ArrowRight size={14}/></AdLink>:<Link href="/advertise/sidebar">Your brand here. <strong>{advertisingPriceLabel("sidebar")}</strong><ArrowRight size={14}/></Link>}{pool.length>1&&<div className="ticker-rotation-controls"><button aria-label="Previous sponsor ticker campaign" onClick={previous}><ChevronLeft size={14}/></button><button aria-label={paused?"Resume sponsor ticker":"Pause sponsor ticker"} onClick={toggle} aria-pressed={paused}>{paused?<Play size={14}/>:<Pause size={14}/>}</button><button aria-label="Next sponsor ticker campaign" onClick={next}><ChevronRight size={14}/></button></div>}</div></AdTracker>;}
