import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashboardProductEditor } from "@/components/dashboard-product-editor";
import { dashboardService } from "@/lib/dashboard-service";

export function generateStaticParams() {
  return [{ id: "new" }];
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return { title: id === "new" ? "Launch a product" : "Product editor" };
}
export default async function DashboardProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = id === "new" ? null : await dashboardService.getProduct(id);
  if (id !== "new" && !product) notFound();
  return (
    <DashboardProductEditor
      id={id}
      initial={product}
      available={dashboardService.available}
    />
  );
}
