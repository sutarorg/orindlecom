import Link from "next/link";
import { Rocket } from "lucide-react";

export function BrandMark({ size = 34 }: { size?: number }) {
  return <span className="brand-mark" data-brand-mark="rocket" style={size === 34 ? undefined : { width: size, height: size }}><Rocket size={22} strokeWidth={2.2} aria-hidden="true" /></span>;
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return <Link href="/" className={`brand ${compact ? "brand-compact" : ""}`} aria-label="ORINDLE home"><BrandMark /><span>orindle<span className="brand-dot">.</span></span></Link>;
}
