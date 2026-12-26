import type { Metadata } from "next";
import { AdminCampaigns } from "@/components/admin-advertising";
import { adminService } from "@/lib/admin-service";
export const metadata: Metadata = { title: "Campaigns" };
export default async function AdminCampaignsPage() {
  return <AdminCampaigns data={await adminService.getData()} />;
}
