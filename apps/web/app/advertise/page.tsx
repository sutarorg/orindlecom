import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Mail, Megaphone, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DiagramLegend, PlacementDiagram } from "@/components/advertising-diagrams";
import { AdvertisingFaq, AvailabilityStatus, InventoryNote, PricingCard, SponsorshipDisclosure } from "@/components/advertising-shared";
import { SITE } from "@/lib/config";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Advertise with ORINDLE", description: "Monthly Sidebar and Spotlight advertising for independent products. Clear pricing, fair rotation, and no paid rankings.", alternates: { canonical: absoluteUrl("/advertise") } };

export default function Advertise() {
  return <PublicShell><div className="inner-page advertising-page">
    <Breadcrumbs items={[{ label: "Advertise" }]} />
    <header className="advertising-hero"><span className="advertising-pill"><Megaphone size={15} aria-hidden="true" /> A LITTLE SPACE. A BIG HELLO.</span><h1>Good products deserve<br className="advertising-break" /> to be seen<span>.</span></h1><p>Introduce what you’re building to curious makers. Two clear ways to show up, with fair rotation and no influence on community rankings.</p><div className="advertising-hero-actions"><a className="button button-primary" href="#placements">Explore placements<ArrowDown size={16} aria-hidden="true" /></a><a className="text-link" href="#how-it-works">How it works<ArrowRight size={15} aria-hidden="true" /></a></div></header>
    <section className="advertising-visuals" aria-label="Visual guide to advertising placements"><article><div className="advertising-visual-heading"><div><span className="eyebrow"><Megaphone size={15} aria-hidden="true" /> 01 / SIDEBAR</span><h2>Make yourself at home<span>.</span></h2></div><Link href="/advertise/sidebar" aria-label="Learn about Sidebar"><ArrowUpRight size={23} aria-hidden="true" /></Link></div><PlacementDiagram type="sidebar" compact /><DiagramLegend type="sidebar" /></article><article><div className="advertising-visual-heading"><div><span className="eyebrow"><Sparkles size={15} aria-hidden="true" /> 02 / SPOTLIGHT</span><h2>A little more room to shine<span>.</span></h2></div><Link href="/advertise/spotlight" aria-label="Learn about Spotlight"><ArrowUpRight size={23} aria-hidden="true" /></Link></div><PlacementDiagram type="spotlight" compact /><DiagramLegend type="spotlight" /></article></section>
    <section className="advertising-section" id="placements"><div className="advertising-section-heading"><span className="eyebrow">PICK YOUR PLACE</span><h2>Small space. Clear terms<span>.</span></h2><p>Both formats are monthly recurring subscriptions, priced per campaign.</p></div><div className="pricing-grid"><PricingCard type="sidebar" /><PricingCard type="spotlight" /></div></section>
    <AvailabilityStatus />
    <InventoryNote />
    <AdvertisingFaq />
    <SponsorshipDisclosure />
    <div className="advertising-contact"><div><h2>Still curious<span>?</span></h2><p>Have a question that isn’t covered here? Say hello.</p></div><a className="text-link" href={`mailto:${SITE.email}`}><Mail size={17} aria-hidden="true" />{SITE.email}<ArrowUpRight size={15} aria-hidden="true" /></a></div>
  </div></PublicShell>;
}
