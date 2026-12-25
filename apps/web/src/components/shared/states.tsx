import type { ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, Inbox, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Polished empty / error / loading states (UI blueprint §8.3).
 * These are first-class UI — never fake data to fill a gap.
 */

function StateShell({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center",
        className,
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {icon}
      </span>
      <div className="space-y-1.5">
        <p className="text-base font-semibold text-foreground">{title}</p>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon = "inbox",
  className,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: "inbox" | "search" | "error";
  className?: string;
}) {
  const icons = {
    inbox: <Inbox className="size-5" aria-hidden="true" />,
    search: <SearchX className="size-5" aria-hidden="true" />,
    error: <AlertCircle className="size-5" aria-hidden="true" />,
  };
  return (
    <StateShell
      icon={icons[icon]}
      title={title}
      description={description}
      action={action}
      className={className}
    />
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  action,
  className,
}: {
  title?: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <StateShell
      icon={<AlertCircle className="size-5" aria-hidden="true" />}
      title={title}
      description={description}
      action={action}
      className={className}
    />
  );
}

/** First-use empty state for the homepage Top-3 module. */
export function FirstLaunchState({ className }: { className?: string }) {
  return (
    <StateShell
      icon={<Inbox className="size-5" aria-hidden="true" />}
      title="No launches yet — be the first"
      description="ORINDLE publishes products instantly after automated validation. Add your website, review the details and go live in minutes."
      action={
        <Button asChild className="mt-1">
          <Link href="/submit">Launch your product</Link>
        </Button>
      }
      className={className}
    />
  );
}

/** Skeleton row preserving list dimensions (no layout shift). */
export function SkeletonRow({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center gap-4 rounded-xl border border-border bg-card p-4",
        className,
      )}
      aria-hidden="true"
    >
      <div className="size-10 animate-pulse rounded-lg bg-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-40 animate-pulse rounded bg-muted" />
        <div className="h-3 w-64 max-w-full animate-pulse rounded bg-muted" />
      </div>
      <div className="h-8 w-16 animate-pulse rounded-md bg-muted" />
    </div>
  );
}
