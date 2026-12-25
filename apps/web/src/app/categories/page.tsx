import type { Metadata } from "next";
import Link from "next/link";

import { categories } from "@orindle/shared";

import { PublicShell } from "@/components/layout/public-shell";
import { CategoryGrid } from "@/components/home/category-grid";
import { PageContainer } from "@/components/shared/section-heading";
import { getCategoryCounts } from "@/features/products/service";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse ORINDLE's eleven curated categories — from AI tools and developer infrastructure to design, finance and no-code.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const counts = await getCategoryCounts();
  const cards = categories.map((category) => ({
    ...category,
    productCount: counts[category.slug] ?? 0,
  }));

  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <header className="space-y-1.5">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
            <Link
              href="/"
              className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Home
            </Link>
            <span aria-hidden="true"> / </span>
            <span className="text-foreground">Categories</span>
          </nav>
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Categories
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            Eleven curated categories keep discovery focused. Every category has
            its own editorial description and a live product count.
          </p>
        </header>

        <div className="mt-8">
          <CategoryGrid categories={cards} />
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Looking for something specific?{" "}
          <Link
            href="/launches"
            className="font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Search all launches
          </Link>{" "}
          or{" "}
          <Link
            href="/submit"
            className="font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            publish your product
          </Link>
          .
        </p>
      </PageContainer>
    </PublicShell>
  );
}
