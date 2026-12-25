import { categorySlugs, categories, pricingTypeLabels } from "@orindle/shared";

import type { PricingType } from "@orindle/shared";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

/**
 * Directory filter toolbar — category, pricing type and free-text search.
 * Implemented as a GET form so every filter combination is a shareable URL
 * and works without JavaScript.
 */
export function LaunchFilters({
  defaultValue,
  defaultCategory,
  defaultPricing,
}: {
  defaultValue?: string;
  defaultCategory?: string;
  defaultPricing?: string;
}) {
  return (
    <form
      action="/launches"
      method="get"
      role="search"
      className="flex flex-col gap-2 sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <label htmlFor="filter-q" className="sr-only">
          Search products, categories and tags
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          id="filter-q"
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder="Search name, tagline, category or tag…"
          className="border-border bg-card pl-9"
          autoComplete="off"
        />
      </div>

      <label htmlFor="filter-category" className="sr-only">
        Category
      </label>
      <Select name="category" defaultValue={defaultCategory ?? ""}>
        <SelectTrigger id="filter-category" className="w-full border-border bg-card sm:w-48">
          <SelectValue placeholder="All categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">All categories</SelectItem>
          {categories
            .filter((category) => (categorySlugs as readonly string[]).includes(category.slug))
            .map((category) => (
              <SelectItem key={category.slug} value={category.slug}>
                {category.name}
              </SelectItem>
            ))}
        </SelectContent>
      </Select>

      <label htmlFor="filter-pricing" className="sr-only">
        Pricing type
      </label>
      <Select name="pricing" defaultValue={defaultPricing ?? ""}>
        <SelectTrigger id="filter-pricing" className="w-full border-border bg-card sm:w-44">
          <SelectValue placeholder="Any pricing" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">Any pricing</SelectItem>
          {(Object.keys(pricingTypeLabels) as PricingType[]).map((type) => (
            <SelectItem key={type} value={type}>
              {pricingTypeLabels[type]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button type="submit" className="sm:w-auto">
        Apply filters
      </Button>
    </form>
  );
}
