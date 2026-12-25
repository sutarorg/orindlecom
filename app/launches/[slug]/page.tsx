import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public-shell";
import { ProductDetail } from "@/components/product-detail";
import { publicService } from "@/lib/services";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await publicService.getProduct(slug);
  return { title: product?.name ?? "Product not found", description: product?.tagline, alternates: product ? { canonical: `/launches/${slug}` } : undefined, robots: product?.indexEligible ? undefined : { index: false, follow: true } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await publicService.getProduct(slug);
  if (!product || product.status !== "published") notFound();
  const [comments, related] = await Promise.all([
    publicService.listComments(product.id),
    product.categories.length ? publicService.listProducts({ category: product.categories[0] }) : Promise.resolve({ products: [] }),
  ]);
  const similar = related.products.filter((item) => item.id !== product.id && item.status === "published").slice(0, 3);
  return <PublicShell><ProductDetail product={product} comments={comments} similar={similar} /></PublicShell>;
}
