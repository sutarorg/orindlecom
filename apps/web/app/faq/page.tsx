import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CircleHelp } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FaqAccordion } from "@/components/faq-accordion";
import { PublicShell } from "@/components/public-shell";
import { PageIntro, SupportLinks } from "@/components/supporting-ui";
import { faqGroups } from "@/content/faq";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Frequently asked questions", description: "Clear answers about free product publishing, AI crawling, community, advertising rotation, subscriptions and privacy at ORINDLE.", alternates: { canonical: absoluteUrl("/faq") } };

export default function FAQ() {
  return <PublicShell><div className="inner-page support-page faq-page"><Breadcrumbs items={[{ label: "FAQ" }]} /><PageIntro eyebrow="GOOD TO KNOW" title="A few honest answers" description="The things you might be wondering about launching, advertising and being part of ORINDLE." />
    <nav className="faq-jumps" aria-label="FAQ topics">{faqGroups.map(group => <a key={group.id} href={`#${group.id}`}>{group.title}<ArrowRight size={14} aria-hidden="true" /></a>)}</nav>
    <div className="faq-groups">{faqGroups.map((group,index) => <section className="faq-group" id={group.id} key={group.id}><div className="faq-group-title"><span aria-hidden="true">0{index+1}</span><div><h2>{group.title}<span>.</span></h2><p>{group.description}</p></div></div><FaqAccordion items={group.questions}/></section>)}</div>
    <div className="faq-note"><CircleHelp size={20} aria-hidden="true"/><p>Looking for billing details? <Link href="/refunds">Read about refunds and disputes.</Link> For data handling, visit <Link href="/privacy">our privacy policy.</Link></p></div><SupportLinks/>
  </div></PublicShell>;
}
