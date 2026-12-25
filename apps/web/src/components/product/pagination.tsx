import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Accessible pagination — numbered links plus prev/next, all carrying the
 * current filters so page state is shareable.
 */
export function Pagination({
  page,
  totalPages,
  basePath,
  params,
  className,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  params?: Record<string, string | undefined>;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  const href = (target: number) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value) search.set(key, value);
    }
    if (target > 1) search.set("page", String(target));
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  const windowStart = Math.max(1, Math.min(page - 2, totalPages - 4));
  const windowEnd = Math.min(totalPages, windowStart + 4);

  return (
    <nav
      aria-label="Pagination"
      className={cn("mt-6 flex flex-wrap items-center justify-center gap-1", className)}
    >
      <Button
        asChild
        variant="outline"
        size="sm"
        disabled={page <= 1}
        className="gap-1"
      >
        {page > 1 ? (
          <Link href={href(page - 1)}>
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </Link>
        ) : (
          <span aria-disabled="true">
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </span>
        )}
      </Button>

      {Array.from({ length: windowEnd - windowStart + 1 }, (_, index) => {
        const target = windowStart + index;
        const isActive = target === page;
        return (
          <Button
            key={target}
            asChild={!isActive}
            variant={isActive ? "default" : "outline"}
            size="sm"
            aria-current={isActive ? "page" : undefined}
            className="min-w-9 font-mono"
          >
            {isActive ? <span>{target}</span> : <Link href={href(target)}>{target}</Link>}
          </Button>
        );
      })}

      <Button
        asChild
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        className="gap-1"
      >
        {page < totalPages ? (
          <Link href={href(page + 1)}>
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span aria-disabled="true">
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        )}
      </Button>
    </nav>
  );
}
