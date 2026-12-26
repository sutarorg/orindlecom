import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { Hero } from "@/components/hero";
import { LaunchBoard } from "@/components/launch-board";
import { GuideRow } from "@/components/guide-row";
import { CategoryChip } from "@/components/category-chip";
import { NewsletterPanel } from "@/components/newsletter-panel";
import { FounderIntro } from "@/components/founder-intro";
import { categories } from "@/lib/config";
import { guides } from "@/content/guides";
import { publicService } from "@/lib/server/public";
import { absoluteUrl } from "@/lib/paths";
import { getLaunchWeek } from "@/lib/weeks";

export const metadata: Metadata = { alternates: { canonical: absoluteUrl("/") } };

export default async function Home({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const week = process.env.GITHUB_PAGES === "true" ? undefined : (await searchParams).week;
  const data = await publicService.listProducts({ week: week ?? getLaunchWeek().id });
  const categoryCounts = await publicService.getCategoryCounts();
  return <PublicShell>
    <Hero />
    <Suspense fallback={<LoadingSkeleton />}><LaunchBoard products={data.products} weekId={week} homepage /></Suspense>
    <section className="guides-section" aria-labelledby="guides-heading"><div className="section-heading"><h2 id="guides-heading">Guides<span className="heading-dot">.</span></h2><Link href="/guides" className="text-link">All guides<ArrowRight size={14} /></Link></div><ul className="guides-grid">{guides.map((guide) => <GuideRow key={guide.slug} guide={guide} />)}</ul></section>
    <section className="categories-section" aria-labelledby="categories-heading"><div className="section-heading"><h2 id="categories-heading">Browse by category<span className="heading-dot">.</span></h2><Link href="/categories" className="text-link">All categories<ArrowRight size={14} /></Link></div><div className="category-chips">{categories.map((category) => <CategoryChip key={category.slug} category={category} count={categoryCounts[category.slug] ?? 0} />)}</div></section>
    <NewsletterPanel />
    <FounderIntro />
  </PublicShell>;
}
