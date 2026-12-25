"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { SITE } from "@/lib/config";

export function ContactEmail() { const [copied, setCopied] = useState(false); const [message, setMessage] = useState(""); return <div className="contact-email"><a href={`mailto:${SITE.email}`}>{SITE.email}</a><button className="icon-button" aria-label="Copy contact email" onClick={async () => { try { await navigator.clipboard.writeText(SITE.email); setCopied(true); } catch { setCopied(false); setMessage("Copy isn't available here. Select the email address to copy it."); } }}>{copied ? <Check size={18} /> : <Copy size={18} />}</button>{(copied || message) && <span role="status">{copied ? "Copied" : message}</span>}</div>; }
