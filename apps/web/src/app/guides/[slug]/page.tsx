import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, ListTree, User } from "lucide-react";

import type { GuideBlock } from "@orindle/shared";

import { PublicShell } from "@/components/layout/public-shell";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatDate } from "@/lib/format";
import { getGuide } from "@/features/guides/service";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getGuide(slug);
  if (!guide) return { title: "Guide not found" };
  return {
    title: guide.title,
    description: guide.excerpt,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      type: "article",
      title: guide.title,
      description: guide.excerpt,
      publishedTime: guide.publishedAt,
      authors: [guide.authorName],
    },
  };
}

/** Assign stable ids to heading blocks for the table of contents. */
function headingAnchors(blocks: GuideBlock[]): Map<number, string> {
  const anchors = new Map<number, string>();
  let headingIndex = 0;
  blocks.forEach((block, index) => {
    if (block.type === "heading") {
      headingIndex += 1;
      anchors.set(index, `section-${headingIndex}`);
    }
  });
  return anchors;
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = await getGuide(slug);
  if (!guide) notFound();

  const anchors = headingAnchors(guide.blocks);
  const toc = guide.blocks
    .map((block, index) => ({ block, index }))
    .filter(({ block }) => block.type === "heading");

  return (
    <PublicShell>
      <PageContainer className="py-6 md:py-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Guides", href: "/guides" },
            { label: guide.title },
          ]}
        />

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
          <article className="min-w-0">
            <header className="space-y-3">
              <h1 className="text-3xl font-bold leading-tight tracking-tight text-foreground md:text-4xl">
                {guide.title}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
                {guide.excerpt}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <User className="size-3.5" aria-hidden="true" />
                  {guide.authorName}
                </span>
                <time dateTime={guide.publishedAt}>
                  Published {formatDate(guide.publishedAt)}
                </time>
                {guide.updatedAt ? (
                  <time dateTime={guide.updatedAt}>
                    Updated {formatDate(guide.updatedAt)}
                  </time>
                ) : null}
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {guide.readingMinutes} min read
                </span>
              </div>
            </header>

            <div className="mt-8 max-w-2xl space-y-5">
              {guide.blocks.map((block, index) => {
                const anchor = anchors.get(index);
                switch (block.type) {
                  case "heading":
                    return (
                      <h2
                        key={index}
                        id={anchor}
                        className="scroll-mt-24 pt-3 text-xl font-bold tracking-tight text-foreground"
                      >
                        {block.text}
                      </h2>
                    );
                  case "paragraph":
                    return (
                      <p
                        key={index}
                        className="text-base leading-relaxed text-foreground"
                      >
                        {block.text}
                      </p>
                    );
                  case "list":
                    return (
                      <ul
                        key={index}
                        className="list-disc space-y-2 pl-5 text-base leading-relaxed text-foreground marker:text-muted-foreground"
                      >
                        {block.items.map((item, itemIndex) => (
                          <li key={itemIndex}>{item}</li>
                        ))}
                      </ul>
                    );
                  case "quote":
                    return (
                      <blockquote
                        key={index}
                        className="border-l-2 border-foreground/30 pl-4 text-base italic leading-relaxed text-muted-foreground"
                      >
                        {block.text}
                      </blockquote>
                    );
                  default:
                    return null;
                }
              })}
            </div>

            {guide.relatedLinks.length > 0 ? (
              <section aria-labelledby="related-resources" className="mt-10">
                <h2
                  id="related-resources"
                  className="mb-3 text-lg font-bold tracking-tight text-foreground"
                >
                  Related resources
                </h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {guide.relatedLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="group flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {link.title}
                      <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            <Separator className="my-8" />
            <Link
              href="/guides"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              All guides
            </Link>
          </article>

          {/* Table of contents — only for long articles. */}
          {toc.length >= 2 ? (
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <Card className="p-4">
                <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <ListTree className="size-4" aria-hidden="true" />
                  On this page
                </p>
                <ul className="space-y-2 text-sm">
                  {toc.map(({ block, index }) => (
                    <li key={index}>
                      <a
                        href={`#${anchors.get(index)}`}
                        className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {block.type === "heading" ? block.text : ""}
                      </a>
                    </li>
                  ))}
                </ul>
              </Card>
            </aside>
          ) : null}
        </div>
      </PageContainer>
    </PublicShell>
  );
}
