import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

/** Consistent section heading with optional "view all" link. */
export function SectionHeading({
  title,
  description,
  action,
  className,
  id,
}: {
  title: string;
  description?: string;
  action?: { label: string; href: string };
  className?: string;
  id?: string;
}) {
  return (
    <div
      id={id}
      className={cn(
        "mb-4 flex flex-wrap items-end justify-between gap-3",
        className,
      )}
    >
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">
          {title}
        </h2>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          {action.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

/** Standard page container used inside the central column. */
export function PageContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[1120px] px-4 md:px-6", className)}>
      {children}
    </div>
  );
}
