import Link from "next/link";
import { ArrowUpRight, SearchX } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ title, description, action, href = "/#submit", icon }: { title: string; description: string; action?: string; href?: string; icon?: ReactNode }) {
  return <div className="empty-state"><div className="empty-state-icon" aria-hidden="true">{icon ?? <SearchX size={30} strokeWidth={1.5} />}</div><h2>{title}</h2><p>{description}</p>{action && <Link href={href} className="button button-primary">{action}<ArrowUpRight size={16} /></Link>}</div>;
}
