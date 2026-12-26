import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DirectoryFilters } from "@/components/directory-filters";
import { ProductRow } from "@/components/product-row";
import { WeekSelector } from "@/components/week-selector";
import { EmptyState } from "@/components/empty-state";
import { publicService } from "@/lib/server/public";
import { getLaunchWeek, getRecentWeeks } from "@/lib/weeks";
import { productPageNumber } from "@/lib/product-query";
import type { PricingType, SortOrder } from "@/lib/types";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Weekly launches", description: "Discover independent SaaS and AI products. Browse weekly launches, search categories and explore what makers are building.", alternates: { canonical: absoluteUrl("/launches") } };

export default async function Launches({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params: Record<string, string | string[] | undefined> = process.env.GITHUB_PAGES === "true" ? {} : await searchParams;
  const value = (key: string) => typeof params[key] === "string" ? params[key] as string : undefined;
  const query = { search: value("q") ?? value("search"), category: value("category"), sort: (value("sort") ?? "popular") as SortOrder, week: value("week"), pricing: value("pricing") as PricingType | undefined, page: productPageNumber(Number(value("page") ?? 1)) };
  const data = await publicService.listProducts(query);
  const weeks = getRecentWeeks();
  const selected = weeks.find((week) => week.id === query.week) ?? getLaunchWeek();
  return <PublicShell><div className="inner-page"><Breadcrumbs items={[{ label: "Launches" }]} /><header className="page-heading"><div><span className="eyebrow">THE COMMUNITY LAUNCH BOARD</span><h1>Good products. New discoveries<span>.</span></h1><p>Explore what independent makers are building. Ranked by real votes, never by ad spend.</p></div><Link href="/#submit" className="button button-primary">Launch your product<ArrowUpRight size={16} /></Link></header><DirectoryFilters query={query} /><div className="directory-summary"><span><strong>{data.total}</strong> {data.total === 1 ? "product" : "products"}{query.search ? ` matching “${query.search}”` : " published"}</span><WeekSelector weeks={weeks} selected={selected.id} count={data.total} basePath="/launches" query={Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)]))} /></div><div className="launch-board">{data.products.length ? <ol className="launch-list">{data.products.map((product, index) => <ProductRow key={product.id} product={product} rank={index + 1} highlighted={index < 3} />)}</ol> : <EmptyState title={query.search ? "No products match your search" : "A fresh board. A place for your idea."} description={query.search ? "Try a different search or clear your filters. Only published products appear here." : "No products have been published for this selection yet. Launch yours for free and start something good."} action={query.search ? "Clear filters" : "Launch your product"} href={query.search ? "/launches" : "/#submit"} />}</div>{data.hasMore && <Link className="button button-outline load-more" href={`/launches?${new URLSearchParams({ ...Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)])), page: String(data.page + 1) }).toString()}`}>Load more products</Link>}</div></PublicShell>;
}
