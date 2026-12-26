"use client";

import { useEffect, useState } from "react";
import { Info } from "lucide-react";
import { supportService, type UnsubscribeResult } from "@/lib/support-service";

export function UnsubscribeForm({ token }: { token: string | null }) {
  const [feedback, setFeedback] = useState<UnsubscribeResult | null>(null);
  const [pending, setPending] = useState(false);
  const [resolvedToken, setResolvedToken] = useState(token);
  const [checked, setChecked] = useState(token !== null);
  useEffect(() => {
    if (token) return;
    const frame = window.requestAnimationFrame(() => { const supplied = new URLSearchParams(window.location.search).get("token"); setResolvedToken(supplied && /^[A-Za-z0-9_.-]{16,1024}$/.test(supplied) ? supplied : null); setChecked(true); });
    return () => window.cancelAnimationFrame(frame);
  }, [token]);
  async function submit() { if (!resolvedToken) return; setPending(true); try { setFeedback(await supportService.unsubscribe(resolvedToken)); } catch { setFeedback({ok:false,code:"unavailable",message:"We couldn't confirm an unsubscribe. No change has been confirmed; please contact Tejas."}); } finally { setPending(false); } }
  return <div className="unsubscribe-form"><button type="button" className="button button-primary" onClick={submit} disabled={!resolvedToken || pending}>{pending ? "Confirming…" : "Unsubscribe"}</button>{!checked && <p className="unsubscribe-note">Checking your unsubscribe link…</p>}{checked && !resolvedToken && <p className="unsubscribe-note">No valid unsubscribe link was provided. Use the secure link in your newsletter email. Do not send an email address in the link.</p>}{feedback && <div className="contact-feedback" role={feedback.ok ? "status" : "alert"}><Info size={19} aria-hidden="true"/><p>{feedback.ok ? (feedback.data.unsubscribed ? "You have been unsubscribed." : "No subscription change was confirmed. Please contact Tejas.") : feedback.message}</p></div>}</div>;
}
