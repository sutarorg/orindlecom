"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  CircleAlert,
  FileSearch,
  Inbox,
  LoaderCircle,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { adminService } from "@/lib/admin-service";

export function AdminBadge({
  children,
  tone = "neutral",
  dot = false,
}: {
  children: ReactNode;
  tone?: "neutral" | "green" | "yellow" | "red" | "blue";
  dot?: boolean;
}) {
  return (
    <span className={`admin-badge admin-badge-${tone}`}>
      {dot && <i aria-hidden="true" />}
      {children}
    </span>
  );
}

export function AdminButton({
  children,
  onClick,
  href,
  variant = "secondary",
  disabled = false,
  type = "button",
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
  type?: "button" | "submit";
  title?: string;
}) {
  const className = `admin-button admin-button-${variant}`;
  if (href)
    return (
      <Link className={className} href={href} title={title}>
        {children}
      </Link>
    );
  return (
    <button
      className={className}
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
    >
      {children}
    </button>
  );
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="admin-page-header">
      <div>
        <div className="admin-eyebrow">{eyebrow ?? "ORINDLE / ADMIN"}</div>
        <h1>
          {title}
          <span>.</span>
        </h1>
        <p>{description}</p>
      </div>
      {actions && <div className="admin-page-actions">{actions}</div>}
    </div>
  );
}

