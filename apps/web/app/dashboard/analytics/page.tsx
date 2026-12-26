import type { Metadata } from "next";
import { DashboardAnalyticsView } from "@/components/dashboard-analytics";
import { dashboardService } from "@/lib/server/dashboard";

export const metadata: Metadata = { title: "Analytics" };
export default async function DashboardAnalyticsPage() {
  return (
    <DashboardAnalyticsView
      initial={await dashboardService.getAnalytics("products", "30")}
    />
  );
}
