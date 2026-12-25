import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { PageContainer } from "@/components/shared/section-heading";
import { EmptyState } from "@/components/shared/states";
import { Monogram } from "@/components/shared/monogram";
import { Card } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";
import { listFounders } from "@/features/founders/service";

export const metadata: Metadata = {
  title: "Founders",
  description:
    "Meet the makers publishing on ORINDLE — verified founders, their products and public activity.",
  alternates: { canonical: "/founders" },
};

export default async function FoundersPage() {
  const founders = await listFounders();

  return (
    <PublicShell>
      <PageContainer className="py-8 md:py-10">
        <header className="space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Founders
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            Public maker profiles: published products, verified badges and
            changelog activity. Profiles show only what founders chose to share.
          </p>
        </header>

        <div className="mt-8">
          {founders.length === 0 ? (
            <EmptyState
              title="No public founder profiles yet"
              description="Founder profiles appear here as soon as a founder publishes their first product."
              action={
                <Link
                  href="/submit"
                  className="text-sm font-medium text-foreground underline underline-offset-4"
                >
                  Be the first founder
                </Link>
              }
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {founders.map(({ profile }) => (
                <Link
                  key={profile.username}
                  href={`/founders/${profile.username}`}
                  className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Card className="flex h-full items-center gap-3 p-4 transition-colors group-hover:border-foreground/20">
                    {profile.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={profile.avatarUrl}
                        alt=""
                        className="size-12 rounded-full border border-border object-cover"
                        width={48}
                        height={48}
                        loading="lazy"
                      />
                    ) : (
                      <Monogram name={profile.displayName} size="lg" />
                    )}
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-foreground">
                        {profile.displayName}
                        {profile.isVerifiedMaker ? (
                          <CheckCircle2 className="size-4 shrink-0 text-foreground" aria-label="Verified Maker" />
                        ) : null}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        @{profile.username}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                        {formatNumber(profile.stats.productCount)} product
                        {profile.stats.productCount === 1 ? "" : "s"}
                      </p>
                    </div>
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
