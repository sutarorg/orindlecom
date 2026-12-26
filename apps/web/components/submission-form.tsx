"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check, Globe2, LoaderCircle } from "lucide-react";
import { SITE } from "@/lib/config";
import { publicService } from "@/lib/services";
import { normalizeWebsite } from "@/lib/utils";

export function SubmissionForm() {
  const router=useRouter();
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState(false);
  return <div className="submission-wrap" id="submit">
    <form className="submission-form" onSubmit={async (event) => {
      event.preventDefault();
      const normalized = normalizeWebsite(url);
      if (!normalized) { setInvalid(true); setMessage("Enter a valid website, like yourproduct.com."); return; }
      setInvalid(false); setBusy(true); setMessage("");
      const result = await publicService.submitProduct(normalized);
      setBusy(false);
      if (!result.ok) { if (result.code === "unauthorized") router.push(`/login?next=${encodeURIComponent(`/dashboard/products/new?url=${encodeURIComponent(normalized)}`)}`); else setMessage(result.message); } else router.push(`/dashboard/products/new?url=${encodeURIComponent(normalized)}${result.data.jobId?`&job=${encodeURIComponent(result.data.jobId)}`:""}`);
    }}>
      <div className="submission-input"><Globe2 size={20} aria-hidden="true" /><label className="sr-only" htmlFor="product-url">Your product website URL</label><input id="product-url" type="text" inputMode="url" autoComplete="url" value={url} onChange={(event) => { setUrl(event.target.value); setInvalid(false); }} placeholder="yourproduct.com" aria-invalid={invalid} aria-describedby={message ? "submission-feedback" : undefined} required /></div>
      <button className="button button-primary" type="submit" disabled={busy}>{busy ? <LoaderCircle size={17} className="spin" /> : <>Submit product<ArrowUpRight size={17} /></>}</button>
    </form>
    {message && <div id="submission-feedback" className={`form-feedback ${invalid ? "form-error" : ""}`} role="status">{message}{!invalid && <> <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("ORINDLE product launch")}`}>Email Tejas <ArrowUpRight size={12} /></a></>}</div>}
    <ul className="benefits"><li><Check size={15} strokeWidth={2.5} />Free to submit</li><li><Check size={15} strokeWidth={2.5} />AI prefill</li><li><Check size={15} strokeWidth={2.5} />Instant publishing</li></ul>
  </div>;
}
