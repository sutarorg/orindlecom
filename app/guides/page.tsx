import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { GuideRow } from "@/components/guide-row";
import { PageIntro, SupportLinks } from "@/components/supporting-ui";
import { guides } from "@/content/guides";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Maker guides", description: "Original, practical guides for launching, writing, gathering feedback and building useful independent products.", alternates: { canonical: absoluteUrl("/guides") } };

export default function Guides() { return <PublicShell><div className="inner-page support-page guide-index-page"><Breadcrumbs items={[{ label: "Guides" }]} /><PageIntro eyebrow="A LITTLE HELP FOR YOUR NEXT BIG THING" title="Good ideas. Better launches" description="Practical, original guides for independent makers. No hype, just useful next steps."/><div className="guide-index-label"><BookOpen size={17} strokeWidth={1.8} aria-hidden="true"/><span>THE MAKER LIBRARY</span><span>{guides.length} ORIGINAL GUIDES</span></div><ul className="guides-grid guide-index">{guides.map((guide,index) => <GuideRow key={guide.slug} guide={guide} priority={index === 0}/>)}</ul><SupportLinks title="Put what you’ve learned to work." description="A good idea deserves to be found. Start with a simple link." primary={{href:"/#submit",label:"Launch your product"}} secondary={{href:"/faq",label:"Read the FAQ"}}/></div></PublicShell>; }
