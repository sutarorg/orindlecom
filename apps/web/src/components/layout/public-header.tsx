"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Rocket, Search } from "lucide-react";

import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/** ORINDLE wordmark — original typographic mark, warm near-black. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-bold tracking-tight text-foreground",
        className,
      )}
    >
      <span className="flex size-7 items-center justify-center rounded-md bg-foreground text-background">
        <Rocket className="size-4" aria-hidden="true" />
      </span>
      {siteConfig.name}
    </span>
  );
}

function SearchForm({ className, idPrefix = "header" }: { className?: string; idPrefix?: string }) {
  return (
    <form
      role="search"
      action="/launches"
      method="get"
      className={cn("relative", className)}
    >
      <label htmlFor={`${idPrefix}-search`} className="sr-only">
        Search products, categories and tags
      </label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        id={`${idPrefix}-search`}
        name="q"
        type="search"
        placeholder="Search launches…"
        autoComplete="off"
        className="h-9 border-border bg-card pl-9 text-sm"
      />
    </form>
  );
}

/**
 * Public header — inside the central column, never stretched across rails.
 * Mobile: keyboard-accessible sheet menu; compact brand header.
 */
export function PublicHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center gap-2 px-4 md:h-16 md:gap-3 md:px-6">
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="size-5" aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader>
              <SheetTitle>
                <BrandMark />
              </SheetTitle>
            </SheetHeader>
            <div className="mt-4 flex flex-col gap-1">
              {siteConfig.nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "rounded-md px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    pathname.startsWith(item.href) && "bg-muted",
                  )}
                >
                  {item.title}
                </Link>
              ))}
            </div>
            <div className="mt-4 border-t border-border pt-4">
              <SearchForm idPrefix="mobile" />
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Button asChild variant="outline">
                <Link href="/login" onClick={() => setMenuOpen(false)}>
                  Sign in
                </Link>
              </Button>
              <Button asChild>
                <Link href={siteConfig.launchCta.href} onClick={() => setMenuOpen(false)}>
                  {siteConfig.launchCta.title}
                </Link>
              </Button>
            </div>
          </SheetContent>
        </Sheet>

        <Link
          href="/"
          className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`${siteConfig.name} home`}
        >
          <BrandMark />
        </Link>

        <nav aria-label="Primary" className="ml-2 hidden items-center gap-1 md:flex">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-2 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:px-3",
                pathname.startsWith(item.href) && "text-foreground",
              )}
            >
              {item.title}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <SearchForm className="hidden w-44 lg:w-56 xl:w-64 lg:block" />
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href={siteConfig.launchCta.href}>{siteConfig.launchCta.title}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
