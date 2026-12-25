import Link from "next/link";
import { Clock } from "lucide-react";

import type { GuideList } from "@orindle/shared";

import { GuideCover } from "@/components/guides/guide-cover";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";

/**
 * Editorial guide card — thumbnail, title, excerpt and metadata. No fake
 * article cards: the listing only renders when real guides exist.
 */
export function GuideCard({ guide }: { guide: GuideList }) {
  return (
    <Link
      href={`/guides/${guide.slug}`}
      className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="flex h-full flex-col gap-3 overflow-hidden p-0 transition-colors group-hover:border-foreground/20">
        <GuideCover
          src={guide.coverImageUrl}
          alt={guide.title}
          className="rounded-none border-b border-border"
        />
        <div className="flex flex-col gap-2 px-4 pb-4">
          <h2 className="text-base font-semibold leading-snug text-foreground">
            {guide.title}
          </h2>
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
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
        </div>
      </Card>
    </Link>
  );
}
