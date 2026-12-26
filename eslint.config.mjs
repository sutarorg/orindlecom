import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  { settings: { next: { rootDir: "apps/web" } } },
  globalIgnores([".next/**", "apps/web/.next/**", "out/**", "apps/web/out/**", "build/**", "next-env.d.ts", "apps/web/next-env.d.ts", "artifacts/**", "playwright-report/**", "test-results/**"]),
]);
