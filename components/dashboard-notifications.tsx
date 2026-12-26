"use client";

import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DashboardCard,
  DashboardEmpty,
  DashboardPageHeading,
} from "@/components/dashboard-ui";
import { useDashboardFeedback } from "@/components/dashboard-feedback";
import { dashboardDate } from "@/lib/dashboard";
import type { DashboardNotification } from "@/lib/dashboard";
import { dashboardService } from "@/lib/dashboard-service";

export function DashboardNotifications({
  notifications,
}: {
  notifications: DashboardNotification[];
}) {
  const notify = useDashboardFeedback();
  async function read() {
    const result = await dashboardService.markNotificationsRead();
    if (!result.ok) notify({ message: result.message });
    else notify({ message: "Notifications marked as read.", tone: "success" });
  }
  return (
    <>
      <DashboardPageHeading
        eyebrow="STAY IN THE LOOP"
        title="Notifications"
        description="Updates about your products and account, without the noise."
        actions={
          notifications.length ? (
            <Button variant="outline" onClick={() => void read()}>
              <CheckCheck size={17} aria-hidden="true" />
              Mark all as read
            </Button>
          ) : undefined
        }
      />
      <DashboardCard
        title="Your notifications"
        description="Only real activity for your account is shown."
      >
        {notifications.length ? (
          <ul className="dashboard-notifications">
            {notifications.map((item) => (
              <li key={item.id}>
                <span className={item.read ? "read" : "unread"}>
                  <Bell size={19} aria-hidden="true" />
                </span>
                <div>
                  <strong>
                    {item.href ? (
                      <Link href={item.href}>{item.title}</Link>
                    ) : (
                      item.title
                    )}
                  </strong>
                  <p>{item.description}</p>
                  <small>{dashboardDate(item.date)}</small>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <DashboardEmpty
            icon={Bell}
            title="You’re all caught up"
            description="No notifications are connected to this account. Useful updates will appear here when there’s real activity."
            action="Back to overview"
            href="/dashboard"
          />
        )}
      </DashboardCard>
    </>
  );
}
