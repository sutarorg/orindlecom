"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  adminDate,
  adminDateTime,
  adminDescriptions,
  adminMoney,
  filterAdminRows,
  crawlActionAllowed,
  type AdminData,
  type AdminPage,
} from "@/lib/admin";
import { categories } from "@/lib/config";
import {
  AdminActionDialog,
  AdminBadge,
  AdminButton,
  AdminEmpty,
  AdminExport,
  AdminNotice,
  AdminPageHeader,
  AdminPanel,
  AdminSearch,
  AdminSelect,
  AdminTable,
  type AdminActionRequest,
} from "@/components/admin-ui";

const recordConfig = {
  products: {
    title: "Products",
    columns: [
      "Product",
      "Owner",
      "Category",
      "Published",
      "Indexability",
      "Views",
      "Reports",
      "Status",
      "Actions",
    ],
    search: ["name", "owner", "category"],
    statuses: ["all", "published", "removed", "archived"],
    empty: "No products yet",
    explanation:
      "Published products will appear here when available. There is no approval queue.",
    noun: "products",
    min: 860,
  },
  users: {
    title: "Users",
    columns: [
      "User",
      "Email (admin only)",
      "Products",
      "Comments",
      "Reports",
      "Campaigns",
      "Status",
      "Actions",
    ],
    search: ["name", "email"],
    statuses: ["all", "active", "suspended"],
    empty: "No users yet",
    explanation:
      "User accounts and their activity will appear here when connected.",
    noun: "users",
    min: 800,
  },
  reports: {
    title: "Reports",
    columns: [
      "Target",
      "Type",
      "Reporter",
      "Reason",
      "Received",
      "Status",
      "Actions",
    ],
    search: ["target", "reporter", "reason"],
    statuses: ["all", "open", "dismissed", "resolved"],
    empty: "No reports to review",
    explanation:
      "Product, comment, user and advertisement reports will appear here.",
    noun: "reports",
    min: 760,
  },
  bookings: {
    title: "Bookings",
    columns: [
      "Booking",
      "Campaign / owner",
      "Placement",
      "Reservation / paid period",
      "Expires",
      "Provider ID",
      "State",
      "Issue",
      "Actions",
    ],
    search: ["campaign", "owner", "id", "providerId"],
    statuses: ["all", "reserved", "paid", "expired", "issue"],
    empty: "No bookings yet",
    explanation:
      "Reservations and paid periods will appear when the booking service is connected.",
    noun: "bookings",
    min: 920,
  },
  orders: {
    title: "Orders",
    columns: [
      "Order / provider ID",
      "User / campaign",
      "Amount",
      "Provider status",
      "Confirmed",
      "Created",
      "Actions",
    ],
    search: ["id", "providerId", "user", "campaign"],
    statuses: ["all", "succeeded", "failed", "refunded", "disputed"],
    empty: "No orders yet",
    explanation:
      "Dodo payment records will appear here when provider data is connected.",
    noun: "orders",
    min: 860,
  },
  subscriptions: {
    title: "Subscriptions",
    columns: [
      "Subscription / provider ID",
      "User / campaign",
      "Plan",
      "Monthly amount",
      "Renewal / cancellation",
      "Status",
      "Actions",
    ],
    search: ["id", "providerId", "user", "campaign"],
    statuses: ["all", "active", "renewing", "cancelled", "on-hold", "ended"],
    empty: "No subscriptions yet",
    explanation:
      "Provider-confirmed subscription and renewal states will appear here.",
    noun: "subscriptions",
    min: 900,
  },
  crawls: {
    title: "Crawls",
    columns: [
      "URL / owner",
      "Status",
      "Pages",
      "Screenshots",
      "AI",
      "Runtime",
      "Errors",
      "Actions",
    ],
    search: ["url", "owner", "error"],
    statuses: [
      "all",
      "queued",
      "running",
      "completed",
      "partial",
      "failed",
      "cancelled",
    ],
    empty: "No crawl jobs yet",
    explanation:
      "Queued and running jobs will appear when the crawler is connected.",
    noun: "jobs",
    min: 880,
  },
  seo: {
    title: "SEO",
    columns: [
      "Path",
      "Indexability",
      "Metadata",
      "Canonical",
      "Sitemap",
      "Search Console",
      "Actions",
    ],
    search: ["path"],
    statuses: ["all"],
    empty: "No SEO records yet",
    explanation:
      "Page-level indexing and metadata signals will appear when connected.",
    noun: "pages",
    min: 750,
  },
  "audit-logs": {
    title: "Audit logs",
    columns: [
      "Actor",
      "Action",
      "Resource",
      "Time (UTC)",
      "Reason",
      "Metadata",
    ],
    search: ["actor", "action", "resource", "reason"],
    statuses: ["all"],
    empty: "No audit entries yet",
    explanation:
      "Actions, actors and reasons will appear here when recorded by the server.",
    noun: "entries",
    min: 780,
  },
} as const;

