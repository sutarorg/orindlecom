import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Simple, honest pricing", description: "Product submission is free. Sidebar advertising is $99/month and Spotlight is $299/month per campaign.", alternates: { canonical: absoluteUrl("/pricing") } };

export default function Pricing() { return <PublicShell><div className="inner-page"><Breadcrumbs items={[{ label: "Pricing" }]} /><header className="page-heading"><div><span className="eyebrow">NO SURPRISES</span><h1>Launch free. Grow at your pace<span>.</span></h1><p>Product submissions are free. Advertising is optional and never changes your rank.</p></div></header><div className="pricing-grid"><section className="pricing-card"><h2>Product launch</h2><div className="price"><strong>$0</strong><span>always free to submit</span></div><ul><li><Check size={16} />A public product page</li><li><Check size={16} />Community voting and discussion</li><li><Check size={16} />Immediate publication after validation and Publish</li></ul><Link className="button button-primary" href="/#submit">Submit your product<ArrowUpRight size={16} /></Link></section><section className="pricing-card spotlight-pricing"><h2>Advertising</h2><div className="price"><strong>$99–$299</strong><span>USD / month / campaign</span></div><ul><li><Check size={16} />Sidebar: $99 USD / month</li><li><Check size={16} />Spotlight: $299 USD / month</li><li><Check size={16} />Fair rotation, separate placement pools</li></ul><Link className="button button-primary" href="/advertise">Explore advertising<ArrowUpRight size={16} /></Link></section></div></div></PublicShell>; }
