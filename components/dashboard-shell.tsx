import type { ReactNode } from "react";
import { DashboardChrome } from "@/components/dashboard-chrome";
import { DashboardFeedbackProvider } from "@/components/dashboard-feedback";
import { dashboardService } from "@/lib/dashboard-service";

export async function DashboardShell({ children }: { children: ReactNode }) {
  const user = await dashboardService.getSession();
  return (
    <DashboardFeedbackProvider>
      <DashboardChrome user={user} available={dashboardService.available}>
        {children}
      </DashboardChrome>
    </DashboardFeedbackProvider>
  );
}
