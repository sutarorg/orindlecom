import { cn } from "@/lib/utils";

/**
 * Letter monogram used when a product, founder or advertiser has no logo.
 * Deliberately rendered as a typographic tile — never as a generated
 * "fake logo" image. Warm palette only (no blue/purple).
 */

const TILE_CLASSES = [
  "bg-[#F2EDE9]",
  "bg-[#FEFBE9]",
  "bg-[#F7F5F3]",
  "bg-[#EFE9E3]",
] as const;

function tileIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return hash % TILE_CLASSES.length;
}

const SIZES = {
  sm: "size-8 text-sm rounded-md",
  md: "size-10 text-base rounded-lg",
  lg: "size-14 text-xl rounded-xl",
  xl: "size-20 text-3xl rounded-xl",
} as const;

export function Monogram({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center border border-border font-semibold text-foreground select-none",
        TILE_CLASSES[tileIndex(name)],
        SIZES[size],
        className,
      )}
    >
      {initial}
    </span>
  );
}
