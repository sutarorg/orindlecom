import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Homepage hero — value proposition, supporting line, product website URL
 * input and primary submit CTA. The URL form hands off to the multi-stage
 * submit flow with a shareable `?url=` parameter.
 */
export function Hero() {
  return (
    <section className="border-b border-border bg-gradient-to-b from-[#FEFBE9]/60 to-background">
      <div className="mx-auto w-full max-w-[1120px] px-4 py-12 md:px-6 md:py-16">
        <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
          {siteConfig.tagline}
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-foreground md:text-5xl md:leading-[1.1]">
          Discover the SaaS and AI products people actually use.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
          Founders publish free and instantly after automated validation.
          Visitors upvote, bookmark and discuss the tools worth their attention.
        </p>

        <form
          action="/submit"
          method="get"
          className="mt-7 flex w-full max-w-xl flex-col gap-2 sm:flex-row"
        >
          <label htmlFor="hero-url" className="sr-only">
            Your product website URL
          </label>
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="hero-url"
              name="url"
              type="url"
              inputMode="url"
              placeholder="https://yourproduct.com"
              autoComplete="url"
              className="h-11 border-border bg-card pl-9 text-sm"
              required
            />
          </div>
          <Button type="submit" size="lg" className="h-11">
            Launch now
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span>Publishing is free — no approval queue.</span>
          <Link
            href="/launches"
            className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Browse launches
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
