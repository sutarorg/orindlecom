"use client";

import Link from "next/link";
import { cloneElement, isValidElement, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { ArrowRight, ChevronRight, Info, LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useDashboardFeedback } from "@/components/dashboard-feedback";
import type { DashboardResult } from "@/lib/dashboard-service";

export function DashboardPageHeading({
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
    <header className="dashboard-page-heading">
      <div>
        {eyebrow && <span className="dashboard-eyebrow">{eyebrow}</span>}
        <h1>
          {title}
          <span>.</span>
        </h1>
        <p>{description}</p>
      </div>
      {actions && <div className="dashboard-page-actions">{actions}</div>}
    </header>
  );
}

export function DashboardCard({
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
    <section className={`dashboard-card ${className}`}>
      {(title || action) && (
        <div className="dashboard-card-heading">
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

export function DashboardEmpty({
  icon: Icon,
  title,
  description,
  action,
  href,
  compact = false,
}: {
  icon: React.ElementType | React.ReactElement;
  title: string;
  description: string;
  action?: string;
  href?: string;
  compact?: boolean;
}) {
  const Component = Icon as React.ElementType;
  return (
    <div
      className={`dashboard-empty ${compact ? "dashboard-empty-compact" : ""}`}
    >
      <span className="dashboard-empty-icon">
        {isValidElement(Icon) ? (
          Icon
        ) : (
          <Component size={26} strokeWidth={1.8} aria-hidden="true" />
        )}
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && href && (
        <Link href={href} className="button button-primary">
          {action}
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export function DashboardNotice({ children }: { children: ReactNode }) {
  return (
    <div className="dashboard-notice">
      <Info size={19} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function DashboardBreadcrumb({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="dashboard-breadcrumb">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`}>
          {index > 0 && <ChevronRight size={13} aria-hidden="true" />}
          {item.href ? (
            <Link href={item.href}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function DashboardTabs({
  tabs,
  active,
  onChange,
  label,
  panelId,
  idPrefix,
}: {
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
  label: string;
  panelId?: string;
  idPrefix?: string;
}) {
  const generated = useId();
  const id = idPrefix ?? generated;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  function keyboard(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft")
      next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  }
  return (
    <div className="dashboard-tabs" role="tablist" aria-label={label}>
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          id={`${id}-${tab.id}`}
          ref={(element) => {
            refs.current[index] = element;
          }}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          aria-controls={panelId ?? undefined}
          tabIndex={active === tab.id ? 0 : -1}
          className={active === tab.id ? "active" : ""}
          onClick={() => onChange(tab.id)}
          onKeyDown={(event) => keyboard(event, index)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function DashboardField({
  label,
  hint,
  error,
  children,
  optional = false,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  optional?: boolean;
}) {
  const generated = useId();
  const hintId = `${generated}-hint`;
  const errorId = `${generated}-error`;
  const child = isValidElement<{
    id?: string;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
  }>(children)
    ? children
    : null;
  const fieldId = child?.props.id ?? generated;
  const descriptions =
    [
      child?.props["aria-describedby"],
      hint ? hintId : null,
      error ? errorId : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  const control = child
    ? cloneElement(child, {
        id: fieldId,
        "aria-describedby": descriptions,
        "aria-invalid": error ? true : child.props["aria-invalid"],
      })
    : children;
  return (
    <div className={`dashboard-field ${error ? "dashboard-field-error" : ""}`}>
      <label htmlFor={fieldId}>
        {label}
        {optional && <small>Optional</small>}
      </label>
      {control}
      {hint && <small id={hintId}>{hint}</small>}
      {error && (
        <strong id={errorId} role="alert">
          {error}
        </strong>
      )}
    </div>
  );
}

export function DashboardConfirm({
  title,
  description,
  button,
  confirm,
  children,
  action,
  requireText,
}: {
  title: string;
  description: string;
  button: string;
  confirm: string;
  children?: ReactNode;
  action: () => Promise<DashboardResult<unknown>>;
  requireText?: string;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  const notify = useDashboardFeedback();
  async function submit() {
    if (lock.current || (requireText && value !== requireText)) return;
    lock.current = true;
    setPending(true);
    try {
      const result = await action();
      if (!result.ok) notify({ message: result.message, tone: "info" });
      else {
        notify({ message: "Request completed.", tone: "success" });
        setOpen(false);
      }
    } catch {
      notify({
        message: "We couldn’t complete that request. Nothing was changed.",
        tone: "error",
      });
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) setValue("");
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="button button-outline dashboard-danger"
        >
          {button}
        </button>
      </DialogTrigger>
      <DialogContent className="dashboard-dialog">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        {children}
        {requireText && (
          <label className="dashboard-field">
            <span>
              Type <strong>{requireText}</strong> to confirm
            </span>
            <input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              autoComplete="off"
            />
          </label>
        )}
        <div className="dashboard-dialog-actions">
          <Button variant="outline" onClick={() => setOpen(false)}>
            <X size={15} aria-hidden="true" />
            Cancel
          </Button>
          <Button
            className="dashboard-danger"
            disabled={pending || (!!requireText && value !== requireText)}
            onClick={submit}
          >
            {pending ? (
              <LoaderCircle
                className="dashboard-spin"
                size={16}
                aria-hidden="true"
              />
            ) : null}
            {confirm}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function DashboardUnavailableButton({
  children,
  message,
  className = "button button-outline",
}: {
  children: ReactNode;
  message: string;
  className?: string;
}) {
  const notify = useDashboardFeedback();
  return (
    <button
      type="button"
      className={className}
      onClick={() => notify({ message })}
    >
      {children}
    </button>
  );
}