export function AdminPanel({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`admin-panel ${className}`}>
      {(title || action) && (
        <div className="admin-panel-header">
          <div>
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function AdminEmpty({
  title = "Nothing to show yet",
  description = "Records will appear here when they’re available.",
  icon = "inbox",
  children,
}: {
  title?: string;
  description?: string;
  icon?: "inbox" | "chart" | "search" | "shield";
  children?: ReactNode;
}) {
  const Icon = {
    inbox: Inbox,
    chart: ChartNoAxesCombined,
    search: FileSearch,
    shield: ShieldCheck,
  }[icon];
  return (
    <div className="admin-empty">
      <div className="admin-empty-icon">
        <Icon size={24} strokeWidth={1.7} aria-hidden="true" />
      </div>
      <strong>{title}</strong>
      <p>{description}</p>
      {children}
    </div>
  );
}

export function AdminNotice({
  title,
  children,
  tone = "neutral",
}: {
  title: string;
  children: ReactNode;
  tone?: "neutral" | "warning";
}) {
  return (
    <div className={`admin-notice admin-notice-${tone}`}>
      <CircleAlert size={19} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function AdminSearch({
  value,
  onChange,
  placeholder = "Search…",
  label = "Search records",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
}) {
  return (
    <label className="admin-search">
      <Search size={17} aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </label>
  );
}

export function AdminSelect({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  options: (string | { value: string; label: string })[];
  label: string;
}) {
  return (
    <label className="admin-select">
      <span className="sr-only">{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) =>
          typeof option === "string" ? (
            <option key={option} value={option}>
              {option === "all"
                ? "All statuses"
                : option.charAt(0).toUpperCase() +
                  option.slice(1).replaceAll("-", " ")}
            </option>
          ) : (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ),
        )}
      </select>
      <ChevronDown size={15} aria-hidden="true" />
    </label>
  );
}

export function AdminTable({
  caption,
  columns,
  children,
  empty,
  count = 0,
  noun = "records",
  minWidth = 700,
}: {
  caption: string;
  columns: string[];
  children?: ReactNode;
  empty?: ReactNode;
  count?: number;
  noun?: string;
  minWidth?: number;
}) {
  return (
    <>
      <div
        className="admin-table-scroll"
        tabIndex={0}
        role="region"
        aria-label={`${caption} table, scroll horizontally if needed`}
      >
        <table className="admin-table" style={{ minWidth }}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {children === undefined || children === null || children === false
              ? null
              : children}
          </tbody>
        </table>
      </div>
      {children === undefined || children === null || children === false ? (
        <div className="admin-table-empty">{empty ?? <AdminEmpty />}</div>
      ) : null}
      <div className="admin-table-footer">
        <span>
          {count}{" "}
          {count === 1
            ? noun.endsWith("ies")
              ? `${noun.slice(0, -3)}y`
              : noun.endsWith("s")
                ? noun.slice(0, -1)
                : noun
            : noun}
        </span>
        <span>
          Showing {count === 0 ? "0" : `1–${count}`} of {count}
        </span>
      </div>
    </>
  );
}

export type AdminActionRequest = {
  title: string;
  action: string;
  resource: string;
  resourceId?: string;
  description?: string;
  destructive?: boolean;
  reason?: boolean;
  metadata?: Record<string, unknown>;
};

export function AdminActionDialog({
  request,
  onClose,
}: {
  request: AdminActionRequest | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [success, setSuccess] = useState(false);
  const close = () => {
    setReason("");
    setError("");
    setResult("");
    setSuccess(false);
    onClose();
  };
  async function submit() {
    if (request?.reason !== false && reason.trim().length < 3) {
      setError("Enter a reason of at least 3 characters for the audit log.");
      return;
    }
    if (!request) return;
    setBusy(true);
    try {
      const response = await adminService.mutate({
        action: request.action,
        resource: request.resource,
        resourceId: request.resourceId,
        reason: reason.trim() || undefined,
        metadata: request.metadata,
      });
      setSuccess(response.ok);
      setResult(response.ok ? (request.action.toLowerCase() === "export" ? "The export was generated and recorded." : "The action was confirmed and recorded.") : response.message);
      if (response.ok) {
        if (request.action.toLowerCase() === "export" && response.data && typeof response.data === "object" && "csv" in response.data) {
          const csv = String(response.data.csv ?? "");
          const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
          const anchor = document.createElement("a"); anchor.href = url; anchor.download = `orindle-${request.resource.replace(/[^a-z0-9-]/gi, "-")}.csv`; anchor.click(); URL.revokeObjectURL(url);
        }
        if (request.action.toLowerCase() !== "export") router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open={!!request} onOpenChange={(open) => !open && close()}>
      <DialogContent className="admin-dialog">
        <DialogTitle>{request?.title ?? "Confirm action"}</DialogTitle>
        <DialogDescription>
          {request?.description ??
            (adminService.available ? "This action requires server-side authorization and an audit record." : "This action requires server-side authorization and an audit record. No change will be made until it is connected.")}
        </DialogDescription>
        {result ? (
          <div className="admin-action-result" role="status">
            {success ? <ShieldCheck size={22} aria-hidden="true" /> : <CircleAlert size={22} aria-hidden="true" />}
            <p>{result}</p>
          </div>
        ) : (
          <>
            <div className="admin-confirm-warning">
              <ShieldCheck size={20} aria-hidden="true" />
              <span>
                Administrative actions are audited. {adminService.available ? "Changes are saved only after server authorization." : "Frontend-only changes cannot be saved."}
              </span>
            </div>
            {request?.reason !== false && (
              <label className="admin-field">
                <span>
                  Reason <small>required</small>
                </span>
                <textarea
                  value={reason}
                  onChange={(event) => {
                    setReason(event.target.value);
                    setError("");
                  }}
                  rows={3}
                  placeholder="Explain why this action is needed…"
                  aria-invalid={!!error}
                  aria-describedby={error ? "admin-action-error" : undefined}
                />
                {error && (
                  <small id="admin-action-error" className="admin-error">
                    {error}
                  </small>
                )}
              </label>
            )}
          </>
        )}
        <div className="admin-dialog-actions">
          <AdminButton onClick={close}>
            {result ? "Close" : "Cancel"}
          </AdminButton>
          {!result && (
            <AdminButton
              onClick={submit}
              variant={request?.destructive ? "danger" : "primary"}
              disabled={busy}
            >
              {busy ? (
                <LoaderCircle
                  size={16}
                  className="admin-spin"
                  aria-hidden="true"
                />
              ) : (
                <Check size={16} aria-hidden="true" />
              )}
              {busy ? "Checking…" : "Confirm action"}
            </AdminButton>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function AdminExport({ onClick }: { onClick: () => void }) {
  return (
    <AdminButton onClick={onClick}>
      <ArrowDownToLine size={17} aria-hidden="true" />
      Export
    </AdminButton>
  );
}
export function AdminTextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link className="admin-text-link" href={href}>
      {children}
      <ArrowRight size={15} aria-hidden="true" />
    </Link>
  );
}
