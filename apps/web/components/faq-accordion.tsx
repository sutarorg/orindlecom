"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function FaqAccordion({ items }: { items: readonly { id: string; question: string; answer: string }[] }) {
  const [open, setOpen] = useState<string[]>([]);
  return <div className="faq-list">{items.map((item) => { const expanded = open.includes(item.id); return <div className={`faq-item ${expanded ? "faq-open" : ""}`} key={item.id}><h3><button type="button" id={`faq-${item.id}`} aria-expanded={expanded} aria-controls={`answer-${item.id}`} onClick={() => setOpen(current => current.includes(item.id) ? current.filter(id => id !== item.id) : [...current,item.id])}>{item.question}<ChevronDown size={20} strokeWidth={2} aria-hidden="true" /></button></h3><div id={`answer-${item.id}`} role="group" aria-labelledby={`faq-${item.id}`} hidden={!expanded}><p>{item.answer}</p></div></div>; })}</div>;
}
