import { displaySlots } from "@/lib/config";
import type { Campaign } from "@/lib/types";
import { AdRotation } from "@/components/ad-rotation";

export function LeftAdRail({ campaigns }: { campaigns: Campaign[] }) {
  return <aside className="ad-rail left-rail" aria-label="Left advertising rail"><div className="rail-sticky"><AdRotation campaigns={campaigns} slots={displaySlots.filter((slot) => slot.side === "left")} controls /></div></aside>;
}

export function RightAdRail({ campaigns }: { campaigns: Campaign[] }) {
  return <aside className="ad-rail right-rail" aria-label="Right advertising rail"><div className="rail-sticky"><AdRotation campaigns={campaigns} slots={displaySlots.filter((slot) => slot.side === "right")} /></div></aside>;
}
