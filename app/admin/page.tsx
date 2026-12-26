import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOverview } from "@/components/admin-overview";
import { AdminLoading } from "@/components/admin-loading";
import { adminService } from "@/lib/admin-service";

export const metadata: Metadata = { title: "Overview" };
async function OverviewData() {
  const data = await adminService.getData();
  return <AdminOverview data={data} />;
}
export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <OverviewData />
    </Suspense>
  );
}
