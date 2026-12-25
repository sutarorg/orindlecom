import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getGuideArtwork, guides } from "@/content/guides";
import { absoluteUrl } from "@/lib/paths";

export function generateStaticParams() { return guides.map((guide) => ({ slug: guide.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  const artwork = guide ? getGuideArtwork(guide.slug) : null;
  return {
    title: guide?.title ?? "Guide not found",
    description: guide?.description,
    alternates: guide ? { canonical: absoluteUrl(`/guides/${slug}`) } : undefined,
    openGraph: artwork ? { images: [{ url: artwork.src, width: 1280, height: 720, alt: artwork.alt }] } : undefined,
    twitter: artwork ? { card: "summary_large_image", images: [artwork.src] } : undefined,
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) notFound();
  const artwork = getGuideArtwork(guide.slug);
  return <PublicShell><article className="inner-page guide-detail"><Breadcrumbs items={[{ label: "Guides", href: "/guides" }, { label: guide.title }]} /><header className="page-heading"><div><span className="eyebrow"><BookOpen size={14} />ORINDLE MAKER GUIDE · {guide.minutes} MIN READ</span><h1>{guide.title}<span>.</span></h1><p>{guide.description}</p></div></header><div className="guide-cover"><Image src={artwork.src} alt={artwork.alt} width={1280} height={720} sizes="(max-width: 767px) 100vw, 900px" priority data-guide-cover={guide.slug} /></div><div className="guide-body">{guide.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph.slice(0, 30)}>{paragraph}</p>)}</section>)}</div><div className="guide-cta"><h2>Ready to share what you&apos;ve built?</h2><p>Product submission is free. Your next launch starts with a simple link.</p><Link className="button button-primary" href="/#submit">Launch your product<ArrowUpRight size={16} /></Link></div><section className="related-guides"><h2>Keep reading</h2>{guides.filter((item) => item.slug !== slug).slice(0, 3).map((item) => <Link href={`/guides/${item.slug}`} key={item.slug}>{item.title}<ArrowUpRight size={16} /></Link>)}</section></article></PublicShell>;
}
