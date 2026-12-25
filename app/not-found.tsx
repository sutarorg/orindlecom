import { PublicShell } from "@/components/public-shell";
import { EmptyState } from "@/components/empty-state";

export default function NotFound() { return <PublicShell><div className="inner-page"><EmptyState title="This page took a different path." description="It may have moved or hasn't been published. Explore the launch board to find something useful." action="Back to the launches" href="/launches" /></div></PublicShell>; }
