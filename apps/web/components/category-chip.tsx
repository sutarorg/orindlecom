import Link from "next/link";
import { CategoryIcon } from "@/components/category-icon";
import type { Category } from "@/lib/types";

export function CategoryChip({ category, count = 0 }: { category: Category; count?: number }) {
  return <Link href={`/categories/${category.slug}`} className="category-chip"><CategoryIcon name={category.icon} /><span>{category.name}</span><span className="category-count">{count}</span></Link>;
}
