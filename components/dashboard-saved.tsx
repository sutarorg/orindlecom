"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, Bookmark, Search, Trash2 } from "lucide-react";
import { categories } from "@/lib/config";
import { dashboardFilter } from "@/lib/dashboard";
import type { DashboardSaved } from "@/lib/dashboard";
import { dashboardOptimistic, dashboardService } from "@/lib/dashboard-service";
import {
  DashboardCard,
  DashboardEmpty,
  DashboardPageHeading,
} from "@/components/dashboard-ui";
import { useDashboardFeedback } from "@/components/dashboard-feedback";

export function DashboardSavedProducts({ saved }: { saved: DashboardSaved[] }) {
  const [items, setItems] = useState(saved);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const notify = useDashboardFeedback();
  const filtered = dashboardFilter(items, search, category);
  const pending = useRef(new Set<string>());
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  async function remove(id: string) {
    if (pending.current.has(id)) return;
    pending.current.add(id);
    setPendingIds(new Set(pending.current));
    const previous = items;
    try {
      const result = dashboardService.available
        ? await dashboardOptimistic(
            previous,
            previous.filter((item) => item.id !== id),
            setItems,
            () => dashboardService.removeBookmark(id),
          )
        : await dashboardService.removeBookmark(id);
      if (!result.ok) notify({ message: result.message });
      else notify({ message: "Bookmark removed.", tone: "success" });
    } catch {
      notify({
        message: "We couldn’t update that bookmark. Nothing was changed.",
        tone: "error",
      });
    } finally {
      pending.current.delete(id);
      setPendingIds(new Set(pending.current));
    }
  }
  return (
    <>
      <DashboardPageHeading
        eyebrow="KEEP THE GOOD ONES"
        title="Saved products"
        description="Useful things you’ve bookmarked, ready when you need them."
        actions={
          <Link className="button button-primary" href="/launches">
            Explore launches
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        }
      />
      <DashboardCard
        title="Your bookmarks"
        description="Only products saved by your account appear here."
      >
        <div className="dashboard-list-toolbar">
          <label className="dashboard-search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Search saved products</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search saved products"
            />
          </label>
          <label className="dashboard-select">
            <span className="sr-only">Saved category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {filtered.length ? (
          <ul className="dashboard-saved-list">
            {filtered.map((product) => (
              <li key={product.id}>
                <span className="dashboard-product-logo">
                  {product.logoUrl ? (
                    <Image
                      src={product.logoUrl}
                      alt=""
                      width={40}
                      height={40}
                      unoptimized
                    />
                  ) : (
                    <Bookmark size={21} aria-hidden="true" />
                  )}
                </span>
                <div>
                  <strong>{product.name}</strong>
                  <p>{product.tagline}</p>
                  <small>
                    {categories.find((item) => item.slug === product.category)
                      ?.name ?? product.category}
                  </small>
                </div>
                <div className="dashboard-row-actions">
                  <Link
                    href={`/launches/${product.slug}`}
                    aria-label={`View ${product.name}`}
                    title="View product"
                  >
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    aria-label={`Remove ${product.name} bookmark`}
                    title="Remove bookmark"
                    disabled={pendingIds.has(product.id)}
                    onClick={() => void remove(product.id)}
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <DashboardEmpty
            icon={Bookmark}
            title={
              items.length
                ? "No matching saved products"
                : "Make a little collection"
            }
            description={
              items.length
                ? "Try another search or category."
                : "No bookmarks are connected to this account. Explore launches and save the products you want to come back to."
            }
            action={items.length ? undefined : "Explore launches"}
            href={items.length ? undefined : "/launches"}
          />
        )}
      </DashboardCard>
    </>
  );
}
