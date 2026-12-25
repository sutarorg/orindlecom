import Link from "next/link";

import { siteConfig } from "@/config/site";
import { BrandMark } from "@/components/layout/public-header";
import { categories } from "@orindle/shared";

/**
 * Public footer — inside the central column. Every link targets a real
 * route (or an honest shell completed by a later prompt); no dead links.
 */
export function PublicFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto w-full max-w-[1120px] px-4 py-10 md:px-6 md:py-12">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="space-y-3">
            <BrandMark />
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              {siteConfig.tagline} A discovery marketplace for SaaS and AI
              products. Publishing is free; advertising is separate.
            </p>
            <p className="text-sm text-muted-foreground">
              Questions?{" "}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {siteConfig.contactEmail}
              </a>
            </p>
          </div>

          <nav aria-label="Discover" className="space-y-3">
            <p className="text-sm font-semibold text-foreground">Discover</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><FooterLink href="/launches">All launches</FooterLink></li>
              <li><FooterLink href="/categories">Categories</FooterLink></li>
              <li><FooterLink href="/guides">Guides</FooterLink></li>
              <li><FooterLink href="/founders">Founders</FooterLink></li>
            </ul>
          </nav>

          <nav aria-label="Advertise" className="space-y-3">
            <p className="text-sm font-semibold text-foreground">Advertise</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><FooterLink href="/advertise">Advertising options</FooterLink></li>
              <li><FooterLink href="/advertise/sidebar">Sidebar — $99/month</FooterLink></li>
              <li><FooterLink href="/advertise/spotlight">Spotlight — $299/month</FooterLink></li>
              <li><FooterLink href="/pricing">Pricing</FooterLink></li>
            </ul>
          </nav>

          <nav aria-label="Company" className="space-y-3">
            <p className="text-sm font-semibold text-foreground">Company</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><FooterLink href="/about">About</FooterLink></li>
              <li><FooterLink href="/contact">Contact</FooterLink></li>
              <li><FooterLink href="/faq">FAQ</FooterLink></li>
              <li><FooterLink href="/privacy">Privacy</FooterLink></li>
              <li><FooterLink href="/terms">Terms</FooterLink></li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 border-t border-border pt-6">
          <p className="text-xs text-muted-foreground">
            Popular categories:{" "}
            {categories.slice(0, 6).map((category, index) => (
              <span key={category.slug}>
                {index > 0 ? " · " : ""}
                <Link
                  href={`/categories/${category.slug}`}
                  className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {category.name}
                </Link>
              </span>
            ))}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            © {year} {siteConfig.name}. {siteConfig.tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </Link>
  );
}
