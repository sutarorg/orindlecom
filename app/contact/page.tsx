import type { Metadata } from "next";
import { ArrowUpRight, Mail } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ContactEmail } from "@/components/contact-email";
import { SITE } from "@/lib/config";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Say hello", description: "Contact Tejas about ORINDLE, product launches, feedback or advertising.", alternates: { canonical: absoluteUrl("/contact") } };

export default function Contact() { return <PublicShell><div className="inner-page"><Breadcrumbs items={[{ label: "Contact" }]} /><header className="page-heading"><div><span className="eyebrow">A REAL PERSON ON THE OTHER SIDE</span><h1>Say hello<span>.</span></h1><p>Questions, ideas, feedback or something you&apos;ve built? I&apos;d love to hear from you.</p></div></header><section className="contact-panel"><Mail size={34} /><h2>Write to Tejas</h2><p>For product launches, advertising enquiries, privacy requests or feedback about ORINDLE.</p><ContactEmail /><a href={`mailto:${SITE.email}`} className="button button-primary">Open your email app<ArrowUpRight size={16} /></a></section></div></PublicShell>; }
