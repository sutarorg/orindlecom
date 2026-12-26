import type { MetadataRoute } from "next";
import { categories } from "@/lib/config";
import { guides } from "@/content/guides";
import { absoluteUrl } from "@/lib/paths";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", "/launches", "/categories", "/guides", "/founders", "/founders/tejas", "/advertise", "/advertise/sidebar", "/advertise/spotlight", "/pricing", "/about", "/contact", "/faq", "/privacy", "/terms", "/cookies", "/refunds", ...categories.map((category) => `/categories/${category.slug}`), ...guides.map((guide) => `/guides/${guide.slug}`)];
  return routes.map((route) => ({ url: absoluteUrl(route), changeFrequency: route === "/" || route === "/launches" ? "daily" : "monthly", priority: route === "/" ? 1 : route === "/launches" ? 0.9 : 0.6 }));
}
