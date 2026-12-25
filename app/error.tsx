"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) { return <main className="error-page"><h1>Something got tangled.</h1><p>We couldn&apos;t load this page. Try again, or return to the homepage.</p><button className="button button-primary" onClick={reset}><RefreshCw size={16} />Try again</button><Link className="text-link" href="/">Back to ORINDLE</Link></main>; }
