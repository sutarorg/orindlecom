import type { Metadata } from "next";
import { AdminRecords } from "@/components/admin-records";
import { adminService } from "@/lib/admin-service";
export const metadata: Metadata = { title: "Subscriptions" };
export default async function AdminSubscriptionsPage() {
  return (
    <AdminRecords page="subscriptions" data={await adminService.getData()} />
  );
}
