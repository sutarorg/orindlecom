import type { Metadata } from "next";
import { AdminRecords } from "@/components/admin-records";
import { adminService } from "@/lib/admin-service";
export const metadata: Metadata = { title: "Bookings" };
export default async function AdminBookingsPage() {
  return <AdminRecords page="bookings" data={await adminService.getData()} />;
}
