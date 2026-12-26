import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { PublicShell } from "@/components/public-shell";
import { ProductDetail } from "@/components/product-detail";
import { publicService, getSlugRedirect } from "@/lib/server/public";
import { absoluteUrl } from "@/lib/paths";
import { StructuredData } from "@/components/structured-data";

export function generateStaticParams(){return process.env.GITHUB_PAGES==="true"?[{slug:"__not-found__"}]:[];}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const product=await publicService.getProduct(slug);return {title:product?.metaTitle||product?.name||"Product not found",description:product?.metaDescription||product?.tagline,alternates:product?{canonical:absoluteUrl(`/launches/${product.slug}`)}:undefined,robots:product?.indexEligible?{index:true,follow:true}:{index:false,follow:true}};}
export default async function ProductPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const product=await publicService.getProduct(slug);if(!product){const redirect=await getSlugRedirect(slug);if(redirect)permanentRedirect(`/launches/${redirect}`);notFound();}const [comments,related]=await Promise.all([publicService.listComments(product.id),product.categories.length?publicService.listProducts({category:product.categories[0]}):Promise.resolve({products:[]})]);const similar=related.products.filter(item=>item.id!==product.id && item.status==="published").slice(0,3);const data:Record<string,unknown>={"@context":"https://schema.org","@type":"SoftwareApplication",name:product.name,description:product.description||product.tagline,url:product.website,applicationCategory:product.categories[0]};if(product.pricing==="free")data.offers={"@type":"Offer",price:"0",priceCurrency:"USD"};else if(product.startingPrice!=null && product.pricingCurrency)data.offers={"@type":"Offer",price:product.startingPrice,priceCurrency:product.pricingCurrency};return <PublicShell><StructuredData data={data}/><ProductDetail product={product} comments={comments} similar={similar}/></PublicShell>;}
