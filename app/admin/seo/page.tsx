import type { Metadata } from "next";
import { AdminRecords } from "@/components/admin-records";
import { adminService } from "@/lib/admin-service";
export const metadata: Metadata = { title: "SEO" };
export default async function AdminSeoPage() {
  return <AdminRecords page="seo" data={await adminService.getData()} />;
}
