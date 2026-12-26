import type { Metadata } from "next";
import { DashboardProfileEditor } from "@/components/dashboard-profile";
import { dashboardService } from "@/lib/dashboard-service";

export const metadata: Metadata = { title: "My profile" };
export default async function DashboardProfilePage() {
  return (
    <DashboardProfileEditor
      profile={await dashboardService.getProfile()}
      available={dashboardService.available}
    />
  );
}
