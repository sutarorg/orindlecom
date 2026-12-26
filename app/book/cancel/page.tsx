import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, CircleAlert, Info } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { BookingShell } from "@/components/booking-shell";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Checkout canceled", description: "Checkout was not completed. No campaign was activated.", alternates: { canonical: absoluteUrl("/book/cancel") }, robots: { index: false, follow: true } };

export default function BookingCancel() {
  return <BookingShell><div className="booking-page"><Breadcrumbs items={[{ label: "Advertise", href: "/advertise" }, { label: "Checkout canceled" }]} /><section className="booking-result"><div className="booking-result-icon"><CircleAlert size={36} strokeWidth={1.8} aria-hidden="true" /></div><span className="eyebrow">CHECKOUT CANCELED</span><h1>Nothing was activated<span>.</span></h1><p>Checkout wasn’t completed. No campaign was activated and no payment was collected by this frontend.</p><div className="booking-result-note"><Info size={20} aria-hidden="true" /><p>If you already paid elsewhere, a return to this page alone does not change a verified order. Check checkout status once the backend is connected.</p></div><div className="booking-result-actions"><Link className="button button-primary" href="/advertise"><ArrowLeft size={16} aria-hidden="true" />Back to advertising</Link><Link className="text-link" href="/book/success">Check checkout status<ArrowRight size={15} aria-hidden="true" /></Link></div><Link className="text-link booking-result-secondary" href="/book/sidebar">Start a new Sidebar booking<ArrowUpRight size={15} aria-hidden="true" /></Link></section></div></BookingShell>;
}
