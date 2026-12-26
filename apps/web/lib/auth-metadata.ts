import type { Metadata } from "next";

export function authMetadata(title: string, description: string): Metadata {
  return { title, description, robots: { index: false, follow: false }, referrer: "no-referrer", openGraph: { title, description } };
}
