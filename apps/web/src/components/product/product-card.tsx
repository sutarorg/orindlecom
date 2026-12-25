import Link from "next/link";
import { ArrowBigUp, MessageSquare } from "lucide-react";

import type { ProductList } from "@orindle/shared";
import { pricingTypeLabels } from "@orindle/shared";

import { Monogram } from "@/components/shared/monogram";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatNumber, formatRelativeDate } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Product card for directory grids — shows only real available fields.
 * No fabricated ratings, review counts or screenshots.
 */
export function ProductCard({
  product,
  className,
}: {
  product: ProductList;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "group flex flex-col gap-3 p-4 transition-colors hover:border-foreground/20",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        {product.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.logoUrl}
            alt={`${product.name} logo`}
            className="size-10 shrink-0 rounded-lg border border-border object-cover"
            width={40}
            height={40}
            loading="lazy"
          />
        ) : (
          <Monogram name={product.name} />
        )}
        <div className="min-w-0 flex-1">
          <Link
            href={`/launches/${product.slug}`}
            className="block truncate text-base font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.name}
          </Link>
          <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-muted-foreground">
            {product.tagline}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {product.category ? (
          <Badge variant="secondary" className="font-normal">
            {product.category.name}
          </Badge>
        ) : null}
        <Badge variant="outline" className="font-normal">
          {pricingTypeLabels[product.pricingType]}
        </Badge>
        {product.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
          >
            #{tag}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
        <time dateTime={product.publishedAt}>
          {formatRelativeDate(product.publishedAt)}
        </time>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 font-mono">
            <ArrowBigUp className="size-3.5" aria-hidden="true" />
            {formatNumber(product.upvoteCount)}
          </span>
          <span className="inline-flex items-center gap-1 font-mono">
            <MessageSquare className="size-3.5" aria-hidden="true" />
            {formatNumber(product.commentCount)}
          </span>
        </div>
      </div>
    </Card>
  );
}

/**
 * Horizontal ranking row for the homepage Top 3 — restrained pale-yellow
 * highlight card (UI blueprint §6.1), with a rank medal icon.
 */
export function ProductRankRow({
  product,
  rank,
  className,
}: {
  product: ProductList;
  rank: number;
  className?: string;
}) {
  return (
    <li className={cn("min-w-0 list-none", className)}>
      <Link
        href={`/launches/${product.slug}`}
        className="group flex min-w-0 items-center gap-3 rounded-xl border border-foreground/10 bg-highlight-butter p-3.5 transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          aria-hidden="true"
          className="w-6 shrink-0 text-center font-mono text-lg font-semibold text-muted-foreground"
        >
          {rank}
        </span>
        {product.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.logoUrl}
            alt=""
            className="size-10 shrink-0 rounded-lg border border-border object-cover"
            width={40}
            height={40}
            loading="lazy"
          />
        ) : (
          <Monogram name={product.name} />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-foreground">
            {product.name}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {product.tagline}
          </span>
        </span>
        <span className="hidden shrink-0 rounded-md bg-muted px-2 py-1 text-[11px] text-muted-foreground sm:block">
          {product.category?.name ?? "Uncategorized"}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-sm text-foreground">
          <ArrowBigUp className="size-4" aria-hidden="true" />
          {formatNumber(product.upvoteCount)}
        </span>
      </Link>
    </li>
  );
}
