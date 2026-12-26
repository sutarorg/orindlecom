import Link from "next/link";
import { ArrowRight, ArrowUpRight, Compass } from "lucide-react";
import { PublicShell } from "@/components/public-shell";

export default function NotFound() { return <PublicShell><div className="inner-page system-page"><div className="system-card"><span className="system-icon"><Compass size={43} strokeWidth={1.6} aria-hidden="true"/></span><span className="eyebrow">404 / A LITTLE OFF COURSE</span><h1>This page took a different path<span>.</span></h1><p>It may have moved or hasn&apos;t been published. There are still plenty of good things to discover.</p><div><Link className="button button-primary" href="/launches">Explore the launches<ArrowUpRight size={16} aria-hidden="true"/></Link><Link className="text-link" href="/">Back to ORINDLE<ArrowRight size={15} aria-hidden="true"/></Link></div></div></div></PublicShell>; }
