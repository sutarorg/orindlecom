"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { categories } from "@/lib/config";
import type { ProductQuery } from "@/lib/types";

export function DirectoryFilters({ query, basePath = "/launches", hideCategory = false }: { query: ProductQuery; basePath?: string; hideCategory?: boolean }) {
  const router = useRouter();
  const [search, setSearch] = useState(query.search ?? "");
  const [pending, startTransition] = useTransition();
  function update(key: string, value: string) {
    const params = new URLSearchParams();
    for (const [name, current] of Object.entries(query)) if (current !== undefined && current !== "") params.set(name, String(current));
    if (value) params.set(key, value); else params.delete(key);
    params.delete("page");
    startTransition(() => router.replace(`${basePath}?${params.toString()}`, { scroll: false }));
  }
  return <form className="directory-filters" aria-busy={pending} onSubmit={(event) => { event.preventDefault(); update("search", search.trim()); }}>
    <div className="directory-search"><Search size={18} aria-hidden="true" /><label htmlFor="directory-search" className="sr-only">Search products</label><input id="directory-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products…" /><button type="submit" aria-label="Search products"><SlidersHorizontal size={17} /></button></div>
    {!hideCategory && <div className="filter-select"><label htmlFor="category-filter" className="sr-only">Category</label><select id="category-filter" value={query.category ?? ""} onChange={(event) => update("category", event.target.value)}><option value="">All categories</option>{categories.map((category) => <option value={category.slug} key={category.slug}>{category.name}</option>)}</select><ChevronDown size={14} /></div>}
    <div className="filter-select"><label htmlFor="sort-filter" className="sr-only">Sort products</label><select id="sort-filter" value={query.sort ?? "popular"} onChange={(event) => update("sort", event.target.value)}><option value="popular">Popular</option><option value="newest">Newest</option><option value="trending">Trending</option></select><ChevronDown size={14} /></div>
    <div className="filter-select"><label htmlFor="pricing-filter" className="sr-only">Pricing</label><select id="pricing-filter" value={query.pricing ?? ""} onChange={(event) => update("pricing", event.target.value)}><option value="">All pricing</option><option value="free">Free</option><option value="freemium">Freemium</option><option value="paid">Paid</option><option value="open-source">Open source</option></select><ChevronDown size={14} /></div>
  </form>;
}
