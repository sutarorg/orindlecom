import type { Metadata } from "next";
import { AdminRecords } from "@/components/admin-records";
import { adminService } from "@/lib/admin-service";
export const metadata: Metadata = { title: "Crawls" };
export default async function AdminCrawlsPage() {
  return <AdminRecords page="crawls" data={await adminService.getData()} />;
}
