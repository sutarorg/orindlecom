import type { Metadata } from "next";
import { AdminRecords } from "@/components/admin-records";
import { adminService } from "@/lib/admin-service";
export const metadata: Metadata = { title: "Orders" };
export default async function AdminOrdersPage() {
  return <AdminRecords page="orders" data={await adminService.getData()} />;
}
