"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Mail } from "lucide-react";
import { publicService } from "@/lib/services";
import { SITE } from "@/lib/config";
import { withBasePath } from "@/lib/paths";

export function NewsletterPanel() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  return <section className="newsletter-panel" aria-labelledby="newsletter-heading">
    <div className="newsletter-decoration" aria-hidden="true"><Image src={withBasePath("/images/orindle-mascot.webp")} alt="" width={922} height={971} loading="lazy" sizes="80px" /></div>
    <div className="newsletter-title"><Mail size={22} /><h2 id="newsletter-heading">One email a week<span>.</span></h2></div>
    <p>The products worth knowing, straight from independent makers. A little discovery, once a week. No noise, no ads.</p>
    <form onSubmit={async (event) => { event.preventDefault(); setBusy(true); const result = await publicService.subscribeNewsletter(email, consent); setBusy(false); if (result.ok) { setSuccess(true); setMessage("You're on the list. Thanks for being here!"); } else setMessage(result.message); }}>
      <div className="newsletter-form"><label htmlFor="newsletter-email" className="sr-only">Email address</label><input id="newsletter-email" type="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={(event) => setEmail(event.target.value)} /><button className="button button-primary" type="submit" disabled={busy || success}>{success ? <><Check size={17} />Subscribed</> : <>Send me the weekly email<ArrowUpRight size={16} /></>}</button></div>
      <label className="consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required /><span>I agree to receive one weekly email. Unsubscribe anytime.</span></label>
    </form>
    {message && <p className="form-feedback" role="status">{message} {!success && <a href={`mailto:${SITE.email}?subject=ORINDLE%20newsletter`}>Email Tejas <ArrowUpRight size={12} /></a>}</p>}
    <p className="newsletter-privacy">Your email stays yours. Read our <Link href="/privacy">privacy policy</Link>.</p>
  </section>;
}
