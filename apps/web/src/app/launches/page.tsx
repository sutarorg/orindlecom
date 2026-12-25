import type { Metadata } from "next";
import { Suspense } from "react";

import { launchesQuerySchema, LISTING_DEFAULTS, type LaunchesQuery } from "@orindle/shared";

import { PublicShell } from "@/components/layout/public-shell";
import { ProductCard } from "@/components/product/product-card";
import { LaunchFilters } from "@/components/product/launch-filters";
import { LaunchTabs, type SortMode } from "@/components/product/launch-tabs";
import { Pagination } from "@/components/product/pagination";
import { EmptyState, SkeletonRow } from "@/components/shared/states";
import { formatNumber } from "@/lib/format";
import { listProducts } from "@/features/products/service";

export const metadata: Metadata = {
  title: "Launches",
  description:
    "Browse every SaaS and AI product published on ORINDLE. Filter by category, pricing and platform, and sort by newest, popular or trending.",
  alternates: { canonical: "/launches" },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Data-driven grid inside its own Suspense boundary so client-side navigation
 * shows skeletons. A route-level loading.tsx is deliberately avoided: in
 * Next 16 it intercepts `notFound()` and turns unknown product slugs into
 * soft-404s (HTTP 200), which is wrong for SEO.
 */
async function LaunchGrid({ query }: { query: LaunchesQuery }) {
  const result = await listProducts(query);
  const shareParams = {
    q: query.q,
    category: query.category,
    pricing: query.pricing,
    platform: query.platform,
    sort: query.sort === "newest" ? undefined : query.sort,
  };

  return (
    <>
      <p className="text-xs text-muted-foreground">
        {formatNumber(result.total)} product{result.total === 1 ? "" : "s"} published
      </p>

      <div className="mt-4">
        {result.items.length === 0 ? (
          <EmptyState
            icon="search"
            title="No products match these filters"
            description="Try a different search term, category or pricing type — or be the first to publish in this space."
            action={
              <a
                href="/submit"
                className="text-sm font-medium text-foreground underline underline-offset-4"
              >
                Launch your product
              </a>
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
        basePath="/launches"
        params={shareParams}
      />

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Showing {result.items.length} of {formatNumber(result.total)} products ·{" "}
        {LISTING_DEFAULTS.perPage} per page
      </p>
    </>
  );
}

function GridSkeleton() {
  return (
    <div className="mt-4 space-y-3" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <SkeletonRow key={index} />
      ))}
    </div>
  );
}

export default async function LaunchesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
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
  const shareParams = {
    q: query.q,
    category: query.category,
    pricing: query.pricing,
    platform: query.platform,
    sort: query.sort === "newest" ? undefined : query.sort,
  };

  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-[1120px] px-4 py-8 md:px-6 md:py-10">
        <header className="space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Launches
          </h1>
          <p className="text-sm text-muted-foreground md:text-base">
            Every SaaS and AI product published on ORINDLE.
          </p>
        </header>

        <div className="mt-6 space-y-4">
          <LaunchFilters
            defaultValue={query.q}
            defaultCategory={query.category}
            defaultPricing={query.pricing}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <LaunchTabs active={sort} basePath="/launches" params={shareParams} />
          </div>
        </div>

        <div className="mt-6">
          <Suspense fallback={<GridSkeleton />}>
            <LaunchGrid query={query} />
          </Suspense>
        </div>
      </div>
    </PublicShell>
  );
}
