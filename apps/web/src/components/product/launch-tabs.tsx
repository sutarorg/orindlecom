import Link from "next/link";

import { cn } from "@/lib/utils";

export type SortMode = "this_week" | "newest" | "popular" | "trending";

export const SORT_MODES: Array<{
  value: SortMode;
  label: string;
  hint: string;
}> = [
  { value: "this_week", label: "This week", hint: "Published in the current week" },
  { value: "newest", label: "New", hint: "Most recently published" },
  { value: "popular", label: "Popular", hint: "Most upvotes overall" },
  { value: "trending", label: "Trending", hint: "Most upvotes in the last 7 days" },
];

/**
 * Sort tabs with defined, real ranking semantics. Implemented as links so
 * the state lives in the shareable URL and works without JavaScript.
 */
export function LaunchTabs({
  active,
  basePath,
  params,
  className,
}: {
  active: SortMode;
  basePath: string;
  params?: Record<string, string | undefined>;
  className?: string;
}) {
  const buildHref = (sort: SortMode) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value) search.set(key, value);
    }
    if (sort !== "newest") search.set("sort", sort);
    else search.delete("sort");
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  return (
    <div
      role="tablist"
      aria-label="Launch list sorting"
      className={cn(
        "inline-flex flex-wrap gap-1 rounded-lg border border-border bg-card p-1",
        className,
      )}
    >
      {SORT_MODES.map((mode) => {
        const isActive = mode.value === active;
        return (
          <Link
            key={mode.value}
            role="tab"
            aria-selected={isActive}
            href={buildHref(mode.value)}
            title={mode.hint}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {mode.label}
          </Link>
        );
      })}
    </div>
  );
}
