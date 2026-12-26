import Image from "next/image";
import { withBasePath } from "@/lib/paths";

export function FounderAvatar({ className = "", decorative = false }: { className?: string; decorative?: boolean }) {
  return <div className={`founder-avatar founder-photo ${className}`}><Image src={withBasePath("/images/tejas.webp")} alt={decorative ? "" : "Tejas, founder of ORINDLE"} width={400} height={400} sizes="(max-width: 767px) 72px, 90px" loading="lazy" unoptimized /></div>;
}
