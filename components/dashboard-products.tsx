"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Copy,
  FilePenLine,
  Package,
  Pencil,
  Rocket,
  Search,
} from "lucide-react";
import { categories } from "@/lib/config";
import {
  dashboardDate,
  dashboardFilter,
  dashboardNumber,
  dashboardProductHref,
} from "@/lib/dashboard";
import type { DashboardProduct } from "@/lib/dashboard";
import { dashboardService } from "@/lib/dashboard-service";
import {
  DashboardCard,
  DashboardConfirm,
  DashboardEmpty,
  DashboardPageHeading,
} from "@/components/dashboard-ui";
import { useDashboardFeedback } from "@/components/dashboard-feedback";
import { absoluteUrl } from "@/lib/paths";

export function DashboardProducts({
  products,
}: {
  products: DashboardProduct[];
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [items, setItems] = useState(products);
  const notify = useDashboardFeedback();
  const filtered = dashboardFilter(items, search, "all", status);
  async function copy(product: DashboardProduct) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard");
      await navigator.clipboard.writeText(
        absoluteUrl(`/launches/${product.slug}`),
      );
      notify({ message: "Product link copied.", tone: "success" });
    } catch {
      notify({
        message:
          "We couldn’t copy that link. You can copy it from the public product page.",
        tone: "error",
      });
    }
  }
  return (
    <>
      <DashboardPageHeading
        eyebrow="YOUR WORK"
        title="My products"
        description="Everything you’ve launched, in one useful place."
        actions={
          <Link
            href="/dashboard/products/new"
            className="button button-primary"
          >
            <Rocket size={17} aria-hidden="true" />
            Launch a product
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        }
      />
      <DashboardCard
        title="Your products"
        description="Published, archived and removed products are shown only when they belong to your account."
      >
        <div className="dashboard-list-toolbar">
          <label className="dashboard-search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Search products</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your products"
            />
          </label>
          <label className="dashboard-select">
            <span className="sr-only">Product status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
              <option value="removed">Removed</option>
            </select>
          </label>
        </div>
        {items.length > 0 && (
          <div className="dashboard-table-scroll">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Published</th>
                  <th>Views</th>
                  <th>Outbound</th>
                  <th>Upvotes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="dashboard-product-cell">
                        <span className="dashboard-product-logo">
                          {product.logoUrl ? (
                            <Image
                              src={product.logoUrl}
                              alt=""
                              width={38}
                              height={38}
                              unoptimized
                            />
                          ) : (
                            <Package size={20} aria-hidden="true" />
                          )}
                        </span>
                        <div>
                          <strong>{product.name}</strong>
                          <small>{product.tagline}</small>
                          {product.featured && (
                            <span className="dashboard-chip">Featured</span>
                          )}
                          <span className="dashboard-status">
                            {product.status}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      {categories.find(
                        (category) => category.slug === product.category,
                      )?.name ?? product.category}
                    </td>
                    <td>{dashboardDate(product.publishedAt)}</td>
                    <td>{dashboardNumber(product.views)}</td>
                    <td>{dashboardNumber(product.outboundClicks)}</td>
                    <td>{dashboardNumber(product.upvotes)}</td>
                    <td>
                      <div className="dashboard-row-actions">
                        {product.status === "published" && (
                          <Link
                            href={`/launches/${product.slug}`}
                            aria-label={`View ${product.name}`}
                            title="View public page"
                          >
                            <ArrowUpRight size={17} aria-hidden="true" />
                          </Link>
                        )}
                        <Link
                          href={dashboardProductHref(product.id)}
                          aria-label={`Edit ${product.name}`}
                          title="Edit"
                        >
                          <Pencil size={17} aria-hidden="true" />
                        </Link>
                        {product.status === "published" && (
                          <button
                            type="button"
                            aria-label={`Copy ${product.name} link`}
                            title="Copy link"
                            onClick={() => void copy(product)}
                          >
                            <Copy size={17} aria-hidden="true" />
                          </button>
                        )}
                        <Link
                          href={`${dashboardProductHref(product.id)}#changelog`}
                          aria-label={`Publish an update for ${product.name}`}
                          title="Publish update"
                        >
                          <FilePenLine size={17} aria-hidden="true" />
                        </Link>
                        {product.status !== "archived" && (
                          <DashboardConfirm
                            title="Archive this product?"
                            description="Archiving removes it from the public launch board. Your ownership and history remain intact."
                            button="Archive"
                            confirm="Archive product"
                            action={async () => {
                              const result =
                                await dashboardService.archiveProduct(
                                  product.id,
                                );
                              if (result.ok)
                                setItems((current) =>
                                  current.map((item) =>
                                    item.id === product.id
                                      ? { ...item, status: "archived" }
                                      : item,
                                  ),
                                );
                              return result;
                            }}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!filtered.length && (
          <DashboardEmpty
            icon={Package}
            title={
              items.length
                ? "No matching products"
                : "Your first launch belongs here"
            }
            description={
              items.length
                ? "Try another search or status filter."
                : "No products are connected to this account. Launch something you’ve made and it’ll appear here once it’s published."
            }
            action={items.length ? undefined : "Launch a product"}
            href={items.length ? undefined : "/dashboard/products/new"}
          />
        )}
      </DashboardCard>
    </>
  );
}
