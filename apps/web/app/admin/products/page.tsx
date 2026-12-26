import type { Metadata } from "next";
import { AdminRecords } from "@/components/admin-records";
import { adminService } from "@/lib/server/admin";
export const metadata: Metadata = { title: "Products" };
export default async function AdminProductsPage() {
  return <AdminRecords page="products" data={await adminService.getData()} />;
}
