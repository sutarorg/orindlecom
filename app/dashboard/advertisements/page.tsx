import type { Metadata } from "next";
import { DashboardAdvertisements } from "@/components/dashboard-advertisements";
import { dashboardService } from "@/lib/dashboard-service";

export const metadata: Metadata = { title: "My advertisements" };
export default async function DashboardAdvertisementsPage() {
  return (
    <DashboardAdvertisements
      campaigns={await dashboardService.getCampaigns()}
    />
  );
}
