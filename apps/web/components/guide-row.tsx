import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BookOpen, ChartColumn, Clock3, GitBranch, MessageCircle, PenLine, Rocket, Tags } from "lucide-react";
import { getGuideArtwork, type Guide } from "@/content/guides";

const icons = { Rocket, PenLine, MessageCircle, Tags, GitBranch, ChartColumn };
export function GuideRow({ guide, priority = false }: { guide: Guide; priority?: boolean }) {
  const Icon = icons[guide.icon] ?? BookOpen;
  const artwork = getGuideArtwork(guide.slug);
  return <li><Link href={`/guides/${guide.slug}`} className="guide-row" aria-label={guide.title}>
    <span className="guide-art"><Image src={artwork.src} alt={artwork.alt} width={1280} height={720} sizes="(max-width: 639px) calc(100vw - 36px), (max-width: 1199px) 45vw, (max-width: 1599px) 35vw, 650px" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} data-guide-image={guide.slug} /><span className="guide-art-badge"><Icon size={18} strokeWidth={1.8} aria-hidden="true" /></span></span>
    <span className="guide-copy"><strong>{guide.title}</strong><span className="guide-description">{guide.description}</span><span className="guide-meta"><span className="guide-duration"><Clock3 size={15} strokeWidth={1.8} aria-hidden="true" /><span>{guide.minutes} min read</span></span><span className="guide-arrow"><ArrowUpRight size={17} strokeWidth={1.8} aria-hidden="true" /></span></span></span>
  </Link></li>;
}
