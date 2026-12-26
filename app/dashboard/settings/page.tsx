import type { Metadata } from "next";
import { DashboardSettings } from "@/components/dashboard-settings";
import { dashboardService } from "@/lib/dashboard-service";

export const metadata: Metadata = { title: "Settings" };
export default async function DashboardSettingsPage() {
  return (
    <DashboardSettings initial={await dashboardService.getPreferences()} />
  );
}
