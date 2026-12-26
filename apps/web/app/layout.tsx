import type { Metadata, Viewport } from "next";
import { NavigationProgress } from "@/components/navigation-progress";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./globals.css";
import "./advertising.css";
import "./auth.css";
import "./supporting.css";
import { SITE } from "@/lib/config";
import { withBasePath } from "@/lib/paths";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "ORINDLE — Launch your SaaS. Get discovered.", template: "%s | ORINDLE" },
  description: SITE.description,
  applicationName: "ORINDLE",
  openGraph: { type: "website", siteName: "ORINDLE", title: "ORINDLE — Launch your SaaS. Get discovered.", description: SITE.description, images: [{ url: withBasePath("/og.png"), width: 1200, height: 630, alt: "ORINDLE — a home for independent products" }] },
  twitter: { card: "summary_large_image", title: "ORINDLE — Launch your SaaS. Get discovered.", description: SITE.description, images: [withBasePath("/og.png")] },
  icons: { icon: withBasePath("/icon.svg") },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#FFF8DD" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body><NavigationProgress/>{children}</body></html>;
}
