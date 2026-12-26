import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SupportToc } from "@/components/supporting-ui";
import { getGuideArtwork, getGuideSectionId, guideCategories, guides } from "@/content/guides";
import { categories } from "@/lib/config";
import { absoluteUrl } from "@/lib/paths";

export const dynamicParams = false;

export function generateStaticParams() { return guides.map((guide) => ({ slug: guide.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  const artwork = guide ? getGuideArtwork(guide.slug) : null;
  return { title: guide?.title ?? "Guide not found", description: guide?.description, alternates: guide ? { canonical: absoluteUrl(`/guides/${slug}`) } : undefined, openGraph: artwork ? { images: [{ url: artwork.src, width: 1280, height: 720, alt: artwork.alt }] } : undefined, twitter: artwork ? { card: "summary_large_image", images: [artwork.src] } : undefined };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) notFound();
  const relatedCategories = (guideCategories[guide.slug] ?? []).map(value => categories.find(category => category.slug === value)).filter(category => category !== undefined);
  return <PublicShell><article className="inner-page guide-detail"><Breadcrumbs items={[{ label: "Guides", href: "/guides" }, { label: guide.title }]} /><header className="page-heading guide-page-heading"><div><span className="eyebrow"><BookOpen size={15} aria-hidden="true"/>ORINDLE MAKER GUIDE · {guide.minutes} MIN READ</span><h1>{guide.title}<span>.</span></h1><p>{guide.description}</p><div className="guide-byline"><span>By <strong>ORINDLE editorial</strong></span>{guide.publishedAt ? <time dateTime={guide.publishedAt}>Published {guide.publishedAt}</time> : <span>Publication date not recorded</span>}{guide.updatedAt && <time dateTime={guide.updatedAt}>Updated {guide.updatedAt}</time>}</div></div></header>{guide.sections.length >= 4 && <SupportToc title="In this guide" items={guide.sections.map(section => ({id:getGuideSectionId(section.heading),label:section.heading}))}/>}<div className="guide-body">{guide.sections.map(section => <section key={section.heading} id={getGuideSectionId(section.heading)}><h2>{section.heading}</h2>{section.paragraphs.map(paragraph => <p key={paragraph.slice(0,30)}>{paragraph}</p>)}</section>)}</div><div className="guide-cta"><h2>Ready to share what you&apos;ve built?</h2><p>Product submission is free. Your next launch starts with a simple link.</p><Link className="button button-primary" href="/#submit">Launch your product<ArrowUpRight size={16} aria-hidden="true"/></Link></div>{relatedCategories.length > 0 && <section className="related-categories guide-categories"><h2>Explore related categories</h2><div>{relatedCategories.map(category => <Link className="category-chip" href={`/categories/${category.slug}`} key={category.slug}>{category.name}<ArrowRight size={14} aria-hidden="true"/></Link>)}</div></section>}<section className="related-guides"><h2>Keep reading</h2>{guides.filter(item => item.slug !== slug).slice(0,3).map(item => <Link href={`/guides/${item.slug}`} key={item.slug}>{item.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}</section></article></PublicShell>;
}
