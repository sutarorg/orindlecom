import { SITE } from "@/lib/config";

export type NewsletterEmail = { title: string; intro: string; items?: { title: string; description: string; href: string }[]; unsubscribeUrl: string; oneClickUrl?: string; postalAddress?: string };

function escapeHtml(value: string): string { return value.replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]!)); }

function safeLink(value: string): string { const parsed = new URL(value, SITE.url); if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("Email links must use HTTP(S)."); return parsed.href; }

/** Server-side, non-sending newsletter renderer; Prompt 07 must provide an opaque unsubscribe URL. */
export function renderNewsletterEmail(email: NewsletterEmail): { subject: string; html: string; text: string; headers: Record<string,string> } {
  if (!email.unsubscribeUrl) throw new Error("An opaque unsubscribe link is required.");
  const unsubscribe = safeLink(email.unsubscribeUrl);
  const parsed = new URL(unsubscribe);
  const oneClick = email.oneClickUrl ? safeLink(email.oneClickUrl) : unsubscribe;
  const oneClickParsed = new URL(oneClick);
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.searchParams.has("email") || /@/.test(decodeURIComponent(parsed.pathname + parsed.search + parsed.hash))) throw new Error("Unsubscribe must use HTTPS and an opaque token; email addresses must not be put in URLs.");
  if (oneClickParsed.protocol !== "https:" || oneClickParsed.username || oneClickParsed.password || oneClickParsed.searchParams.has("email") || /@/.test(decodeURIComponent(oneClickParsed.pathname + oneClickParsed.search + oneClickParsed.hash))) throw new Error("One-click unsubscribe must use HTTPS and an opaque token.");
  const title = escapeHtml(email.title), intro = escapeHtml(email.intro);
  const items = email.items ?? [];
  const blocks = items.map(item => `<tr><td style="padding:16px 0;border-bottom:1px solid #D0C8AB;"><strong style="color:#171614;font-size:16px;">${escapeHtml(item.title)}</strong><p style="margin:8px 0;color:#5D594E;line-height:1.6;">${escapeHtml(item.description)}</p><a href="${escapeHtml(safeLink(item.href))}" style="display:inline-block;background:#FFEEA2;color:#171614;text-decoration:none;border:2px solid #171614;border-radius:6px;padding:9px 14px;font-weight:bold;">Read more →</a></td></tr>`).join("");
  const postal = email.postalAddress ? `<p style="margin:8px 0;">${escapeHtml(email.postalAddress)}</p>` : "";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="margin:0;padding:24px 12px;background:#FFF8DD;font-family:Arial,sans-serif;color:#171614;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background:#FFFFFF;border:2px solid #171614;border-radius:8px;"><tr><td style="padding:28px 30px;"><p style="margin:0 0 20px;font-size:19px;font-weight:bold;">orindle<span style="color:#5D594E;">.</span></p><h1 style="margin:0 0 14px;font-size:28px;line-height:1.2;">${title}</h1><p style="margin:0;color:#5D594E;line-height:1.65;">${intro}</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${blocks}</table><p style="margin:25px 0 0;color:#5D594E;font-size:13px;line-height:1.6;">You’re receiving this because you opted in to ORINDLE emails. <a href="${escapeHtml(unsubscribe)}" style="color:#171614;">Unsubscribe</a> · <a href="${escapeHtml(safeLink(new URL("/privacy", SITE.url).href))}" style="color:#171614;">Privacy</a></p>${postal}<p style="margin:8px 0 0;color:#5D594E;font-size:13px;">A little corner of the internet for big ideas.</p></td></tr></table></td></tr></table></body></html>`;
  const text = ["ORINDLE", "", email.title, "", email.intro, "", ...items.flatMap(item => [item.title, item.description, safeLink(item.href), ""]), "You’re receiving this because you opted in to ORINDLE emails.", ...(email.postalAddress ? [email.postalAddress] : []), `Unsubscribe: ${unsubscribe}`, `Privacy: ${safeLink(new URL("/privacy", SITE.url).href)}`].join("\n");
  return { subject: email.title, html, text, headers: { "List-Unsubscribe": `<${oneClick}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } };
}
