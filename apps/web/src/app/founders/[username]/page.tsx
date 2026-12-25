import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Cake,
  Globe,
  MapPin,
  Package,
  Rss,
  ThumbsUp,
} from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { Monogram } from "@/components/shared/monogram";
import { ProductCard } from "@/components/product/product-card";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatDate, formatNumber } from "@/lib/format";
import { getFounder } from "@/features/founders/service";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const page = await getFounder(username);
  if (!page) return { title: "Founder not found" };
  return {
    title: page.profile.displayName,
    description: page.profile.bio ?? `${page.profile.displayName} on ORINDLE`,
    alternates: { canonical: `/founders/${page.profile.username}` },
  };
}

export default async function FounderPage({ params }: Props) {
  const { username } = await params;
  const page = await getFounder(username);
  if (!page) notFound();

  const { profile, products, activity } = page;

  return (
    <PublicShell>
      <PageContainer className="py-6 md:py-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Founders", href: "/founders" },
            { label: profile.displayName },
          ]}
        />

        {/* Profile header — public fields only. */}
        <header className="overflow-hidden rounded-xl border border-border bg-card">
          {profile.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.coverUrl}
              alt=""
              className="h-32 w-full object-cover md:h-44"
              loading="lazy"
            />
          ) : (
            <div className="h-20 w-full bg-gradient-to-r from-[#FEFBE9] to-[#F2EDE9] md:h-28" aria-hidden="true" />
          )}
          <div className="flex flex-col gap-4 p-5 md:flex-row md:items-end md:p-6">
            <div className="-mt-12 flex items-end gap-4 md:-mt-14">
              {profile.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt={`${profile.displayName} avatar`}
                  className="size-20 rounded-full border-4 border-card object-cover md:size-24"
                  width={96}
                  height={96}
                />
              ) : (
                <Monogram name={profile.displayName} size="xl" className="size-20 rounded-2xl border-4 border-card md:size-24" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
                {profile.displayName}
                {profile.isVerifiedMaker ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEFBE9] px-2.5 py-1 text-xs font-medium text-foreground">
                    <BadgeCheck className="size-3.5" aria-hidden="true" />
                    Verified Maker
                  </span>
                ) : null}
              </h1>
              <p className="text-sm text-muted-foreground">@{profile.username}</p>
              {profile.bio ? (
                <p className="max-w-2xl text-sm leading-relaxed text-foreground">
                  {profile.bio}
                </p>
              ) : null}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-muted-foreground">
                {profile.location ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {profile.location}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1">
                  <Cake className="size-3.5" aria-hidden="true" />
                  Member since {formatDate(profile.memberSince)}
                </span>
                {profile.websiteUrl ? (
                  <a
                    href={profile.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Globe className="size-3.5" aria-hidden="true" />
                    Website
                  </a>
                ) : null}
              </div>
            </div>
            <div className="flex gap-6 text-center md:text-right">
              <Stat icon={<Package className="size-4" aria-hidden="true" />} value={formatNumber(profile.stats.productCount)} label="Products" />
              <Stat icon={<ThumbsUp className="size-4" aria-hidden="true" />} value={formatNumber(profile.stats.totalUpvotes)} label="Upvotes" />
            </div>
          </div>
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-8">
            <section aria-labelledby="founder-products">
              <h2
                id="founder-products"
                className="mb-3 text-xl font-bold tracking-tight text-foreground"
              >
                Published products
              </h2>
              {products.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
                  No published products yet.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </section>

            <section aria-labelledby="founder-activity">
              <h2
                id="founder-activity"
                className="mb-3 text-xl font-bold tracking-tight text-foreground"
              >
                Public activity
              </h2>
              {activity.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
                  No public activity yet.
                </p>
              ) : (
                <Card className="divide-y divide-border">
                  {activity.map((item, index) => (
                    <Link
                      key={`${item.href}-${item.createdAt}-${index}`}
                      href={item.href}
                      className="flex items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Rss className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate text-foreground">
                        {item.title}
                      </span>
                      <time dateTime={item.createdAt} className="shrink-0 text-xs text-muted-foreground">
                        {formatDate(item.createdAt)}
                      </time>
                    </Link>
                  ))}
                </Card>
              )}
            </section>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Card className="space-y-3 p-4">
              <h2 className="text-sm font-semibold text-foreground">About this profile</h2>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Profiles show only public information the founder chose to
                share. Private details — email, saved products, payments and
                analytics — are never visible here.
              </p>
              <Separator />
              <Link
                href="/launches"
                className="block text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Browse all launches
              </Link>
            </Card>
          </aside>
        </div>
      </PageContainer>
    </PublicShell>
  );
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div>
      <p className="flex items-center gap-1.5 font-mono text-lg font-semibold text-foreground md:justify-end">
        {icon}
        {value}
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
