import type { Metadata } from "next";
import { AdminRecords } from "@/components/admin-records";
import { adminService } from "@/lib/admin-service";
export const metadata: Metadata = { title: "Reports" };
export default async function AdminReportsPage() {
  return <AdminRecords page="reports" data={await adminService.getData()} />;
}
