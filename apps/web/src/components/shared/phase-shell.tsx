import Link from "next/link";
import type { ReactNode } from "react";
import { Construction, Mail } from "lucide-react";

import { siteConfig } from "@/config/site";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/**
 * Honest interim page for routes owned by later prompts.
 *
 * These pages exist so no link in the public site is dead. They state plainly
 * which build phase completes the functional page, and route visitors to the
 * real pages that already work. They never show fake data, fake availability
 * or fake actions.
 */
export function PhaseShell({
  title,
  phase,
  children,
  primaryHref = "/",
  primaryLabel = "Back to homepage",
}: {
  title: string;
  phase: string;
  children?: ReactNode;
  primaryHref?: string;
  primaryLabel?: string;
}) {
  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-6">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#FEFBE9] px-2.5 py-1 text-[11px] font-medium text-foreground">
          <Construction className="size-3.5" aria-hidden="true" />
          {phase}
        </span>
        <h2 className="text-lg font-bold text-foreground">{title}</h2>
        {children ?? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            This page is part of a later build phase of ORINDLE. The public
            foundation you are using now stays stable, and this route will be
            completed without changing the links that point here.
          </p>
        )}
        <div className="flex flex-wrap gap-2 pt-1">
          <Button asChild variant="outline" size="sm">
            <Link href={primaryHref}>{primaryLabel}</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <a href={`mailto:${siteConfig.contactEmail}`}>
              <Mail className="size-4" aria-hidden="true" />
              {siteConfig.contactEmail}
            </a>
          </Button>
        </div>
      </Card>
    </div>
  );
}
