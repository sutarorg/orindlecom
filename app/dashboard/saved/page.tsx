import type { Metadata } from "next";
import { DashboardSavedProducts } from "@/components/dashboard-saved";
import { dashboardService } from "@/lib/dashboard-service";

export const metadata: Metadata = { title: "Saved products" };
export default async function DashboardSavedPage() {
  return <DashboardSavedProducts saved={await dashboardService.getSaved()} />;
}
