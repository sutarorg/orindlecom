"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Search, SearchX, Sparkles } from "lucide-react";
import { categories } from "@/lib/config";
import { guides } from "@/content/guides";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setOpen((value) => !value); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const matchingCategories = categories.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())).slice(0, 4);
  const matchingGuides = guides.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())).slice(0, 3);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><button className="icon-button search-trigger" aria-label="Search ORINDLE"><Search size={18} /></button></DialogTrigger>
      <DialogContent className="search-dialog">
        <DialogTitle>Find your next favorite.</DialogTitle>
        <DialogDescription>Search products, categories and maker guides.</DialogDescription>
        <form className="search-dialog-form" onSubmit={(event) => { event.preventDefault(); setOpen(false); router.push(`/launches?q=${encodeURIComponent(query.trim())}`); }}>
          <Search size={20} aria-hidden="true" />
          <label className="sr-only" htmlFor="global-search">Search ORINDLE</label>
          <input id="global-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ORINDLE…" autoFocus />
          <button type="submit" aria-label="Search launches"><ArrowRight size={20} /></button>
        </form>
        <div className="search-results">
          {matchingCategories.length > 0 && <><p className="eyebrow">Categories</p>{matchingCategories.map((category) => <Link key={category.slug} href={`/categories/${category.slug}`} onClick={() => setOpen(false)}><Sparkles size={17} />{category.name}<ArrowRight size={15} /></Link>)}</>}
          {matchingGuides.length > 0 && <><p className="eyebrow">Maker guides</p>{matchingGuides.map((guide) => <Link key={guide.slug} href={`/guides/${guide.slug}`} onClick={() => setOpen(false)}><BookOpen size={17} />{guide.title}<ArrowRight size={15} /></Link>)}</>}
          {query && matchingCategories.length === 0 && matchingGuides.length === 0 && <div className="search-empty"><span aria-hidden="true"><SearchX size={23} strokeWidth={1.6}/></span><div><strong>No categories or guides match “{query}”.</strong><p>Search launches to check published products.</p></div></div>}
        </div>
        <p className="search-hint"><kbd>esc</kbd> to close <span>⌘ K to search from anywhere</span></p>
      </DialogContent>
    </Dialog>
  );
}
