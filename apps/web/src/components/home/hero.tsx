import Link from "next/link";
import { ArrowRight, Search, Sparkles } from "lucide-react";

import { siteConfig } from "@/config/site";
import { AiPlatformStrip } from "@/components/home/ai-platforms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Homepage hero — centered value proposition, product website URL input and
 * primary CTA, plus an AI-tool strip. Copy deliberately avoids unverifiable
 * ranking/traffic claims (UI blueprint §6.1): it states what ORINDLE is, not
 * where it ranks.
 */
export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      {/* Soft warm highlight washes — decorative, no layout impact. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(42rem_22rem_at_20%_-10%,#FEFBE9_0%,transparent_60%),radial-gradient(38rem_20rem_at_85%_0%,#F2EDE9_0%,transparent_55%)]"
      />

      <div className="relative mx-auto w-full max-w-[1120px] px-4 py-12 text-center md:px-6 md:py-16">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground">
          <Sparkles className="size-3.5" aria-hidden="true" />
          {siteConfig.tagline}
        </p>

        <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-foreground md:text-5xl md:leading-[1.08]">
          Launch your product.
          <span className="block text-muted-foreground">Get discovered.</span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
          ORINDLE is the discovery marketplace for SaaS and AI products.
          Founders publish free and instantly after automated validation —
          visitors upvote, bookmark and discuss what is actually useful.
        </p>

        <form
          action="/submit"
          method="get"
          className="mx-auto mt-7 flex w-full max-w-xl flex-col gap-2 sm:flex-row"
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

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>Publishing is free — no approval queue.</span>
          <Link
            href="/launches"
            className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Browse launches
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <AiPlatformStrip className="mx-auto mt-10 max-w-2xl" />
      </div>
    </section>
  );
}
