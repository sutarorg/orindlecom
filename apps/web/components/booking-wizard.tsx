"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronRight, CircleAlert, ImagePlus, Info, LockKeyhole, Megaphone, Sparkles, Upload, X } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { BookingShell } from "@/components/booking-shell";
import { BookingPreview } from "@/components/booking-preview";
import { AvailabilityStatus } from "@/components/advertising-shared";
import { advertisingFormats, bookingService, emptyBookingDetails, normalizeWebsite, validateBookingDetails } from "@/lib/advertising";
import type { BookingDetails, BookingErrors } from "@/lib/advertising";
import type { PlacementType } from "@/lib/types";
import { advertisingPriceLabel } from "@/lib/pricing";
import { uploadMedia } from "@/lib/api-client";

const steps = ["Format & availability", "Advertiser details", "Live preview", "Review & checkout"];
const fieldLabels: Record<keyof BookingDetails, string> = { brand: "Brand or product name", headline: "Headline", description: "Short description", website: "Website URL", email: "Contact email", logoUrl: "Logo URL (optional)" };

export function BookingWizard({ type }: { type: PlacementType }) {
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState<BookingDetails>(emptyBookingDetails);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [feedback, setFeedback] = useState("");
  const [logoFile, setLogoFile] = useState("");
  const [position, setPosition] = useState("automatic");
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const checkoutKey = useRef<string | null>(null);
  const format = advertisingFormats[type];
  const Icon = type === "sidebar" ? Megaphone : Sparkles;

  function move(next: number) {
    setStep(next);
    setFeedback("");
    window.setTimeout(() => { heading.current?.focus({ preventScroll: true }); heading.current?.scrollIntoView({ block: "start", behavior: "instant" }); }, 0);
  }

  function update(field: keyof BookingDetails, value: string) {
    setDetails((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: undefined }));
    if (field === "logoUrl") setLogoFile("");
  }

  function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setErrors((previous) => ({ ...previous, logoUrl: "Choose a PNG, JPG or WebP image smaller than 2 MB." }));
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => { const value = typeof reader.result === "string" ? reader.result : ""; setDetails((previous) => ({ ...previous, logoUrl: value })); setLogoFile(file.name); setErrors((previous) => ({ ...previous, logoUrl: undefined })); };
    reader.onerror = () => setErrors((previous) => ({ ...previous, logoUrl: "The image could not be read. Please choose it again." }));
    reader.readAsDataURL(file);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (step === 1) {
      const validation = validateBookingDetails(details);
      setErrors(validation);
      if (Object.keys(validation).length) {
        const first = Object.keys(validation)[0];
        window.setTimeout(() => form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(), 0);
        return;
      }
      setDetails((previous) => ({ ...previous, website: normalizeWebsite(previous.website) ?? previous.website, email: previous.email.trim(), brand: previous.brand.trim(), headline: previous.headline.trim(), description: previous.description.trim() }));
    }
    if (step === 3) { const key = checkoutKey.current ??= crypto.randomUUID(); let checkoutDetails=details; if(details.logoUrl.startsWith("data:") && process.env.NEXT_PUBLIC_SUPABASE_URL){const blob=await (await fetch(details.logoUrl)).blob();const uploaded=await uploadMedia(new File([blob],logoFile||"logo.png",{type:blob.type}),"logo");if(!uploaded.ok){setFeedback(uploaded.message);return;}checkoutDetails={...details,logoUrl:uploaded.data.url};} const result = await bookingService.continueToCheckout(checkoutDetails,type,key); if (result.ok) { window.location.assign(result.data.url); return; } setFeedback(result.message); return; }
    move(step + 1);
  }

  function field(name: keyof BookingDetails, options: { placeholder?: string; hint?: string; type?: string; maxLength?: number; multiline?: boolean } = {}) {
    const id = `booking-${name}`;
    const shared = { id, name, value: name === "logoUrl" && logoFile ? "" : details[name], onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update(name, event.target.value), "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `${id}-error` : options.hint ? `${id}-hint` : undefined, maxLength: options.maxLength, placeholder: options.placeholder, required: name !== "logoUrl" };
    return <div className={`booking-field ${options.multiline ? "booking-field-wide" : ""}`}><label htmlFor={id}>{fieldLabels[name]}{name !== "logoUrl" && <span> *</span>}</label>{options.multiline ? <textarea {...shared} rows={3} /> : <input {...shared} type={options.type ?? "text"} />}{options.hint && <small id={`${id}-hint`}>{options.hint}</small>}{errors[name] && <p className="booking-field-error" id={`${id}-error`}><CircleAlert size={14} aria-hidden="true" />{errors[name]}</p>}</div>;
  }

  return <BookingShell><div className="booking-page"><Breadcrumbs items={[{ label: "Advertise", href: "/advertise" }, { label: format.name, href: format.path }, { label: "Book" }]} />
    <header className="booking-hero"><span className="advertising-pill"><Icon size={15} aria-hidden="true" /> {format.name.toUpperCase()} / CAMPAIGN BOOKING</span><h1>Let’s make a little space<span>.</span></h1><p>Prepare your {format.name} campaign in four simple steps. {process.env.NEXT_PUBLIC_SUPABASE_URL ? "A reservation is confirmed only by the server, and a campaign is activated only after verified payment." : "Nothing is reserved or activated in this frontend."}</p></header>
    <ol className="booking-progress" aria-label="Booking progress">{steps.map((label, index) => <li className={index === step ? "current" : index < step ? "complete" : ""} key={label} aria-current={index === step ? "step" : undefined}>{index < step ? <button type="button" onClick={() => move(index)} aria-label={`Back to ${label}`}><span>{<Check size={15} aria-hidden="true" />}</span><b>{label}</b></button> : <div><span>{index + 1}</span><b>{label}</b></div>}{index < steps.length - 1 && <ChevronRight size={16} aria-hidden="true" />}</li>)}</ol>
    <div className="booking-layout"><section className="booking-panel"><div className="booking-step-heading"><span className="eyebrow">STEP {step + 1} OF 4</span><h2 ref={heading} tabIndex={-1}>{steps[step]}<span>.</span></h2><p>{step === 0 ? "Choose your format and see what is known about availability." : step === 1 ? (process.env.NEXT_PUBLIC_SUPABASE_URL ? "Tell us what to show. Your details are sent securely only when you continue to checkout." : "Tell us what to show. Your details stay in this browser until a backend is connected.") : step === 2 ? "This is how your creative would look. It is a preview, not a live campaign." : "Double-check everything before continuing to Dodo checkout."}</p></div>
      <form ref={form} onSubmit={submit} noValidate>
        {step === 0 && <div className="booking-format-step"><div className="booking-format-options" aria-label="Advertising format"><div className="booking-format-option selected"><span className="pricing-icon"><Icon size={25} aria-hidden="true" /></span><div><strong>{format.name}</strong><span>{format.priceLabel} / campaign</span></div><span className="booking-selected"><Check size={18} aria-hidden="true" /><span className="sr-only">Selected</span></span></div><Link className="booking-format-option" href={type === "sidebar" ? "/book/spotlight" : "/book/sidebar"}><span className="pricing-icon">{type === "sidebar" ? <Sparkles size={25} aria-hidden="true" /> : <Megaphone size={25} aria-hidden="true" />}</span><div><strong>{type === "sidebar" ? "Spotlight" : "Sidebar"}</strong><span>{advertisingPriceLabel(type === "sidebar" ? "spotlight" : "sidebar")} / campaign</span></div><ArrowRight size={18} aria-hidden="true" /></Link></div><AvailabilityStatus type={type} />{type === "spotlight" && <fieldset className="booking-positions"><legend>Position preference <span>(not a reservation)</span></legend><label><input type="radio" name="position" value="automatic" checked={position === "automatic"} onChange={() => setPosition("automatic")} />Automatic allocation preference</label><div>{[1, 2, 3].map((number) => <label key={number} className="position-unavailable"><input type="radio" name="position" value={number} disabled />Position {number}<small>Not confirmed</small></label>)}</div><p>Specific positions are not selectable until the backend confirms availability. Automatic allocation is a preference only.</p></fieldset>}<p className="booking-info"><Info size={17} aria-hidden="true" />You can continue to prepare a draft. Availability must be confirmed before a real booking can be completed.</p></div>}
        {step === 1 && <div className="booking-fields"><div className="booking-field-grid">{field("brand", { placeholder: "e.g. Your product name", maxLength: 60 })}{field("headline", { placeholder: "A short, clear introduction", maxLength: 70 })}{field("description", { placeholder: "What does your product do?", hint: "10–160 characters. Keep it clear and useful.", maxLength: 160, multiline: true })}{field("website", { placeholder: "https://yourproduct.com", type: "url", hint: "Use a public product or brand website." })}{field("email", { placeholder: "you@example.com", type: "email", hint: "For campaign and billing contact only." })}</div><div className="booking-logo-field"><div><span className="booking-logo-icon"><ImagePlus size={25} aria-hidden="true" /></span><div><strong>Logo <span>(optional)</span></strong><p>PNG, JPG or WebP. Maximum 2 MB.</p>{logoFile && <p className="booking-file-name">{logoFile}</p>}</div></div><div><label className="button button-outline button-sm" htmlFor="booking-logo-upload"><Upload size={15} aria-hidden="true" />{logoFile ? "Change logo" : "Upload logo"}</label><input id="booking-logo-upload" className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} />{details.logoUrl && <button type="button" className="icon-button" aria-label="Remove logo" onClick={() => { setLogoFile(""); update("logoUrl", ""); }}><X size={17} /></button>}</div></div><div className="booking-logo-url">{field("logoUrl", { placeholder: "https://yourproduct.com/logo.png", hint: "Alternatively, provide a direct image URL. Nothing is uploaded to a server here." })}</div></div>}
        {step === 2 && <div className="booking-preview-step"><BookingPreview type={type} details={details} /><p className="booking-info"><Info size={17} aria-hidden="true" />Previews use your draft details only. No live inventory or advertiser record has been created.</p><button type="button" className="text-link" onClick={() => move(1)}>Edit advertiser details<ArrowRight size={15} aria-hidden="true" /></button></div>}
        {step === 3 && <div className="booking-review"><div className="booking-review-title"><h3>Your campaign</h3><button type="button" className="text-link" onClick={() => move(1)}>Edit details<ArrowRight size={15} aria-hidden="true" /></button></div><dl><div><dt>Format</dt><dd>{format.name}</dd></div><div><dt>Price</dt><dd>{format.priceLabel} / campaign</dd></div><div><dt>Billing</dt><dd>Monthly recurring subscription</dd></div><div><dt>Renewal</dt><dd>Renews monthly until canceled. Cancel before the next renewal to stop future charges.</dd></div><div><dt>Brand</dt><dd>{details.brand}</dd></div><div><dt>Headline</dt><dd>{details.headline}</dd></div><div><dt>Description</dt><dd>{details.description}</dd></div><div><dt>Website</dt><dd>{details.website}</dd></div><div><dt>Contact email</dt><dd>{details.email}</dd></div><div><dt>Logo</dt><dd>{details.logoUrl ? (logoFile || "Image URL provided") : "Not provided"}</dd></div>{type === "spotlight" && <div><dt>Position</dt><dd>{position === "automatic" ? "Automatic allocation preference only; not reserved" : "Not confirmed"}</dd></div>}</dl><p className="booking-info"><LockKeyhole size={17} aria-hidden="true" />{process.env.NEXT_PUBLIC_SUPABASE_URL ? "This page does not collect payment. Dodo must confirm checkout before any campaign is activated." : "Checkout is not connected. No payment is collected and no campaign is activated by this frontend."}</p>{feedback && <p className="form-feedback" role="status">{feedback}</p>}</div>}
        <div className="booking-actions"><div>{step > 0 ? <button type="button" className="button button-outline" onClick={() => move(step - 1)}><ArrowLeft size={16} aria-hidden="true" />Back</button> : <Link className="text-link" href={format.path}><ArrowLeft size={15} aria-hidden="true" />Back to {format.name}</Link>}</div><button type="submit" className="button button-primary">{step === 3 ? "Continue to Dodo checkout" : step === 0 ? "Continue to details" : step === 1 ? "Continue to preview" : "Continue to review"}<ArrowRight size={16} aria-hidden="true" /></button></div>
      </form>
    </section><aside className="booking-summary" aria-label="Booking summary"><div className="booking-summary-top"><span className="pricing-icon"><Icon size={24} aria-hidden="true" /></span><div><span className="eyebrow">YOUR FORMAT</span><h2>{format.name}<span>.</span></h2></div></div><p>{format.description}</p><div className="price"><span><strong>${format.price}</strong> USD / month</span></div><p className="advertising-per-campaign">Per campaign · monthly recurring subscription</p><ul><li><Check size={16} aria-hidden="true" />{type === "sidebar" ? "4 + 4 desktop cards and a mobile ticker" : "3 horizontal homepage banners"}</li><li><Check size={16} aria-hidden="true" />Separate pool; fair 5-second rotation</li><li><Check size={16} aria-hidden="true" />Never influences launch rankings</li></ul><div className="booking-summary-note"><Info size={17} aria-hidden="true" /><p>{process.env.NEXT_PUBLIC_SUPABASE_URL ? "Availability is checked by the server before checkout. No payment is collected by this page." : "Availability and checkout are not connected. No spots are shown as available; no payment is collected."}</p></div><Link className="text-link" href="/book/cancel">Cancel checkout<ArrowUpRight size={14} aria-hidden="true" /></Link></aside></div>
  </div></BookingShell>;
}
