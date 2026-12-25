import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  History,
  Layers,
  MonitorSmartphone,
  StickyNote,
} from "lucide-react";

import { pricingTypeLabels } from "@orindle/shared";
import { siteConfig } from "@/config/site";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/states";
import { Monogram } from "@/components/shared/monogram";
import { ProductActions } from "@/components/product/product-actions";
import { ProductCard } from "@/components/product/product-card";
import { CommentSection } from "@/components/comment/comment-section";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";
import { getProductBySlug, getSimilarProducts } from "@/features/products/service";
import { listComments } from "@/features/community/service";
import { getSession } from "@/lib/session";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: `Product not found | ${siteConfig.name}` };
  }
  return {
    title: product.name,
    description: product.tagline,
    alternates: { canonical: `/launches/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${product.name} — ${product.tagline}`,
      description: product.description.slice(0, 200),
      url: `${siteConfig.url}/launches/${product.slug}`,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [similar, comments, session] = await Promise.all([
    getSimilarProducts(product.slug, 4),
    listComments(product.id, 1),
    getSession(),
  ]);

  const price = formatPrice(product.startingPrice, product.pricingCurrency);

  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-[1120px] px-4 py-6 md:px-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Launches", href: "/launches" },
            ...(product.category
              ? [{ label: product.category.name, href: `/categories/${product.category.slug}` }]
              : []),
            { label: product.name },
          ]}
        />

        {/* Product identity */}
        <header className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 md:p-6">
          <div className="flex flex-wrap items-start gap-4">
            {product.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.logoUrl}
                alt={`${product.name} logo`}
                className="size-16 rounded-xl border border-border object-cover"
                width={64}
                height={64}
              />
            ) : (
              <Monogram name={product.name} size="xl" />
            )}
            <div className="min-w-0 flex-1 space-y-1.5">
              <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                {product.name}
              </h1>
              <p className="text-sm text-muted-foreground md:text-base">
                {product.tagline}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {product.category ? (
                  <Link href={`/categories/${product.category.slug}`}>
                    <Badge variant="secondary" className="font-normal">
                      {product.category.name}
                    </Badge>
                  </Link>
                ) : null}
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-start gap-1 text-xs text-muted-foreground md:items-end">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                Launched {formatDate(product.publishedAt)}
              </span>
              <Link
                href={`/founders/${product.founder.username}`}
                className="inline-flex items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Monogram name={product.founder.displayName} size="sm" className="size-5 text-[10px] rounded" />
                {product.founder.displayName}
                {product.founder.isVerifiedMaker ? (
                  <CheckCircle2 className="size-3.5 text-foreground" aria-label="Verified Maker" />
                ) : null}
              </Link>
            </div>
          </div>

          <ProductActions product={product} session={session} />
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-8">
            {/* Screenshot gallery — real captures only. */}
            <section aria-labelledby="screenshots-heading">
              <SectionTitle id="screenshots-heading" icon={<MonitorSmartphone className="size-4" aria-hidden="true" />}>
                Screenshots
              </SectionTitle>
              {product.screenshots.length === 0 ? (
                <EmptyState
                  title="No screenshots available"
                  description="The founder has not added screenshots and no captures were available from the public website."
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {product.screenshots.map((shot) => (
                    <figure
                      key={shot.id}
                      className="overflow-hidden rounded-xl border border-border bg-card"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={shot.url}
                        alt={shot.alt || `${product.name} screenshot`}
                        className="h-48 w-full object-cover object-top"
                        loading="lazy"
                      />
                      <figcaption className="px-3 py-2 text-xs text-muted-foreground">
                        {shot.deviceType === "mobile" ? "Mobile" : shot.deviceType === "desktop" ? "Desktop" : "Other"}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </section>

            {/* About */}
            <section aria-labelledby="about-heading">
              <SectionTitle id="about-heading" icon={<StickyNote className="size-4" aria-hidden="true" />}>
                About
              </SectionTitle>
              <Card className="p-5">
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground md:text-base">
                  {product.description}
                </p>
              </Card>
            </section>

            {/* Verified features */}
            <section aria-labelledby="features-heading">
              <SectionTitle id="features-heading" icon={<CheckCircle2 className="size-4" aria-hidden="true" />}>
                Key features
              </SectionTitle>
              {product.features.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  The founder has not listed verified features yet.
                </p>
              ) : (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {product.features.map((feature) => (
                    <li key={feature.title}>
                      <Card className="flex h-full gap-2.5 p-4">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {feature.title}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                            {feature.description}
                          </p>
                        </div>
                      </Card>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Changelog */}
            <section aria-labelledby="changelog-heading">
              <SectionTitle id="changelog-heading" icon={<History className="size-4" aria-hidden="true" />}>
                Changelog
              </SectionTitle>
              {product.changelog.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No changelog entries published yet.
                </p>
              ) : (
                <ol className="space-y-3">
                  {product.changelog.map((entry) => (
                    <li key={entry.id}>
                      <Card className="p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-foreground">
                            {entry.title}
                          </p>
                          {entry.version ? (
                            <Badge variant="outline" className="font-mono text-[11px]">
                              v{entry.version}
                            </Badge>
                          ) : null}
                          <time
                            dateTime={entry.publishedAt}
                            className="ml-auto text-xs text-muted-foreground"
                          >
                            {formatDate(entry.publishedAt)}
                          </time>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {entry.body}
                        </p>
                      </Card>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            {/* Discussion */}
            <Separator />
            <CommentSection
              productSlug={product.slug}
              initialComments={comments}
              session={session}
            />
          </div>

          {/* Metadata sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Card className="space-y-3 p-4">
              <h2 className="text-sm font-semibold text-foreground">Details</h2>
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <CircleDollarSign className="size-3.5" aria-hidden="true" />
                    Pricing
                  </dt>
                  <dd className="text-right font-medium text-foreground">
                    {pricingTypeLabels[product.pricingType]}
                    {price ? ` · from ${price}` : ""}
                  </dd>
                </div>
                {product.pricingUrl ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Pricing page</dt>
                    <dd>
                      <a
                        href={product.pricingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        View
                      </a>
                    </dd>
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <Layers className="size-3.5" aria-hidden="true" />
                    Upvotes
                  </dt>
                  <dd className="font-mono text-foreground">
                    {formatNumber(product.upvoteCount)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Comments</dt>
                  <dd className="font-mono text-foreground">
                    {formatNumber(product.commentCount)}
                  </dd>
                </div>
              </dl>

              {product.platforms.length > 0 ? (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Platforms & integrations
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {product.platforms.map((platform) => (
                        <Badge key={platform} variant="outline" className="font-normal">
                          {platform}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}
            </Card>

            <Card className="space-y-2 p-4">
              <p className="text-xs font-medium text-muted-foreground">Founder</p>
              <Link
                href={`/founders/${product.founder.username}`}
                className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Monogram name={product.founder.displayName} />
                <span>
                  <span className="block text-sm font-semibold text-foreground">
                    {product.founder.displayName}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    @{product.founder.username}
                  </span>
                </span>
              </Link>
            </Card>
          </aside>
        </div>

        {/* Similar products — real listings only. */}
        {similar.length > 0 ? (
          <section aria-labelledby="similar-heading" className="mt-10">
            <h2
              id="similar-heading"
              className="mb-4 text-xl font-bold tracking-tight text-foreground"
            >
              Similar products
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </PublicShell>
  );
}

function SectionTitle({
  id,
  icon,
  children,
}: {
  id: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <h2
      id={id}
      className="mb-3 flex items-center gap-2 text-lg font-bold tracking-tight text-foreground"
    >
      <span className="text-muted-foreground">{icon}</span>
      {children}
    </h2>
  );
}
