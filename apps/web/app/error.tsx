"use client";

import Link from "next/link";
import { ArrowRight, RefreshCw, Rocket } from "lucide-react";
import { Brand } from "@/components/brand";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) { return <main className="error-page system-page"><div className="system-card"><span className="system-brand"><Brand/></span><span className="system-icon"><Rocket size={42} strokeWidth={1.7} aria-hidden="true"/></span><span className="eyebrow">A LITTLE TURBULENCE</span><h1>Something got tangled<span>.</span></h1><p>We couldn&apos;t load this page. Try again, or return to the homepage.</p><div><button type="button" className="button button-primary" onClick={reset}><RefreshCw size={16} aria-hidden="true"/>Try again</button><Link className="text-link" href="/">Back to ORINDLE<ArrowRight size={15} aria-hidden="true"/></Link></div></div></main>; }
