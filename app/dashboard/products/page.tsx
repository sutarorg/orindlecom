import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardProducts } from "@/components/dashboard-products";
import { DashboardSkeleton } from "@/components/dashboard-skeleton";
import { dashboardService } from "@/lib/dashboard-service";

export const metadata: Metadata = { title: "My products" };
export default function DashboardProductsPage() {
  return (
    <Suspense fallback={<DashboardSkeleton kind="list" />}>
      <DashboardProductsContent />
    </Suspense>
  );
}
async function DashboardProductsContent() {
  return <DashboardProducts products={await dashboardService.getProducts()} />;
}
