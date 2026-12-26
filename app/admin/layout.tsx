import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin-shell";
import { adminService } from "@/lib/admin-service";
import "../admin.css";

export const metadata: Metadata = {
  title: { default: "Admin | ORINDLE", template: "%s | ORINDLE" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [user, data] = await Promise.all([
    adminService.getSession(),
    adminService.getData(),
  ]);
  return (
    <AdminShell user={user} alerts={data.alerts} data={data}>
      {children}
    </AdminShell>
  );
}
