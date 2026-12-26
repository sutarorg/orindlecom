import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Heart, Megaphone, Rocket, Sparkles, Users } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FounderAvatar } from "@/components/founder-avatar";
import { WavingHand } from "@/components/waving-hand";
import { PublicShell } from "@/components/public-shell";
import { PageIntro, SupportCallout, SupportLinks, SupportSection } from "@/components/supporting-ui";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "About ORINDLE", description: "Meet ORINDLE, a place for independent SaaS and AI makers to launch free, get discovered and share useful feedback.", alternates: { canonical: absoluteUrl("/about") } };

const values = [
  { icon: Rocket, title: "A simple place to launch", text: "Share what you have built without a submission fee or a human approval queue. Valid products publish immediately after automated validation and the founder presses Publish." },
  { icon: Sparkles, title: "A little help from AI", text: "AI assists with extracting product information and screenshots. Founders can review and edit what is suggested before they publish; AI is a helper, not the owner of the listing." },
  { icon: Users, title: "Discovery, with people", text: "The community can discover, upvote, bookmark and discuss products. Public feedback belongs to the people who write it; advertising never buys a better launch rank." },
  { icon: Megaphone, title: "Advertising that stays honest", text: "Advertising supports ORINDLE. Sponsored placements are clearly labelled, and there are no promises about traffic, Google rankings or conversions." },
];

export default function About() {
  return <PublicShell><div className="inner-page support-page about-page"><Breadcrumbs items={[{ label: "About" }]} /><PageIntro eyebrow="A LITTLE CORNER OF THE INTERNET" title="Good ideas deserve to be found" description="ORINDLE is a SaaS and product launch and discovery marketplace for independent makers and curious people." />
    <div className="about-lede"><div><span className="eyebrow"><Heart size={16} aria-hidden="true" /> BUILT FOR INDEPENDENT MAKERS</span><h2>Big ideas don&apos;t need a big launch budget<span>.</span></h2><p>ORINDLE gives people a straightforward place to share what they are building and discover useful products. A launch should help someone understand what a product does, not make them guess what happens next.</p><p>Submitting a product is free. The directory, community feedback and practical maker guides are designed to make discovery easier for everyone.</p><Link href="/#submit" className="button button-primary">Submit your product free<ArrowUpRight size={16} aria-hidden="true" /></Link></div><div className="about-visual" aria-hidden="true"><div className="about-orbit about-orbit-one"/><div className="about-orbit about-orbit-two"/><span className="about-visual-dot dot-one"/><span className="about-visual-dot dot-two"/><div className="about-visual-main"><Rocket size={49} strokeWidth={1.7}/><strong>Make good things<span>.</span></strong><small>Share them with good people.</small></div><span className="about-sticker"><Sparkles size={16}/>Independent looks good on you.</span></div></div>
    <SupportSection eyebrow="WHAT WE'RE HERE FOR" title="A useful place, not a louder one" description="A few things that guide how ORINDLE is built."><div className="support-card-grid">{values.map(({icon: Icon,title,text}) => <section key={title} className="support-card"><span className="support-card-icon"><Icon size={23} strokeWidth={1.8} aria-hidden="true" /></span><h3>{title}</h3><p>{text}</p></section>)}</div></SupportSection>
    <SupportCallout title="Community rank is never for sale." icon="shield"><p>Advertising supports the platform without buying votes, a better position on the launch board or a backlink. Paid placements are marked sponsored, and campaigns rotate fairly within their own placement type.</p><Link href="/pricing" className="text-link">See how pricing works<ArrowRight size={15} aria-hidden="true" /></Link></SupportCallout>
    <section className="about-founder"><FounderAvatar/><div><span className="eyebrow">A NOTE FROM THE FOUNDER</span><h2>Hey, I&apos;m Tejas <WavingHand/></h2><p>I&apos;m building ORINDLE to give independent makers a simple place to share what they&apos;re building and help people discover useful products. I believe a good idea deserves to be found, without a big launch budget.</p><div><Link href="/founders/tejas" className="text-link">Meet the founder<ArrowUpRight size={15} aria-hidden="true" /></Link><Link href="/contact" className="text-link">Say hello<ArrowUpRight size={15} aria-hidden="true" /></Link></div></div></section>
    <SupportLinks title="Make something worth discovering." description="Explore the guides, browse categories or share what you have built." primary={{ href: "/#submit", label: "Submit your product free" }} secondary={{ href: "/guides", label: "Explore maker guides" }}/><p className="about-guide-note"><BookOpen size={16} aria-hidden="true"/>Looking for a little guidance? <Link href="/guides/first-product-launch">Start with your first launch.</Link></p>
  </div></PublicShell>;
}