type RecordPage = keyof typeof recordConfig;
const pageKey = {
  products: "products",
  users: "users",
  reports: "reports",
  bookings: "bookings",
  orders: "orders",
  subscriptions: "subscriptions",
  crawls: "crawls",
  seo: "seo",
  "audit-logs": "audit",
} as const;

function statusBadge(value: string) {
  const tone = [
    "published",
    "active",
    "succeeded",
    "completed",
    "resolved",
    "indexed",
  ].includes(value)
    ? "green"
    : [
          "removed",
          "suspended",
          "failed",
          "issue",
          "disputed",
          "cancelled",
          "excluded",
        ].includes(value)
      ? "red"
      : [
            "paused",
            "reserved",
            "partial",
            "on-hold",
            "running",
            "queued",
            "renewing",
            "open",
          ].includes(value)
        ? "yellow"
        : "neutral";
  return (
    <AdminBadge tone={tone} dot>
      {value.replaceAll("-", " ")}
    </AdminBadge>
  );
}

function actionButton(
  label: string,
  callback: () => void,
  destructive = false,
) {
  return (
    <button
      key={label}
      type="button"
      className={`admin-row-action ${destructive ? "danger" : ""}`}
      onClick={callback}
    >
      {label}
    </button>
  );
}

export function AdminRecords({
  page,
  data,
}: {
  page: RecordPage;
  data: AdminData;
}) {
  const config = recordConfig[page];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [request, setRequest] = useState<AdminActionRequest | null>(null);
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editIndexable, setEditIndexable] = useState(false);
  const [reportType, setReportType] = useState("all");
  const [seoFilter, setSeoFilter] = useState("all");
  const [reviewedProduct, setReviewedProduct] = useState<Record<
    string,
    unknown
  > | null>(null);
  const rows = data[pageKey[page]] as unknown as Record<string, unknown>[];
  const filtered = filterAdminRows(rows, query, status, [
    ...config.search,
  ] as (keyof Record<string, unknown>)[])
    .filter(
      (row) =>
        page !== "reports" || reportType === "all" || row.type === reportType,
    )
    .filter(
      (row) =>
        page !== "seo" ||
        seoFilter === "all" ||
        (seoFilter === "indexable" && row.indexable) ||
        (seoFilter === "noindex" && !row.indexable) ||
        (seoFilter === "metadata" && !row.metadata) ||
        (seoFilter === "canonical" && !row.canonical) ||
        (seoFilter === "sitemap" && !row.sitemap) ||
        (seoFilter === "console" && row.searchConsole === "not-connected"),
    );
  const ask = (
    title: string,
    action: string,
    resource: string,
    id?: string,
    destructive = false,
  ) => setRequest({ title, action, resource, resourceId: id, destructive });
  const inspect = (row: Record<string, unknown>) => setDetail(row);
  function actions(row: Record<string, unknown>) {
    const id = String(row.id ?? "");
    const inspectButton = actionButton("Inspect", () => inspect(row));
    if (page === "products")
      return (
        <>
          {inspectButton}
          {row.status === "published" && row.slug && (
            <Link
              className="admin-row-action"
              href={`/launches/${row.slug}`}
              target="_blank"
              rel="noreferrer"
            >
              Open <ArrowUpRight size={12} aria-hidden="true" />
            </Link>
          )}
          {actionButton("Edit", () => {
            setEditing(row);
            setEditName(String(row.name ?? ""));
            setEditCategory(String(row.category ?? ""));
            setEditIndexable(Boolean(row.indexable));
          })}
          {row.status === "published"
            ? actionButton(
                "Remove",
                () => ask("Remove product", "Remove", "product", id, true),
                true,
              )
            : actionButton("Restore", () =>
                ask("Restore product", "Restore", "product", id),
              )}
          {row.status !== "archived" &&
            actionButton(
              "Archive",
              () => ask("Archive product", "Archive", "product", id, true),
              true,
            )}
          {actionButton("Review reports", () => setReviewedProduct(row))}
        </>
      );
    if (page === "users")
      return (
        <>
          {inspectButton}
          {actionButton(
            row.status === "suspended" ? "Restore" : "Suspend",
            () =>
              ask(
                row.status === "suspended" ? "Restore user" : "Suspend user",
                row.status === "suspended" ? "Restore" : "Suspend",
                "user",
                id,
                row.status !== "suspended",
              ),
            row.status !== "suspended",
          )}
        </>
      );
    if (page === "reports")
      return (
        <>
          {inspectButton}
          {actionButton("Dismiss", () =>
            ask("Dismiss report", "Dismiss", "report", id),
          )}
          {row.type !== "user" &&
            actionButton(
              "Remove",
              () =>
                ask("Remove reported content", "Remove", "report", id, true),
              true,
            )}
          {row.type !== "user" &&
            actionButton("Restore", () =>
              ask("Restore reported content", "Restore", "report", id),
            )}
          {row.type === "user" &&
            actionButton(
              "Suspend user",
              () => ask("Suspend reported user", "Suspend", "user", id, true),
              true,
            )}
        </>
      );
    if (page === "crawls")
      return (
        <>
          {inspectButton}
          {crawlActionAllowed(
            row as unknown as Parameters<typeof crawlActionAllowed>[0],
            "retry",
          ) &&
            actionButton("Retry", () =>
              ask("Retry crawl", "Retry", "crawl", id),
            )}
          {crawlActionAllowed(
            row as unknown as Parameters<typeof crawlActionAllowed>[0],
            "cancel",
          ) &&
            actionButton(
              "Cancel",
              () => ask("Cancel queued crawl", "Cancel", "crawl", id, true),
              true,
            )}
        </>
      );
    if (page === "seo")
      return (
        <>
          {inspectButton}
          {actionButton("Check", () => ask("Check SEO", "Check", "page", id))}
        </>
      );
    if (page === "orders" || page === "subscriptions" || page === "bookings")
      return (
        <>
          {inspectButton}
          {(page === "orders" || page === "subscriptions") && (
            <a
              className="admin-row-action"
              href="https://app.dodopayments.com/"
              target="_blank"
              rel="noreferrer"
            >
              Dodo <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          )}
          {page === "orders" &&
            actionButton(
              "Refund / dispute",
              () =>
                ask(
                  "Manage refund or dispute",
                  "Manage refund or dispute for",
                  "order",
                  id,
                  true,
                ),
              true,
            )}
          {page === "subscriptions" &&
            actionButton("Manage", () =>
              ask("Manage subscription", "Manage", "subscription", id),
            )}
        </>
      );
    return inspectButton;
  }
  function cells(row: Record<string, unknown>) {
    const text = (key: string) => String(row[key] ?? "—");
    switch (page) {
      case "products":
        return (
          <>
            <td>
              <strong>{text("name")}</strong>
            </td>
            <td>{text("owner")}</td>
            <td>{text("category")}</td>
            <td>{adminDate(String(row.publishedAt ?? ""))}</td>
            <td>
              {row.indexable
                ? statusBadge("indexable")
                : statusBadge("noindex")}
            </td>
            <td>{text("views")}</td>
            <td>{text("reports")}</td>
            <td>{statusBadge(text("status"))}</td>
          </>
        );
      case "users":
        return (
          <>
            <td>
              <strong>{text("name")}</strong>
            </td>
            <td>{text("email")}</td>
            <td>{text("products")}</td>
            <td>{text("comments")}</td>
            <td>{text("reports")}</td>
            <td>{text("campaigns")}</td>
            <td>{statusBadge(text("status"))}</td>
          </>
        );
      case "reports":
        return (
          <>
            <td>
              <strong>{text("target")}</strong>
            </td>
            <td>{text("type")}</td>
            <td>{text("reporter")}</td>
            <td>{text("reason")}</td>
            <td>{adminDate(String(row.createdAt ?? ""))}</td>
            <td>{statusBadge(text("status"))}</td>
          </>
        );
      case "bookings":
        return (
          <>
            <td>
              <strong>{text("id")}</strong>
            </td>
            <td>
              {text("campaign")}
              <small>{text("owner")}</small>
            </td>
            <td>{text("type")}</td>
            <td>
              {adminDate(String(row.startsAt ?? ""))} –{" "}
              {adminDate(String(row.endsAt ?? ""))}
            </td>
            <td>{adminDate(String(row.endsAt ?? ""))}</td>
            <td>{text("providerId")}</td>
            <td>{statusBadge(text("state"))}</td>
            <td>{text("issue")}</td>
          </>
        );
      case "orders":
        return (
          <>
            <td>
              <strong>{text("id")}</strong>
              <small>{text("providerId")}</small>
            </td>
            <td>
              {text("user")}
              <small>{text("campaign")}</small>
            </td>
            <td>
              {adminMoney(
                Number(row.amount ?? 0),
                String(row.currency ?? "USD"),
              )}
            </td>
            <td>{statusBadge(text("status"))}</td>
            <td>{row.confirmed ? "Provider confirmed" : "Unverified"}</td>
            <td>{adminDate(String(row.createdAt ?? ""))}</td>
          </>
        );
      case "subscriptions":
        return (
          <>
            <td>
              <strong>{text("id")}</strong>
              <small>{text("providerId")}</small>
            </td>
            <td>
              {text("user")}
              <small>{text("campaign")}</small>
            </td>
            <td>{text("type")}</td>
            <td>
              {adminMoney(
                Number(row.amount ?? 0),
                String(row.currency ?? "USD"),
              )}
            </td>
            <td>
              {adminDate(String(row.renewal ?? ""))}
              <small>
                {row.cancellation
                  ? `Cancel: ${adminDate(String(row.cancellation))}`
                  : "—"}
              </small>
            </td>
            <td>{statusBadge(text("status"))}</td>
          </>
        );
      case "crawls":
        return (
          <>
            <td>
              <strong>{text("url")}</strong>
              <small>{text("owner")}</small>
            </td>
            <td>{statusBadge(text("status"))}</td>
            <td>{text("pages")}</td>
            <td>{text("screenshots")}</td>
            <td>{text("ai")}</td>
            <td>{row.runtime ? `${row.runtime} s` : "—"}</td>
            <td>{text("error")}</td>
          </>
        );
      case "seo":
        return (
          <>
            <td>
              <strong>{text("path")}</strong>
            </td>
            <td>{row.indexable ? "Indexable" : "Noindex"}</td>
            <td>{row.metadata ? "Present" : "Missing"}</td>
            <td>{row.canonical ? "Present" : "Missing"}</td>
            <td>{row.sitemap ? "Included" : "Not included"}</td>
            <td>{statusBadge(text("searchConsole"))}</td>
          </>
        );
      case "audit-logs":
        return (
          <>
            <td>
              <strong>{text("actor")}</strong>
            </td>
            <td>{text("action")}</td>
            <td>{text("resource")}</td>
            <td>{adminDateTime(String(row.time ?? ""))}</td>
            <td>{text("reason")}</td>
            <td>
              <button
                type="button"
                className="admin-row-action"
                onClick={() => inspect(row)}
              >
                View metadata
              </button>
            </td>
          </>
        );
    }
  }
  const connected = data.settings !== undefined;
  const note =
    page === "audit-logs"
      ? connected ? "Audit entries are immutable to normal admins. Only server-authorized actions are recorded." : "Audit entries are immutable to normal admins. No entry is created by this frontend."
      : page === "orders" || page === "subscriptions"
        ? "Dodo is the only operational payment provider. Provider-confirmed records alone can count as revenue."
        : page === "users"
          ? "Email addresses are admin-only. No passwords, credentials or card data are shown."
          : page === "seo"
            ? "Search Console status is not connected. No index, traffic or ranking data is invented."
            : page === "crawls"
              ? "Queued jobs can be cancelled; failed and partial jobs can be retried when connected. Running jobs are not interrupted here."
              : connected ? "Actions require server-side authorization and an audit reason. No change is fabricated." : "Frontend-only actions return explicit unavailable feedback. No change or audit record is fabricated.";
  return (
    <>
      <AdminPageHeader
        eyebrow={
          page === "audit-logs" ? "ACCOUNTABILITY / ADMIN" : "MANAGE / ADMIN"
        }
        title={config.title}
        description={adminDescriptions[page as AdminPage]}
        actions={
          page === "products" ? (
            <AdminButton href="/launches">
              <ArrowUpRight size={17} aria-hidden="true" />
              Public directory
            </AdminButton>
          ) : page === "audit-logs" ? (
            <AdminBadge>
              <ShieldCheck size={14} aria-hidden="true" />
              Read only
            </AdminBadge>
          ) : page === "orders" || page === "subscriptions" ? (
            <a
              className="admin-button admin-button-secondary"
              href="https://app.dodopayments.com/"
              target="_blank"
              rel="noreferrer"
            >
              Open Dodo <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          ) : (
            <AdminExport
              onClick={() =>
                setRequest({
                  title: `Export ${config.title.toLowerCase()}`,
                  action: "Export",
                  resource: page,
                  reason: false,
                  description: connected
                    ? "Export these records as a CSV. The export is recorded in the audit log."
                    : "Data export isn’t connected yet. No file will be downloaded or generated.",
                })
              }
            />
          )
        }
      />
      <div className="admin-record-summary">
        <div>
          <span>Total {config.noun}</span>
          <strong>{rows.length}</strong>
        </div>
        {page === "products" && (
          <div>
            <span>Published</span>
            <strong>
              {rows.filter((row) => row.status === "published").length}
            </strong>
          </div>
        )}
        {page === "reports" && (
          <div>
            <span>Open reports</span>
            <strong>
              {rows.filter((row) => row.status === "open").length}
            </strong>
          </div>
        )}
        {page === "crawls" && (
          <div>
            <span>Queued / running</span>
            <strong>
              {
                rows.filter(
                  (row) => row.status === "queued" || row.status === "running",
                ).length
              }
            </strong>
          </div>
        )}
        {page === "orders" && (
          <div>
            <span>Confirmed revenue</span>
            <strong>
              {adminMoney(
                data.orders
                  .filter(
                    (order) => order.confirmed && order.status === "succeeded",
                  )
                  .reduce((sum, order) => sum + order.amount, 0),
              )}
            </strong>
          </div>
        )}
        {page === "subscriptions" && (
          <div>
            <span>Provider-confirmed recurring</span>
            <strong>
              {adminMoney(
                data.subscriptions
                  .filter(
                    (subscription) =>
                      subscription.confirmed &&
                      (subscription.status === "active" ||
                        subscription.status === "renewing"),
                  )
                  .reduce((sum, subscription) => sum + subscription.amount, 0),
              )}
            </strong>
          </div>
        )}
        <div>
          <span>Data source</span>
          <strong>
            <AdminBadge tone={connected ? "green" : "yellow"} dot>
              {connected ? "Connected" : "Not connected"}
            </AdminBadge>
          </strong>
        </div>
      </div>
      <AdminPanel
        title={
          config.title === "Audit logs"
            ? "Administrative history"
            : `All ${config.noun}`
        }
        description={
          page === "products"
            ? "Published, removed and archived products only."
            : page === "audit-logs"
              ? "Actor, action, resource, time and reason."
              : `Search and filter ${config.noun}.`
        }
        action={
          <AdminBadge>
            {filtered.length} {config.noun}
          </AdminBadge>
        }
      >
        <div className="admin-table-toolbar">
          <AdminSearch
            value={query}
            onChange={setQuery}
            placeholder={`Search ${config.noun}…`}
          />
          {config.statuses.length > 1 && (
            <AdminSelect
              value={status}
              onChange={setStatus}
              options={[...config.statuses]}
              label="Filter by status"
            />
          )}
          {page === "reports" && (
            <AdminSelect
              value={reportType}
              onChange={setReportType}
              options={[
                { value: "all", label: "All report types" },
                "product",
                "comment",
                "user",
                "advertisement",
              ]}
              label="Filter by report type"
            />
          )}
          {page === "seo" && (
            <AdminSelect
              value={seoFilter}
              onChange={setSeoFilter}
              options={[
                { value: "all", label: "All SEO states" },
                { value: "indexable", label: "Indexable" },
                { value: "noindex", label: "Noindex" },
                { value: "metadata", label: "Missing metadata" },
                { value: "canonical", label: "Missing canonical" },
                { value: "sitemap", label: "Missing sitemap" },
                { value: "console", label: "Search Console not connected" },
              ]}
              label="Filter SEO state"
            />
          )}
        </div>
        <AdminTable
          caption={config.title}
          columns={[...config.columns]}
          count={filtered.length}
          noun={config.noun}
          minWidth={config.min}
          empty={
            <AdminEmpty
              title={
                query ||
                status !== "all" ||
                reportType !== "all" ||
                seoFilter !== "all"
                  ? "No matching records"
                  : config.empty
              }
              description={
                query ||
                status !== "all" ||
                reportType !== "all" ||
                seoFilter !== "all"
                  ? "Try a different search or clear the filters."
                  : config.explanation
              }
              icon={page === "audit-logs" ? "shield" : "search"}
            >
              {query ||
              status !== "all" ||
              reportType !== "all" ||
              seoFilter !== "all" ? (
                <AdminButton
                  onClick={() => {
                    setQuery("");
                    setStatus("all");
                    setReportType("all");
                    setSeoFilter("all");
                  }}
                >
                  Clear filters
                </AdminButton>
              ) : page === "products" ? (
                <AdminButton href="/launches">
                  View public directory{" "}
                  <ArrowRight size={15} aria-hidden="true" />
                </AdminButton>
              ) : null}
            </AdminEmpty>
          }
        >
          {filtered.length
            ? filtered.map((row) => (
                <tr key={String(row.id)}>
                  {cells(row)}
                  {page !== "audit-logs" && (
                    <td>
                      <div className="admin-row-actions">{actions(row)}</div>
                    </td>
                  )}
                </tr>
              ))
            : undefined}
        </AdminTable>
      </AdminPanel>
      <AdminNotice
        title={
          page === "audit-logs"
            ? "Read-only audit history"
            : "Operational boundary"
        }
      >
        {note}
      </AdminNotice>
      <AdminActionDialog request={request} onClose={() => setRequest(null)} />
      <Dialog
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <DialogContent className="admin-dialog">
          <DialogTitle>Edit product</DialogTitle>
          <DialogDescription>
            Changes require an audited server-side update. Nothing is saved by
            this frontend.
          </DialogDescription>
          <label className="admin-field">
            <span>Product name</span>
            <input
              value={editName}
              onChange={(event) => setEditName(event.target.value)}
            />
          </label>
          <label className="admin-field">
            <span>Category</span>
            <select
              value={editCategory}
              onChange={(event) => setEditCategory(event.target.value)}
            >
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-field admin-checkbox">
            <span>Indexable</span>
            <input
              type="checkbox"
              checked={editIndexable}
              onChange={(event) => setEditIndexable(event.target.checked)}
            />
          </label>
          <div className="admin-dialog-actions">
            <AdminButton onClick={() => setEditing(null)}>Cancel</AdminButton>
            <AdminButton
              variant="primary"
              onClick={() => {
                if (!editing) return;
                const id = String(editing.id ?? "");
                setEditing(null);
                setRequest({
                  title: "Save product changes",
                  action: "Edit",
                  resource: "product",
                  resourceId: id,
                  metadata: {
                    name: editName,
                    category: editCategory,
                    indexable: editIndexable,
                  },
                });
              }}
            >
              Save changes
            </AdminButton>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!reviewedProduct}
        onOpenChange={(open) => !open && setReviewedProduct(null)}
      >
        <DialogContent className="admin-dialog">
          <DialogTitle>Product reports</DialogTitle>
          <DialogDescription>
            Reports related to{" "}
            {reviewedProduct
              ? String(reviewedProduct.name ?? "this product")
              : "this product"}
            .
          </DialogDescription>
          {data.reports.filter(
            (report) =>
              reviewedProduct &&
              (report.target === reviewedProduct.id ||
                report.target === reviewedProduct.name),
          ).length ? (
            <ul className="admin-activity">
              {data.reports
                .filter(
                  (report) =>
                    reviewedProduct &&
                    (report.target === reviewedProduct.id ||
                      report.target === reviewedProduct.name),
                )
                .map((report) => (
                  <li key={report.id}>
                    <div>
                      <strong>{report.reason}</strong>
                      <small>
                        {report.status} · {report.reporter}
                      </small>
                    </div>
                  </li>
                ))}
            </ul>
          ) : (
            <AdminEmpty
              title="No reports for this product"
              description="No related report is available in the current data."
              icon="shield"
            />
          )}
          <div className="admin-dialog-actions">
            <AdminButton onClick={() => setReviewedProduct(null)}>
              Close
            </AdminButton>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={!!detail} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="admin-dialog">
          <DialogTitle>Record details</DialogTitle>
          <DialogDescription>
            Available record data only. No credentials or card data are
            displayed.
          </DialogDescription>
          <dl className="admin-detail-list">
            {detail &&
              Object.entries(detail)
                .filter(
                  ([key]) =>
                    !["password", "secret", "card", "credentials"].includes(
                      key,
                    ),
                )
                .map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>
                      {typeof value === "object"
                        ? JSON.stringify(value)
                        : String(value ?? "—")}
                    </dd>
                  </div>
                ))}
          </dl>
          <div className="admin-dialog-actions">
            <AdminButton onClick={() => setDetail(null)}>Close</AdminButton>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
