import type { Metadata } from "next";
import { Suspense } from "react";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { SubmitFlow } from "@/components/submit/submit-flow";

export const metadata: Metadata = {
  title: "Submit a product",
  description:
    "Publish your SaaS or AI product on ORINDLE. Free, instant publication after automated validation — no review queue.",
  alternates: { canonical: "/submit" },
};

export default function SubmitPage() {
  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Submit a product" }]} />
        <header className="mb-6 space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Submit a product
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            Add your website and let ORINDLE prefill the listing. Review every
            field, then publish free — instantly after automated validation.
          </p>
        </header>
        <Suspense
          fallback={
            <div className="h-96 w-full animate-pulse rounded-xl bg-muted" aria-hidden="true" />
          }
        >
          <SubmitFlow />
        </Suspense>
      </PageContainer>
    </PublicShell>
  );
}
