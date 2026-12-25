import { BookOpen } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Guide cover — reserved 16:9 thumbnail slot (no layout shift). Shows the
 * editorial cover when one exists, otherwise a decorative warm tile with the
 * guide icon. Covers are original decorative art, never product screenshots.
 */
export function GuideCover({
  src,
  alt,
  className,
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  if (!src) {
    return (
      <div
        className={cn(
          "flex aspect-[16/9] w-full items-center justify-center bg-highlight-sand",
          className,
        )}
        aria-hidden="true"
      >
        <span className="inline-flex size-12 items-center justify-center rounded-xl bg-card text-foreground">
          <BookOpen className="size-6" aria-hidden="true" />
        </span>
      </div>
    );
  }

  return (
    <div className={cn("aspect-[16/9] w-full overflow-hidden bg-highlight-sand", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover"
        loading="lazy"
        width={1280}
        height={720}
      />
    </div>
  );
}
