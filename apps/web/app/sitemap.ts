import type { MetadataRoute } from "next";
import { categories } from "@/lib/config";
import { guides } from "@/content/guides";
import { absoluteUrl } from "@/lib/paths";
import { database, databaseConfigured, rows, str } from "@/lib/server/db";

export const revalidate=60;
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const routes=["/","/launches","/categories","/guides","/founders","/founders/tejas","/advertise","/advertise/sidebar","/advertise/spotlight","/pricing","/about","/contact","/faq","/privacy","/terms","/cookies","/refunds",...categories.map(c=>`/categories/${c.slug}`),...guides.map(g=>`/guides/${g.slug}`)];const entries:MetadataRoute.Sitemap=routes.map(route=>({url:absoluteUrl(route),changeFrequency:route==="/"||route==="/launches"?"daily":"monthly",priority:route==="/"?1:route==="/launches"?0.9:0.6}));if(databaseConfigured()){const db=database();const products=await db.from("products").select("slug,updated_at").eq("status","published").eq("seo_indexable",true).limit(49000);for(const p of rows(products.data))entries.push({url:absoluteUrl(`/launches/${str(p.slug)}`),lastModified:str(p.updated_at),changeFrequency:"weekly",priority:0.7});const founders=await db.from("profiles").select("username,bio,updated_at").eq("public_profile",true).limit(1000);for(const f of rows(founders.data))if(str(f.username)!=="tejas" && str(f.bio).length>=120)entries.push({url:absoluteUrl(`/founders/${str(f.username)}`),lastModified:str(f.updated_at),changeFrequency:"monthly",priority:0.5});}return entries;}
