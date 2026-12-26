import type { Metadata } from "next";
import { DashboardBookings } from "@/components/dashboard-bookings";
import { dashboardService } from "@/lib/dashboard-service";

export const metadata: Metadata = { title: "My bookings" };
export default async function DashboardBookingsPage() {
  return <DashboardBookings bookings={await dashboardService.getBookings()} />;
}
