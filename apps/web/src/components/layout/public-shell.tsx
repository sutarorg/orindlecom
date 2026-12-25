import type { ReactNode } from "react";

import { AdRail } from "@/components/ads/ad-rail";
import { MobileAdBar } from "@/components/ads/mobile-ad-bar";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicHeader } from "@/components/layout/public-header";

/**
 * Shared public shell (UI blueprint §5.1):
 * - three columns on wide desktop: left rail, central website, right rail;
 * - header and footer live INSIDE the central column and never stretch
 *   across the ad rails;
 * - rails appear only at the `--breakpoint-rails` (75rem) breakpoint;
 * - central column is `minmax(0, 1fr)` — no horizontal overflow.
 *
 * `rails={false}` renders the same central column without ad rails (used by
 * flows that must stay focused, e.g. checkout in later prompts).
 */
export function PublicShell({
  children,
  rails = true,
}: {
  children: ReactNode;
  rails?: boolean;
}) {
  const central = (
    <div className="min-w-0">
      <PublicHeader />
      <MobileAdBar />
      <main id="main-content">{children}</main>
      <PublicFooter />
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-background"
      >
        Skip to main content
      </a>

      <div className="mx-auto w-full max-w-[1760px] flex-1 px-4 md:px-6">
        {rails ? (
          <div className="rails:grid rails:grid-cols-[152px_minmax(0,1fr)_152px] rails:gap-5">
            <AdRail side="left" />
            {central}
            <AdRail side="right" />
          </div>
        ) : (
          central
        )}
      </div>
    </div>
  );
}
