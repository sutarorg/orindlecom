import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DirectoryFilters } from "@/components/directory-filters";
import { EmptyState } from "@/components/empty-state";
import { ProductRow } from "@/components/product-row";
import { CategoryChip } from "@/components/category-chip";
import { categories } from "@/lib/config";
import { publicService } from "@/lib/server/public";
import type { PricingType, SortOrder } from "@/lib/types";
import { absoluteUrl } from "@/lib/paths";

export const dynamicParams = false;

export function generateStaticParams() { return categories.map((category) => ({ slug: category.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  return { title: category?.name ?? "Category not found", description: category?.description, alternates: category ? { canonical: absoluteUrl(`/categories/${slug}`) } : undefined };
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();
  const paramsQuery: Record<string, string | string[] | undefined> = process.env.GITHUB_PAGES === "true" ? {} : await searchParams;
  const value = (key: string) => typeof paramsQuery[key] === "string" ? paramsQuery[key] as string : undefined;
  const query = { search: value("q") ?? value("search"), category: slug, sort: (value("sort") ?? "popular") as SortOrder, pricing: value("pricing") as PricingType | undefined };
  const data = await publicService.listProducts(query);
  return <PublicShell><div className="inner-page"><Breadcrumbs items={[{ label: "Categories", href: "/categories" }, { label: category.name }]} /><header className="page-heading"><div><span className="eyebrow">EXPLORE THE DIRECTORY</span><h1>{category.name}<span>.</span></h1><p>{category.description}</p></div><span className="count-pill">{data.total} products</span></header><DirectoryFilters query={query} basePath={`/categories/${slug}`} hideCategory /><div className="launch-board">{data.products.length ? <ol className="launch-list">{data.products.map((product, index) => <ProductRow key={product.id} product={product} rank={index + 1} />)}</ol> : <EmptyState title="No products in this category yet" description="No published products are in this category yet. Makers can submit their products for free." action="Launch a product" />}</div><section className="related-categories"><h2>Keep exploring</h2><div className="category-chips">{categories.filter((item) => item.slug !== slug).slice(0, 8).map((item) => <CategoryChip key={item.slug} category={item} />)}</div></section></div></PublicShell>;
}
