import type { Metadata } from "next";
import { AdminSettings } from "@/components/admin-settings";
import { adminService } from "@/lib/admin-service";
export const metadata: Metadata = { title: "Settings" };
export default async function AdminSettingsPage() {
  return <AdminSettings data={await adminService.getData()} />;
}
