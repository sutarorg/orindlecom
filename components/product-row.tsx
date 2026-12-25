import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { categories } from "@/lib/config";
import { ProductVote } from "@/components/product-actions";

export function ProductRow({ product, rank, highlighted = false }: { product: Product; rank: number; highlighted?: boolean }) {
  return <li className={`launch-row ${highlighted ? "top-three" : ""}`} data-product-row data-rank={rank}>
    <span className="rank-number">{rank}</span>
    <Link href={`/launches/${product.slug}`} className="product-logo" aria-label={product.name}>{product.logoUrl ? <Image src={product.logoUrl} alt="" width={44} height={44} loading="lazy" unoptimized /> : <span>{product.name.slice(0, 1)}</span>}</Link>
    <div className="product-copy"><h3><Link href={`/launches/${product.slug}`}>{product.name}<ArrowUpRight size={14} /></Link></h3><p>{product.tagline}</p><div className="product-categories">{product.categories.map((slug) => <Link key={slug} href={`/categories/${slug}`}>{categories.find((category) => category.slug === slug)?.name ?? slug}</Link>)}</div></div>
    <ProductVote product={product} />
  </li>;
}
