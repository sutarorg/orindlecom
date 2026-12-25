import type { Metadata } from "next";
import Link from "next/link";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { EmptyState } from "@/components/shared/states";
import { GuideCard } from "@/components/guides/guide-card";
import { listGuides } from "@/features/guides/service";

export const metadata: Metadata = {
  title: "Guides",
  description:
    "Practical playbooks for launching and growing SaaS and AI products — written and maintained by the ORINDLE editorial team.",
  alternates: { canonical: "/guides" },
};

export default async function GuidesPage() {
  const guides = await listGuides();

  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Guides" }]} />

        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Guides
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Editorial resources on launching, positioning and growing a product.
            Guides are published only when real editorial content exists.
          </p>
        </header>

        <div className="mt-8">
          {guides.length === 0 ? (
            <EmptyState
              title="No guides published yet"
              description="ORINDLE publishes guides only when the editorial team has written real, useful content. Check back soon — or browse launches and categories meanwhile."
              action={
                <Link
                  href="/launches"
                  className="text-sm font-medium text-foreground underline underline-offset-4"
                >
                  Browse launches
                </Link>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((guide) => (
                <GuideCard key={guide.slug} guide={guide} />
              ))}
            </div>
          )}
        </div>
      </PageContainer>
    </PublicShell>
  );
}
