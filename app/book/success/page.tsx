import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, CircleAlert, Info } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { BookingShell } from "@/components/booking-shell";
import { advertisingFormats, bookingService } from "@/lib/advertising";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Checkout status", description: "A campaign is only confirmed after a server-verified checkout result.", alternates: { canonical: absoluteUrl("/book/success") }, robots: { index: false, follow: true } };

export default async function BookingSuccess() {
  const result = await bookingService.getCheckoutStatus();
  const verified = result.status === "verified" && result.verification === "server-verified" ? result.order : null;
  return <BookingShell><div className="booking-page"><Breadcrumbs items={[{ label: "Advertise", href: "/advertise" }, { label: "Checkout status" }]} /><section className="booking-result"><div className="booking-result-icon">{verified ? <Check size={36} strokeWidth={1.8} aria-hidden="true" /> : <CircleAlert size={36} strokeWidth={1.8} aria-hidden="true" />}</div><span className="eyebrow">{verified ? "SERVER-VERIFIED CHECKOUT" : "CHECKOUT STATUS"}</span><h1>{verified ? "Your campaign is confirmed" : "We can’t confirm a booking yet"}<span>.</span></h1><p>{verified ? "This order and subscription were verified on the server." : "A browser return alone does not confirm payment or activate a campaign. Checkout status is not connected in this frontend, so no success or subscription is shown."}</p>{verified ? <><dl className="booking-result-details"><div><dt>Order status</dt><dd>{verified.orderStatus}</dd></div><div><dt>Subscription status</dt><dd>{verified.subscriptionStatus}</dd></div><div><dt>Campaign type</dt><dd>{advertisingFormats[verified.campaignType].name}</dd></div><div><dt>Campaign name</dt><dd>{verified.campaignName}</dd></div><div><dt>Price</dt><dd>${verified.amount} {verified.currency} / {verified.billingPeriod} / campaign</dd></div><div><dt>Renewal</dt><dd>{verified.renewal}</dd></div></dl><Link className="button button-primary" href={verified.dashboardUrl}>Go to dashboard<ArrowUpRight size={16} aria-hidden="true" /></Link></> : <><div className="booking-result-note"><Info size={20} aria-hidden="true" /><p>No campaign was activated by this page. If you completed checkout elsewhere, verify your order in your account once the backend is connected.</p></div><div className="booking-result-actions"><Link className="button button-primary" href="/advertise">Back to advertising<ArrowRight size={16} aria-hidden="true" /></Link><Link className="text-link" href="/book/cancel">View cancellation information<ArrowUpRight size={15} aria-hidden="true" /></Link></div></>}</section></div></BookingShell>;
}
