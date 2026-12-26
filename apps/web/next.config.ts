import type { NextConfig } from "next";
import path from "node:path";
import { existsSync } from "node:fs";

const githubPages = process.env.GITHUB_PAGES === "true";
const basePath = githubPages ? process.env.NEXT_PUBLIC_BASE_PATH ?? "/orindlecom" : "";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (githubPages ? "https://sutarorg.github.io/orindlecom" : "https://orindle.com");

const nextConfig: NextConfig = {
  // Server-only entry points are excluded from the optional GitHub Pages export.
  pageExtensions: githubPages ? ["tsx", "ts", "jsx", "js"] : ["tsx", "ts", "jsx", "js", "server.ts"],
  poweredByHeader: false,
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: { root: existsSync(path.join(process.cwd(), "apps/web")) ? process.cwd() : path.resolve(process.cwd(), "../..") },
  allowedDevOrigins: ["127.0.0.1", "localhost", "*.e2b.app", "*.vercel.app"],
  ...(githubPages ? { output: "export" as const, basePath, trailingSlash: true } : {}),
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_SITE_URL: siteUrl },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [],
    unoptimized: githubPages,
  },
};

export default nextConfig;
