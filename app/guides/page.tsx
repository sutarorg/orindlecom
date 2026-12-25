import type { Metadata } from "next";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { GuideRow } from "@/components/guide-row";
import { guides } from "@/content/guides";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Maker guides", description: "Original, practical guides for launching, writing, gathering feedback and building useful independent products.", alternates: { canonical: absoluteUrl("/guides") } };

export default function Guides() { return <PublicShell><div className="inner-page"><Breadcrumbs items={[{ label: "Guides" }]} /><header className="page-heading"><div><span className="eyebrow">A LITTLE HELP FOR YOUR NEXT BIG THING</span><h1>Good ideas. Better launches<span>.</span></h1><p>Practical, original guides for independent makers. No hype, just useful next steps.</p></div></header><ul className="guides-grid guide-index">{guides.map((guide) => <GuideRow key={guide.slug} guide={guide} />)}</ul></div></PublicShell>; }
