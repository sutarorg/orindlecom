import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import { Brand } from "@/components/brand";
import { SITE } from "@/lib/config";

export function PublicFooter() {
  return <footer className="public-footer">
    <div className="footer-inner">
      <div className="footer-top">
        <div className="footer-brand"><Brand /><p>A little corner of the internet for big ideas. Discover independent products and the people building them.</p><Link href="/#submit" className="button button-primary button-sm">Launch your product<ArrowUpRight size={15} /></Link></div>
        <div className="footer-column"><h3>Categories</h3><Link href="/categories/ai-productivity">AI Productivity</Link><Link href="/categories/ai-coding">AI Coding</Link><Link href="/categories/ai-agents">AI Agents & Automation</Link><Link href="/categories/developer-tools">Developer Products</Link><Link href="/categories/ai-marketing">AI Marketing & SEO</Link><Link href="/categories">All categories <ArrowUpRight size={12} /></Link></div>
        <div className="footer-column"><h3>Browse by</h3><Link href="/launches?sort=newest">Newest launches</Link><Link href="/launches?sort=popular">Popular this week</Link><Link href="/launches?pricing=free">Free products</Link><Link href="/launches?pricing=open-source">Open source</Link><Link href="/launches?pricing=freemium">Freemium</Link></div>
        <div className="footer-column"><h3>ORINDLE</h3><Link href="/launches">Leaderboards</Link><Link href="/founders">Founders</Link><Link href="/guides">Guides</Link><Link href="/advertise">Advertise</Link><Link href="/pricing">Pricing</Link><Link href="/about">About</Link><Link href="/faq">FAQ</Link><Link href="/contact">Contact</Link></div>
        <div className="footer-column footer-note"><h3>Made for makers.</h3><p>Small teams. Independent ideas. Products worth discovering.</p><a href={`mailto:${SITE.email}`}>Say hello <ArrowUpRight size={13} /></a><span className="footer-heart"><Heart size={15} />Built with a little heart.</span></div>
      </div>
      <div className="footer-bottom"><p>© {new Date().getUTCFullYear()} ORINDLE. A home for what you build.</p><nav aria-label="Legal"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/cookies">Cookies</Link><Link href="/refunds">Refunds</Link><Link href="/newsletter/unsubscribe">Unsubscribe</Link></nav></div>
    </div>
  </footer>;
}
