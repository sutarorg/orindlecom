import type { LaunchWeek } from "@/lib/types";

const DAY = 86_400_000;

export function getLaunchWeek(date = new Date()): LaunchWeek {
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  const start = new Date(utc.getTime() - (day - 1) * DAY);
  const end = new Date(start.getTime() + 6 * DAY);
  const thursday = new Date(start.getTime() + 3 * DAY);
  const year = thursday.getUTCFullYear();
  const first = new Date(Date.UTC(year, 0, 1));
  const number = Math.ceil(((thursday.getTime() - first.getTime()) / DAY + 1) / 7);
  return {
    id: `${year}-${String(number).padStart(2, "0")}`,
    number,
    year,
    start: start.toISOString(),
    end: end.toISOString(),
    label: `Week ${number}, ${year}`,
  };
}

export function getNextLaunchBoundary(date = new Date()): string {
  return new Date(new Date(getLaunchWeek(date).end).getTime() + DAY).toISOString();
}

export function launchCountdown(boundary: string, now = new Date()): string {
  const remaining = Math.max(0, Math.ceil((new Date(boundary).getTime() - now.getTime()) / 1000));
  if (!Number.isFinite(remaining)) return "";
  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;
  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

export function getRecentWeeks(count = 8): LaunchWeek[] {
  const current = getLaunchWeek();
  return Array.from({ length: count }, (_, index) => getLaunchWeek(new Date(new Date(current.start).getTime() - index * 7 * DAY)));
}

export function getWeekLabel(week: LaunchWeek) {
  const start = new Date(week.start);
  const end = new Date(week.end);
  const month = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
  const endMonth = start.getUTCMonth() === end.getUTCMonth() ? "" : `${month.format(end)} `;
  return `${month.format(start)} ${start.getUTCDate()}–${endMonth}${end.getUTCDate()}`;
}
