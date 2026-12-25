import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { categories } from "@orindle/shared";
import { siteConfig } from "@/config/site";

import { PublicShell } from "@/components/layout/public-shell";
import { Hero } from "@/components/home/hero";
import { CategoryGrid } from "@/components/home/category-grid";
import { NewsletterSignup } from "@/components/home/newsletter-signup";
import { SpotlightRow } from "@/components/ads/spotlight-row";
import { ProductCard, ProductRankRow } from "@/components/product/product-card";
import { LaunchTabs, type SortMode } from "@/components/product/launch-tabs";
import { FirstLaunchState, EmptyState } from "@/components/shared/states";
import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { getCategoryCounts, getTopProducts, listProducts } from "@/features/products/service";
import { listGuides } from "@/features/guides/service";
import { launchesQuerySchema } from "@orindle/shared";

export const metadata: Metadata = {
  title: `${siteConfig.name} — ${siteConfig.tagline}`,
  description:
    "ORINDLE is a discovery marketplace for SaaS and AI products. Publish free and instantly, then get discovered through rankings, categories and honest community feedback.",
  alternates: { canonical: "/" },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;
  const query = launchesQuerySchema.parse({
    q: firstValue(raw.q),
    category: firstValue(raw.category),
    pricing: firstValue(raw.pricing),
    platform: firstValue(raw.platform),
    sort: firstValue(raw.sort),
    page: firstValue(raw.page),
    perPage: firstValue(raw.perPage),
  });
  const sort = query.sort as SortMode;

  const [topProducts, weekly, categoryCounts, guides] = await Promise.all([
    getTopProducts(3),
    listProducts({ ...query, page: 1, perPage: 6 }),
    getCategoryCounts(),
    listGuides(),
  ]);

  const categoryCards = categories.map((category) => ({
    ...category,
    productCount: categoryCounts[category.slug] ?? 0,
  }));

  return (
    <PublicShell>
      <Hero />

      <div className="mx-auto w-full max-w-[1120px] px-4 md:px-6">
        {/* Top 3 launches — real ranked products, honest empty state. */}
        <section aria-labelledby="top-launches-heading" className="py-10">
          <SectionHeading
            id="top-launches-heading"
            title="Top launches"
            description="Ranked by community upvotes over the last 7 days."
            action={{ label: "All launches", href: "/launches" }}
          />
          {topProducts.length === 0 ? (
            <FirstLaunchState />
          ) : (
            <ol className="grid gap-3 md:grid-cols-3">
              {topProducts.map((product, index) => (
                <ProductRankRow key={product.id} product={product} rank={index + 1} />
              ))}
            </ol>
          )}
        </section>

        {/* Exactly three Spotlight positions, immediately below the top 3. */}
        <SpotlightRow />

        {/* Weekly/latest list with defined sort semantics. */}
        <section aria-labelledby="browse-heading" className="py-10">
          <SectionHeading
            id="browse-heading"
            title="Browse launches"
            description="Filter the directory or switch between real ranking modes."
            action={{ label: "Open directory", href: "/launches" }}
          />
          <LaunchTabs
            active={sort}
            basePath="/"
            params={{ q: query.q, category: query.category, pricing: query.pricing }}
            className="mb-4"
          />

          {weekly.items.length === 0 ? (
            <EmptyState
              icon="search"
              title={
                weekly.total === 0
                  ? "No launches match these filters"
                  : "Nothing published yet"
              }
              description={
                weekly.total === 0
                  ? "Try clearing the search or choosing a different category."
                  : "Be the first to publish a product on ORINDLE."
              }
              action={
                weekly.total === 0 ? (
                  <Link
                    href="/"
                    className="text-sm font-medium text-foreground underline underline-offset-4"
                  >
                    Clear filters
                  </Link>
                ) : (
                  <Link
                    href="/submit"
                    className="text-sm font-medium text-foreground underline underline-offset-4"
                  >
                    Launch your product
                  </Link>
                )
              }
            />
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {weekly.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        {/* Browse by category — approved taxonomy, real counts. */}
        <section aria-labelledby="categories-heading" className="py-10">
          <SectionHeading
            id="categories-heading"
            title="Browse by category"
            description="Eleven curated categories — no uncategorized pile."
            action={{ label: "All categories", href: "/categories" }}
          />
          <CategoryGrid categories={categoryCards} />
        </section>

        {/* Guides — only rendered when real editorial content exists. */}
        {guides.length > 0 ? (
          <section aria-labelledby="guides-heading" className="py-10">
            <SectionHeading
              id="guides-heading"
              title="Guides"
              description="Practical playbooks for launching and growing a product."
              action={{ label: "All guides", href: "/guides" }}
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((guide) => (
                <Card key={guide.slug} className="flex flex-col gap-2 p-4">
                  <h3 className="text-sm font-semibold text-foreground">
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {guide.title}
                    </Link>
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {guide.excerpt}
                  </p>
                  <p className="mt-auto pt-2 text-[11px] text-muted-foreground">
                    {formatDate(guide.publishedAt)} · {guide.readingMinutes} min read
                  </p>
                </Card>
              ))}
            </div>
          </section>
        ) : null}

        {/* Newsletter */}
        <section aria-labelledby="newsletter-heading" className="py-10">
          <SectionHeading
            id="newsletter-heading"
            title="Stay in the loop"
            description="New launches and practical guides, once a week."
          />
          <Card className="p-5">
            <NewsletterSignup />
          </Card>
        </section>

        {/* Mission / founder section — real owner contact only. */}
        <section aria-labelledby="mission-heading" className="pb-10">
          <SectionHeading id="mission-heading" title="Our mission" />
          <Card className="space-y-3 p-6">
            <Sparkles className="size-5 text-foreground" aria-hidden="true" />
            <p className="max-w-2xl text-sm leading-relaxed text-foreground md:text-base">
              ORINDLE exists so a great product never loses because nobody
              found it. Publishing is free and instant, discovery is earned
              through real community signals, and advertising stays clearly
              separated from what gets ranked.
            </p>
            <p className="text-sm text-muted-foreground">
              Built and run by the ORINDLE team. Talk to us at{" "}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {siteConfig.contactEmail}
              </a>
              .
            </p>
            <Link
              href="/about"
              className="inline-flex items-center gap-1 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              More about ORINDLE
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Card>
        </section>
      </div>
    </PublicShell>
  );
}
