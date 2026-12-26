import type { Metadata } from "next";
import { AdminRecords } from "@/components/admin-records";
import { adminService } from "@/lib/admin-service";
export const metadata: Metadata = { title: "Users" };
export default async function AdminUsersPage() {
  return <AdminRecords page="users" data={await adminService.getData()} />;
}
