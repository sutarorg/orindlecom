import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { Category } from "@orindle/shared";

import { Card } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";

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
      {withProducts.map((category) => (
        <Link
          key={category.slug}
          href={`/categories/${category.slug}`}
          className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Card className="flex h-full flex-col gap-2 p-4 transition-colors group-hover:border-foreground/20">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground">
                {category.name}
              </h3>
              <span className="font-mono text-xs text-muted-foreground">
                {formatNumber(category.productCount)}
              </span>
            </div>
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {category.description}
            </p>
            <span className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-medium text-foreground">
              Browse
              <ArrowRight
                className="size-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </Card>
        </Link>
      ))}
    </div>
  );
}
