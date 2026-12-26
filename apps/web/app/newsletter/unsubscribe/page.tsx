import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MailX } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PublicShell } from "@/components/public-shell";
import { PageIntro } from "@/components/supporting-ui";
import { UnsubscribeForm } from "@/components/unsubscribe-form";
import { SITE } from "@/lib/config";

export const metadata: Metadata = { title: "Unsubscribe from the newsletter", description: "Manage your ORINDLE newsletter subscription securely.", robots: { index: false, follow: false } };

export default async function Unsubscribe({ searchParams }: { searchParams: Promise<Record<string,string|string[]|undefined>> }) {
  const params = process.env.GITHUB_PAGES === "true" ? {} : await searchParams;
  const supplied = params.token;
  const token = typeof supplied === "string" && /^[A-Za-z0-9_.-]{16,1024}$/.test(supplied) ? supplied : null;
  return <PublicShell><div className="inner-page support-page unsubscribe-page"><Breadcrumbs items={[{label:"Newsletter"},{label:"Unsubscribe"}]}/><PageIntro eyebrow="YOU'RE IN CONTROL" title="Less email, if you prefer" description="We’re glad you stopped by. You can leave the newsletter at any time."/><section className="unsubscribe-card"><span className="support-card-icon"><MailX size={28} strokeWidth={1.8} aria-hidden="true"/></span><h2>Unsubscribe from ORINDLE emails<span>.</span></h2><p>Use the secure unsubscribe link from a newsletter. We will only show confirmation after the email service or backend confirms your subscription change.</p><UnsubscribeForm token={token}/><p>Need help? <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p></section><div className="unsubscribe-links"><Link href="/privacy" className="text-link">Privacy policy<ArrowUpRight size={15} aria-hidden="true"/></Link><Link href="/" className="text-link">Back to ORINDLE<ArrowUpRight size={15} aria-hidden="true"/></Link></div></div></PublicShell>;
}
