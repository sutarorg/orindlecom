import { SITE } from "@/lib/config";

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function withBasePath(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_PATH.replace(/\/$/, "")}${normalized}`;
}

export function absoluteUrl(path: string) {
  const url = new URL(withBasePath(path), SITE.url);
  if (BASE_PATH && !path.includes(".") && !url.pathname.endsWith("/")) url.pathname += "/";
  return url.toString();
}
