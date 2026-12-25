import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { EmptyState } from "@/components/shared/states";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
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
            <div className="grid gap-3 md:grid-cols-2">
              {guides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/guides/${guide.slug}`}
                  className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Card className="flex h-full flex-col gap-2.5 p-5 transition-colors group-hover:border-foreground/20">
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#FEFBE9] px-2.5 py-1 text-[11px] font-medium text-foreground">
                      <BookOpen className="size-3.5" aria-hidden="true" />
                      Guide
                    </span>
                    <h2 className="text-base font-semibold text-foreground md:text-lg">
                      {guide.title}
                    </h2>
                    <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {guide.excerpt}
                    </p>
                    <p className="mt-auto flex items-center gap-3 pt-2 text-xs text-muted-foreground">
                      <span>{guide.authorName}</span>
                      <time dateTime={guide.publishedAt}>{formatDate(guide.publishedAt)}</time>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" aria-hidden="true" />
                        {guide.readingMinutes} min
                      </span>
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </PageContainer>
    </PublicShell>
  );
}
