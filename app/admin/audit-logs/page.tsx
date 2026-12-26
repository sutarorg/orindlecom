import type { Metadata } from "next";
import { AdminRecords } from "@/components/admin-records";
import { adminService } from "@/lib/admin-service";
export const metadata: Metadata = { title: "Audit logs" };
export default async function AdminAuditPage() {
  return <AdminRecords page="audit-logs" data={await adminService.getData()} />;
}
