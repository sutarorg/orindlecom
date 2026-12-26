import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard-shell";
import "../dashboard.css";

export const metadata: Metadata = {
  title: { default: "Founder dashboard | ORINDLE", template: "%s | ORINDLE" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
