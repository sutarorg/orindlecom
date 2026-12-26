import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardChrome } from "@/components/dashboard-chrome";
import { DashboardFeedbackProvider } from "@/components/dashboard-feedback";
import { dashboardService } from "@/lib/server/dashboard";

export async function DashboardShell({ children }: { children: ReactNode }) {
  const user = await dashboardService.getSession();
  if (dashboardService.available && !user) redirect("/login?next=/dashboard");
  return (
    <DashboardFeedbackProvider>
      <DashboardChrome user={user} available={dashboardService.available}>
        {children}
      </DashboardChrome>
    </DashboardFeedbackProvider>
  );
}
