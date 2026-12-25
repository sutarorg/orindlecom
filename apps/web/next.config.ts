import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /*
   * Cache Components is intentionally off for Prompt 1: the classic caching
   * model keeps dynamic pages (searchParams-driven directories) simple and
   * avoids requiring Suspense boundaries around every uncached read.
   * Prompt 7 can revisit once real Supabase data + revalidation exist.
   */
  cacheComponents: false,
  transpilePackages: ["@orindle/shared"],
  // Local audit tooling drives the dev server from 127.0.0.1; Next blocks
  // cross-origin dev resources otherwise. Dev-only setting.
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
