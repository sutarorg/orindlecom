import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { categories, getCategoryBySlug, launchesQuerySchema } from "@orindle/shared";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { ProductCard } from "@/components/product/product-card";
import { LaunchFilters } from "@/components/product/launch-filters";
import { LaunchTabs, type SortMode } from "@/components/product/launch-tabs";
import { Pagination } from "@/components/product/pagination";
import { EmptyState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import { getCategoryProducts } from "@/features/products/service";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return { title: `Category not found` };
  return {
    title: category.name,
    description: category.description,
    alternates: { canonical: `/categories/${category.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const raw = await searchParams;
  const query = launchesQuerySchema.parse({
    q: firstValue(raw.q),
    pricing: firstValue(raw.pricing),
    platform: firstValue(raw.platform),
    sort: firstValue(raw.sort),
    page: firstValue(raw.page),
    perPage: firstValue(raw.perPage),
  });

  const result = await getCategoryProducts(category.slug, query);
  const sort = query.sort as SortMode;
  const shareParams = {
    q: query.q,
    pricing: query.pricing,
    platform: query.platform,
    sort: query.sort === "newest" ? undefined : query.sort,
  };

  const related = categories
    .filter((item) => item.slug !== category.slug)
    .slice(0, 4);

  return (
    <PublicShell>
      <PageContainer className="py-6 md:py-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Categories", href: "/categories" },
            { label: category.name },
          ]}
        />

        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            {category.name}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
            {category.description}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatNumber(result.total)} published product
            {result.total === 1 ? "" : "s"}
          </p>
        </header>

        <div className="mt-6 space-y-4">
          <LaunchFilters
            defaultValue={query.q}
            defaultPricing={query.pricing}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <LaunchTabs
              active={sort}
              basePath={`/categories/${category.slug}`}
              params={shareParams}
            />
            <p className="text-xs text-muted-foreground">
              Page {result.page} of {Math.max(result.totalPages, 1)}
            </p>
          </div>
        </div>

        <div className="mt-6">
          {result.items.length === 0 ? (
            <EmptyState
              icon="search"
              title={
                result.total === 0
                  ? `Nothing published in ${category.name} yet`
                  : "No products match these filters"
              }
              description={
                result.total === 0
                  ? "Be the first to launch a product in this category — publishing is free and instant."
                  : "Try a different search term or pricing type."
              }
              action={
                <Button asChild>
                  <Link href="/submit">Submit a product</Link>
                </Button>
              }
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {result.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>

        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          basePath={`/categories/${category.slug}`}
          params={shareParams}
        />

        <section aria-labelledby="related-categories" className="mt-10">
          <h2
            id="related-categories"
            className="mb-3 text-lg font-bold tracking-tight text-foreground"
          >
            Related categories
          </h2>
          <div className="flex flex-wrap gap-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/categories/${item.slug}`}
                className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </section>
      </PageContainer>
    </PublicShell>
  );
}
