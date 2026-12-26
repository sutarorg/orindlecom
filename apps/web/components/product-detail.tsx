import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BadgeCheck, CalendarDays, Check, Globe2, MessageCircle } from "lucide-react";
import type { Comment, Product } from "@/lib/types";
import { categories } from "@/lib/config";
import { formatDate } from "@/lib/utils";
import { ProductActions, ProductVote } from "@/components/product-actions";
import { Discussion } from "@/components/discussion";
import { Breadcrumbs } from "@/components/breadcrumbs";

export function ProductDetail({ product, comments = [], similar = [] }: { product: Product; comments?: Comment[]; similar?: Product[] }) {
  return <article className="product-detail"><Breadcrumbs items={[{ label: "Launches", href: "/launches" }, { label: product.name }]} />
    <header className="product-detail-header"><div className="product-detail-logo">{product.logoUrl ? <Image src={product.logoUrl} alt={`${product.name} logo`} width={80} height={80} unoptimized /> : product.name.slice(0, 1)}</div><div><h1>{product.name}</h1><p>{product.tagline}</p><div className="product-meta"><span><CalendarDays size={14} />Launched {formatDate(product.publishedAt)}</span>{product.categories.map((slug) => <Link href={`/categories/${slug}`} key={slug}>{categories.find((category) => category.slug === slug)?.name ?? slug}</Link>)}</div></div><ProductVote product={product} /></header>
    <div className="product-detail-cta"><a href={`/api/analytics/outbound?product=${product.id}`} target="_blank" rel="nofollow noopener noreferrer" className="button button-primary"><Globe2 size={17} />Visit website<ArrowUpRight size={16} /></a><ProductActions product={product} /></div>
    <section className="detail-section"><h2>Screenshots</h2>{product.screenshots.length ? <div className="screenshot-gallery">{product.screenshots.map((image) => <figure key={image.url}><Image src={image.url} alt={image.alt} width={800} height={450} loading="lazy" unoptimized /><figcaption>{image.source === "verified-capture" ? "Verified website capture" : "Provided by the maker"}</figcaption></figure>)}</div> : <p className="muted">No screenshots have been published for this product yet.</p>}</section>
    <section className="detail-section"><h2>About {product.name}</h2><p>{product.description}</p></section>
    {product.features.length > 0 && <section className="detail-section"><h2>What it does</h2><ul className="feature-list">{product.features.map((feature) => <li key={feature}><Check size={16} />{feature}</li>)}</ul></section>}
    <div className="product-facts"><section><h2>Pricing</h2><p>{product.pricingDetails ?? (product.pricing === "free" ? "Free" : product.pricing === "open-source" ? "Open source" : product.pricing === "freemium" ? "Freemium" : "Paid")}</p></section><section><h2>Platforms</h2><p>{product.platforms.join(", ") || "Not provided"}</p></section></div>
    <section className="detail-section"><h2>Product changelog</h2>{product.changelog.length ? product.changelog.map((entry) => <article className="changelog-entry" key={entry.id}><time>{formatDate(entry.date)}</time><h3>{entry.title}</h3><p>{entry.body}</p></article>) : <p className="muted">No changelog entries published yet.</p>}</section>
    <section className="detail-section"><h2>Meet the maker</h2><Link href={`/founders/${product.founder.username}`} className="maker-card"><span className="small-avatar">{product.founder.name.slice(0, 1)}</span><div><strong>{product.founder.name}</strong><span>@{product.founder.username}</span></div>{product.founder.verifiedMaker && <span className="maker-badge"><BadgeCheck size={15} />Verified Maker</span>}<ArrowUpRight size={18} /></Link></section>
    <Discussion productId={product.id} comments={comments} />
    {product.socialLinks.length > 0 && <section className="detail-section"><h2>Product links</h2><div className="category-chips">{product.socialLinks.map((link) => <a href={link.url} target="_blank" rel="noopener noreferrer" className="category-chip" key={link.url}>{link.label}<ArrowUpRight size={13} /></a>)}</div></section>}
    <section className="detail-section"><h2>Similar products</h2>{similar.length ? <ul className="similar-products">{similar.map((item) => <li key={item.id}><Link href={`/launches/${item.slug}`}>{item.name}<ArrowUpRight size={15} /></Link><p>{item.tagline}</p></li>)}</ul> : <p className="muted"><MessageCircle size={16} />No similar published products yet.</p>}</section>
  </article>;
}
