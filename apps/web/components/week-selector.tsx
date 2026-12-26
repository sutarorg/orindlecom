"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { LaunchWeek } from "@/lib/types";

export function WeekSelector({ weeks, selected, count, basePath = "/", query = {} }: { weeks: LaunchWeek[]; selected: string; count: number; basePath?: string; query?: Record<string, string> }) {
  const router = useRouter();
  const [value, setValue] = useState(selected);
  const [pending, startTransition] = useTransition();
  return <div className="week-selector" aria-busy={pending}>
    <label className="sr-only" htmlFor="launch-week">Launch week</label>
    <select id="launch-week" value={value} onChange={(event) => { const next = event.target.value; setValue(next); const params = new URLSearchParams(query); params.set("week", next); startTransition(() => router.replace(`${basePath}?${params.toString()}`, { scroll: false })); }}>
      {weeks.map((week) => <option value={week.id} key={week.id}>{week.label}</option>)}
    </select>
    <span className="week-count">{count} {count === 1 ? "launch" : "launches"}</span><ChevronDown size={13} aria-hidden="true" />
  </div>;
}
