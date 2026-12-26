import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock3, Heart, Mail } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ContactForm } from "@/components/contact-form";
import { PublicShell } from "@/components/public-shell";
import { PageIntro, SupportCallout } from "@/components/supporting-ui";
import { SITE } from "@/lib/config";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Contact ORINDLE", description: "Say hello to Tejas, ask about launches or advertising, or send a privacy request to ORINDLE.", alternates: { canonical: absoluteUrl("/contact") } };

export default function Contact() {
  return <PublicShell><div className="inner-page support-page contact-page"><Breadcrumbs items={[{ label: "Contact" }]} /><PageIntro eyebrow="A REAL PERSON, A REAL INBOX" title="Say hello" description="Have an idea, a question or something you have built? I’d love to hear from you." />
    <div className="contact-layout"><div className="contact-aside"><div className="contact-aside-card"><span className="support-card-icon"><Mail size={25} strokeWidth={1.8} aria-hidden="true" /></span><h2>Good conversations start somewhere<span>.</span></h2><p>Whether it’s a product question, feedback about ORINDLE or a billing concern, this is the place to reach out.</p><span className="contact-inbox-label">DIRECT EMAIL</span><a className="contact-direct" href={`mailto:${SITE.email}`}>{SITE.email}<ArrowUpRight size={17} aria-hidden="true" /></a><div className="contact-person"><Heart size={17} aria-hidden="true"/><span>Tejas · Founder of ORINDLE</span></div></div><SupportCallout title="A note about this frontend." icon="info"><p>The contact form does not send messages until email delivery is connected. You can email Tejas directly using the link above.</p></SupportCallout><div className="contact-help"><Clock3 size={19} aria-hidden="true"/><div><strong>Looking for a quick answer?</strong><p>Our FAQ covers launches, advertising and privacy.</p><Link href="/faq" className="text-link">Read the FAQ<ArrowRight size={15} aria-hidden="true" /></Link></div></div></div><ContactForm/></div>
  </div></PublicShell>;
}
