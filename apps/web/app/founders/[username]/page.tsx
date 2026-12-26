import type { Metadata } from "next";
import Link from "next/link";
import NextImage from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight, BadgeCheck, Mail, Rocket } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EmptyState } from "@/components/empty-state";
import { publicService } from "@/lib/server/public";
import { SITE } from "@/lib/config";
import { absoluteUrl, withBasePath } from "@/lib/paths";

export async function generateStaticParams() { const founders = await publicService.listFounders(); return founders.map((founder) => ({ username: founder.username })); }

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> { const { username } = await params; const founder = await publicService.getFounder(username); return { title: founder?.name ?? "Founder not found", description: founder?.bio, alternates: founder ? { canonical: absoluteUrl(`/founders/${username}`) } : undefined, robots: founder && founder.bio.length>=120 ? {index:true,follow:true} : {index:false,follow:true} }; }

export default async function FounderPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const founder = await publicService.getFounder(username);
  if (!founder) notFound();
  const data = await publicService.listProducts();
  const products = data.products.filter((product) => product.founder.username === username);
  return <PublicShell><div className="inner-page founder-profile"><Breadcrumbs items={[{ label: "Founders", href: "/founders" }, { label: founder.name }]} /><div className="founder-cover">{founder.coverUrl ? <NextImage src={founder.coverUrl} alt="" fill unoptimized /> : <><span>Built with a little heart.</span><Rocket size={58} strokeWidth={1.3} /></>}</div><header className="founder-profile-header"><div className="founder-avatar">{founder.avatarUrl ? <NextImage src={withBasePath(founder.avatarUrl)} alt={`${founder.name}, founder of ORINDLE`} fill unoptimized /> : founder.name.slice(0, 1)}</div><div><h1>{founder.name}{founder.verifiedMaker && <BadgeCheck size={24} />}</h1><p>@{founder.username}{founder.username === "tejas" && " · Founder of ORINDLE"}</p></div></header><p className="founder-bio">{founder.bio}</p><div className="founder-profile-actions">{founder.username === "tejas" && <a className="button button-primary" href={`mailto:${SITE.email}`}><Mail size={17} />Say hello<ArrowUpRight size={15} /></a>}{founder.socialLinks.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>)}</div><div className="profile-stats"><div><strong>{products.length}</strong><span>Products launched</span></div><div><strong>{products.reduce((sum, product) => sum + product.changelog.length, 0)}</strong><span>Changelog updates</span></div></div><section className="detail-section"><h2>Products launched</h2>{products.length ? <ul>{products.map((product) => <li key={product.id}><Link href={`/launches/${product.slug}`}>{product.name}<ArrowUpRight size={15} /></Link></li>)}</ul> : <EmptyState title="A fresh page for what comes next" description="No products have been published by this founder yet." />}</section><section className="detail-section"><h2>Recent activity</h2><p className="muted">No public activity to show yet.</p></section></div></PublicShell>;
}
