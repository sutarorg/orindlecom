import type { Metadata } from "next";
import { AdminInventory } from "@/components/admin-advertising";
import { adminService } from "@/lib/admin-service";
export const metadata: Metadata = { title: "Advertisements" };
export default async function AdminAdvertisementsPage() {
  return <AdminInventory data={await adminService.getData()} />;
}
