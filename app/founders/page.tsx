import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { publicService } from "@/lib/services";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Meet the makers", description: "Discover the independent founders behind the products on ORINDLE.", alternates: { canonical: absoluteUrl("/founders") } };

export default async function Founders() { const founders = await publicService.listFounders(); return <PublicShell><div className="inner-page"><Breadcrumbs items={[{ label: "Founders" }]} /><header className="page-heading"><div><span className="eyebrow">THE PEOPLE BEHIND THE PRODUCTS</span><h1>Meet the makers<span>.</span></h1><p>Independent ideas start with real people.</p></div></header><div className="founder-list">{founders.map((founder) => <Link href={`/founders/${founder.username}`} className="founder-card" key={founder.username}><span className="founder-avatar">{founder.name.slice(0, 1)}</span><div><h2>{founder.name}</h2><p>Founder of ORINDLE</p><span>{founder.products} products launched</span></div><ArrowUpRight size={20} /></Link>)}</div></div></PublicShell>; }
