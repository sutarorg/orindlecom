import type { Metadata } from "next";
import { DashboardNotifications } from "@/components/dashboard-notifications";
import { dashboardService } from "@/lib/dashboard-service";

export const metadata: Metadata = { title: "Notifications" };
export default async function DashboardNotificationsPage() {
  return (
    <DashboardNotifications
      notifications={await dashboardService.getNotifications()}
    />
  );
}
