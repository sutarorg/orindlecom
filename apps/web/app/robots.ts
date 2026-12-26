import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/paths";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard/", "/admin/", "/book/", "/checkout/", "/login", "/signup", "/forgot-password", "/reset-password", "/verify-email", "/newsletter/unsubscribe"] }, sitemap: absoluteUrl("/sitemap.xml") }; }
