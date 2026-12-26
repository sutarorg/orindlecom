import type { Metadata } from "next";
import { DashboardNotifications } from "@/components/dashboard-notifications";
import { dashboardService } from "@/lib/server/dashboard";

export const metadata: Metadata = { title: "Notifications" };
export default async function DashboardNotificationsPage() {
  return (
    <DashboardNotifications
      notifications={await dashboardService.getNotifications()}
    />
  );
}
