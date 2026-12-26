"use client";

import Link from "next/link";
import { RefreshCw, TriangleAlert } from "lucide-react";
import {
  DashboardEmpty,
  DashboardPageHeading,
} from "@/components/dashboard-ui";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <>
      <DashboardPageHeading
        title="We couldn’t load this view"
        description="Try again. No account data or changes have been assumed."
      />
      <DashboardEmpty
        icon={TriangleAlert}
        title="Something got tangled"
        description="Your workspace is still here. You can retry this view or return to the overview."
        action="Back to overview"
        href="/dashboard"
      />
      <div className="dashboard-error-actions">
        <button type="button" className="button button-outline" onClick={reset}>
          <RefreshCw size={17} aria-hidden="true" />
          Try again
        </button>
        <Link href="/contact" className="text-link">
          Contact Tejas
        </Link>
      </div>
    </>
  );
}
