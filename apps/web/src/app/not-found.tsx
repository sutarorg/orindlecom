import Link from "next/link";

import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <PublicShell>
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center gap-4 px-4 py-24 text-center md:px-6">
        <p className="font-mono text-sm text-muted-foreground">404</p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          This page does not exist
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          The link may be outdated, or the page is part of a later build phase.
          The directory, categories and guides are always a click away.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href="/">Homepage</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/launches">Browse launches</Link>
          </Button>
        </div>
      </div>
    </PublicShell>
  );
}
