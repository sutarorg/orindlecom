"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Info, Mail } from "lucide-react";
import { SITE } from "@/lib/config";
import { supportService, type ContactInput, type ContactResult } from "@/lib/support-service";

export const contactCategories = ["General question", "Product or launch", "Advertising or billing", "Privacy or data request", "Report a problem", "Other"] as const;

type ContactData = ContactInput;

export function ContactForm() {
  const [errors, setErrors] = useState<Partial<Record<keyof ContactData, string>>>({});
  const [feedback, setFeedback] = useState<ContactResult | null>(null);
  const [pending, setPending] = useState(false);
  const [subject, setSubject] = useState("");
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data = { name: String(form.get("name") ?? "").trim(), email: String(form.get("email") ?? "").trim(), subject: String(form.get("subject") ?? "").trim(), message: String(form.get("message") ?? "").trim() };
    const next: Partial<Record<keyof ContactData,string>> = {};
    if (data.name.length < 2) next.name = "Enter your name (at least 2 characters).";
    if (data.name.length > 100) next.name = "Use 100 characters or fewer.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) next.email = "Enter a valid email address.";
    if (!contactCategories.includes(data.subject as typeof contactCategories[number])) next.subject = "Choose a subject or category.";
    if (data.message.length < 10) next.message = "Enter a message (at least 10 characters).";
    if (data.message.length > 3000) next.message = "Use 3,000 characters or fewer.";
    setErrors(next); setFeedback(null);
    if (Object.keys(next).length) { const first = Object.keys(next)[0]; (event.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus(); return; }
    setPending(true);
    try { setFeedback(await supportService.contact(data)); } catch { setFeedback({ ok: false, code: "unavailable", message: "We couldn't reach contact delivery. Your message has not been confirmed as sent. Please email Tejas directly." }); } finally { setPending(false); }
  };
  return <form className="contact-form" onSubmit={submit} noValidate><div className="contact-form-top"><span className="eyebrow"><Mail size={16} aria-hidden="true"/> SAY HELLO</span><h2>Let&apos;s talk<span>.</span></h2><p>Fields marked * are required. Please don&apos;t include passwords or sensitive information.</p></div><div className="contact-form-fields"><div className="contact-field"><label htmlFor="contact-name">Name <span>*</span></label><input id="contact-name" name="name" autoComplete="name" placeholder="Your name" maxLength={100} required aria-invalid={!!errors.name} aria-describedby={errors.name ? "contact-name-error" : undefined}/>{errors.name && <p id="contact-name-error" className="contact-field-error">{errors.name}</p>}</div><div className="contact-field"><label htmlFor="contact-email">Email <span>*</span></label><input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required aria-invalid={!!errors.email} aria-describedby={errors.email ? "contact-email-error" : undefined}/>{errors.email && <p id="contact-email-error" className="contact-field-error">{errors.email}</p>}</div><div className="contact-field contact-field-full"><label htmlFor="contact-subject">Subject / category <span>*</span></label><select id="contact-subject" name="subject" value={subject} onChange={event => setSubject(event.target.value)} required aria-invalid={!!errors.subject} aria-describedby={errors.subject ? "contact-subject-error" : undefined}><option value="" disabled>Choose a subject</option>{contactCategories.map(category => <option key={category}>{category}</option>)}</select>{errors.subject && <p id="contact-subject-error" className="contact-field-error">{errors.subject}</p>}</div><div className="contact-field contact-field-full"><label htmlFor="contact-message">Message <span>*</span></label><textarea id="contact-message" name="message" rows={6} placeholder="Tell me what’s on your mind…" maxLength={3000} required aria-invalid={!!errors.message} aria-describedby={errors.message ? "contact-message-error" : undefined}/>{errors.message && <p id="contact-message-error" className="contact-field-error">{errors.message}</p>}</div></div><div className="contact-submit"><button className="button button-primary" type="submit" disabled={pending}>{pending ? "Sending…" : "Send message"}<ArrowUpRight size={16} aria-hidden="true"/></button><p>Messages are intended for <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p></div>{feedback && <div className={`contact-feedback ${feedback.ok ? "contact-feedback-success" : ""}`} role={feedback.ok ? "status" : "alert"}>{feedback.ok ? <CheckCircle2 size={19} aria-hidden="true"/> : <Info size={19} aria-hidden="true"/>}<p>{feedback.ok ? (feedback.data.accepted ? "Your message was accepted for delivery." : "Your message has not been confirmed as sent. Please email Tejas directly.") : feedback.message}</p></div>}</form>;
}
