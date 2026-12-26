import type { Metadata } from "next";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CategoryChip } from "@/components/category-chip";
import { categories } from "@/lib/config";
import { publicService } from "@/lib/server/public";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Browse categories", description: "Explore independent products by category, from AI tools to developer products and everyday productivity.", alternates: { canonical: absoluteUrl("/categories") } };

export default async function Categories() {
  const counts = await publicService.getCategoryCounts();
  return <PublicShell><div className="inner-page"><Breadcrumbs items={[{ label: "Categories" }]} /><header className="page-heading"><div><span className="eyebrow">FIND YOUR NEXT FAVORITE</span><h1>A category for every good idea<span>.</span></h1><p>Browse independent products by what they help you do.</p></div></header><div className="category-index">{categories.map((category) => <article key={category.slug}><CategoryChip category={category} count={counts[category.slug] ?? 0} /><p>{category.description}</p></article>)}</div></div></PublicShell>;
}
