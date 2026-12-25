import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Blocks,
  BrainCircuit,
  Briefcase,
  Code2,
  HandCoins,
  ListChecks,
  Megaphone,
  Palette,
  Puzzle,
} from "lucide-react";

import type { Category, CategorySlug } from "@orindle/shared";

import { Card } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

/** One icon + one light tint per category — visual wayfinding, no new theme. */
const CATEGORY_VISUALS: Record<
  CategorySlug,
  { icon: typeof BrainCircuit; tile: string }
> = {
  "ai-tools": { icon: BrainCircuit, tile: "bg-highlight-butter" },
  marketing: { icon: Megaphone, tile: "bg-highlight-peach" },
  productivity: { icon: ListChecks, tile: "bg-highlight-sand" },
  "developer-tools": { icon: Code2, tile: "bg-highlight-sage" },
  design: { icon: Palette, tile: "bg-highlight-clay" },
  analytics: { icon: BarChart3, tile: "bg-highlight-butter" },
  sales: { icon: HandCoins, tile: "bg-highlight-peach" },
  finance: { icon: Briefcase, tile: "bg-highlight-sand" },
  "no-code": { icon: Blocks, tile: "bg-highlight-sage" },
  "saas-business": { icon: Briefcase, tile: "bg-highlight-clay" },
  other: { icon: Puzzle, tile: "bg-highlight-sand" },
};

/**
 * Browse-by-category grid using the approved taxonomy. Categories with zero
 * real products are hidden by the caller (no fake inventory).
 */
export function CategoryGrid({
  categories,
}: {
  categories: Array<Category & { productCount: number }>;
}) {
  const withProducts = categories.filter((category) => category.productCount > 0);

  if (withProducts.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
        No categories have published products yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {withProducts.map((category) => {
        const visual = CATEGORY_VISUALS[category.slug] ?? CATEGORY_VISUALS.other;
        const Icon = visual.icon;
        return (
          <Link
            key={category.slug}
            href={`/categories/${category.slug}`}
            className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Card className="flex h-full flex-col gap-3 p-4 transition-colors group-hover:border-foreground/20">
              <div className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    "inline-flex size-10 items-center justify-center rounded-lg text-foreground",
                    visual.tile,
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                  {formatNumber(category.productCount)}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  {category.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {category.description}
                </p>
              </div>
              <span className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-medium text-foreground">
                Browse
                <ArrowRight
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
