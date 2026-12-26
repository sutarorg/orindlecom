import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, Check, ChevronRight, CircleHelp, FileText, Heart, Mail, Rocket, ShieldCheck, Sparkles } from "lucide-react";
import { SITE } from "@/lib/config";

export function PageIntro({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: ReactNode }) {
  return <header className="page-heading support-heading"><div><span className="eyebrow"><span className="support-eyebrow-dot" aria-hidden="true" />{eyebrow}</span><h1>{title}<span>.</span></h1><p>{description}</p></div>{children}</header>;
}

export function SupportSection({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: string; children?: ReactNode }) {
  return <section className="support-section"><div className="support-section-heading">{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}<span>.</span></h2>{description && <p>{description}</p>}</div>{children}</section>;
}

export function SupportCallout({ title, children, icon = "info" }: { title: string; children: ReactNode; icon?: "info" | "heart" | "shield" | "mail" | "rocket" }) {
  const Icon = { info: CircleHelp, heart: Heart, shield: ShieldCheck, mail: Mail, rocket: Rocket }[icon];
  return <aside className="support-callout"><span className="support-callout-icon"><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></span><div><h2>{title}</h2><div>{children}</div></div></aside>;
}

export function SupportLinks({ title = "Still have a question?", description = "Get in touch or find a useful answer in our FAQ.", primary = { href: "/contact", label: "Contact us" }, secondary = { href: "/faq", label: "Read the FAQ" } }: { title?: string; description?: string; primary?: { href: string; label: string }; secondary?: { href: string; label: string } }) {
  return <section className="support-links"><div><span className="eyebrow"><Sparkles size={15} aria-hidden="true" /> A LITTLE HELP GOES A LONG WAY</span><h2>{title}</h2><p>{description}</p></div><div><Link href={primary.href} className="button button-primary">{primary.label}<ArrowUpRight size={16} aria-hidden="true" /></Link><Link href={secondary.href} className="text-link">{secondary.label}<ArrowRight size={15} aria-hidden="true" /></Link></div></section>;
}

export function SupportToc({ items, title = "On this page" }: { items: { id: string; label: string }[]; title?: string }) {
  return <nav className="support-toc" aria-label={title}><div><BookOpen size={19} strokeWidth={1.8} aria-hidden="true" /><strong>{title}</strong></div><ol>{items.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.label}<ChevronRight size={14} aria-hidden="true" /></a></li>)}</ol></nav>;
}

export function SupportChecklist({ items }: { items: string[] }) {
  return <ul className="support-checklist">{items.map((item) => <li key={item}><Check size={17} strokeWidth={2} aria-hidden="true" /><span>{item}</span></li>)}</ul>;
}

export function PolicyParagraph({ text }: { text: string }) {
  const parts = text.split(SITE.email);
  return <p>{parts.map((part,index) => <span key={`${index}-${part.slice(0,15)}`}>{part}{index < parts.length - 1 && <a href={`mailto:${SITE.email}`}>{SITE.email}</a>}</span>)}</p>;
}

export function PolicyLinks() {
  return <nav aria-label="Policies" className="support-policy-links"><Link href="/privacy"><ShieldCheck size={16} aria-hidden="true" />Privacy</Link><Link href="/terms"><FileText size={16} aria-hidden="true" />Terms</Link><Link href="/cookies"><CircleHelp size={16} aria-hidden="true" />Cookies</Link><Link href="/refunds"><ArrowRight size={16} aria-hidden="true" />Refunds</Link></nav>;
}
