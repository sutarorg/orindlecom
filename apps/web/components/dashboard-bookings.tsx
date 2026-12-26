"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  ExternalLink,
  Megaphone,
} from "lucide-react";
import {
  DashboardCard,
  DashboardConfirm,
  DashboardEmpty,
  DashboardPageHeading,
  DashboardUnavailableButton,
} from "@/components/dashboard-ui";
import { dashboardCurrency, dashboardDate } from "@/lib/dashboard";
import type { DashboardBooking } from "@/lib/dashboard";
import { dashboardService } from "@/lib/dashboard-service";
import { useDashboardFeedback } from "@/components/dashboard-feedback";
import { formatAdvertisingPrice } from "@/lib/pricing";

export function DashboardBookings({
  bookings,
}: {
  bookings: DashboardBooking[];
}) {
  const notify = useDashboardFeedback();
  async function history(id: string) {
    const result = await dashboardService.paymentHistory(id);
    if (!result.ok) notify({ message: result.message });
    else if (result.data.url)
      window.open(result.data.url, "_blank", "noopener,noreferrer");
  }
  return (
    <>
      <DashboardPageHeading
        eyebrow="GROW WITH INTENTION"
        title="My bookings"
        description="Your subscriptions, billing periods and renewal details in one place."
        actions={
          <Link href="/advertise" className="button button-primary">
            <Megaphone size={17} aria-hidden="true" />
            Book advertising
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        }
      />
      <div className="dashboard-plan-grid">
        <DashboardCard
          title="Sidebar"
          description="Monthly recurring subscription"
        >
          <div className="dashboard-plan">
            <span>
              <strong>{formatAdvertisingPrice("sidebar")}</strong>
              <small>USD / month per campaign</small>
            </span>
            <Link href="/book/sidebar" className="text-link">
              Explore Sidebar
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </DashboardCard>
        <DashboardCard
          title="Spotlight"
          description="Monthly recurring subscription"
        >
          <div className="dashboard-plan">
            <span>
              <strong>{formatAdvertisingPrice("spotlight")}</strong>
              <small>USD / month per campaign</small>
            </span>
            <Link href="/book/spotlight" className="text-link">
              Explore Spotlight
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </DashboardCard>
      </div>
      <DashboardCard
        title="Subscriptions"
        description="Status and renewal dates are shown only from confirmed backend state."
      >
        {bookings.length > 0 && (
          <div className="dashboard-table-scroll">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Campaign / placement</th>
                  <th>Status</th>
                  <th>Monthly price</th>
                  <th>Billing period</th>
                  <th>Next renewal</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <strong>{booking.campaign}</strong>
                      <small className="dashboard-table-sub">
                        {booking.placement === "sidebar"
                          ? "Sidebar"
                          : "Spotlight"}
                      </small>
                    </td>
                    <td>
                      {booking.status}
                      {booking.cancelAtPeriodEnd && (
                        <small className="dashboard-table-sub">
                          Cancels at period end
                        </small>
                      )}
                    </td>
                    <td>{dashboardCurrency(booking.monthlyPrice)}</td>
                    <td>
                      {dashboardDate(booking.periodStart)} –{" "}
                      {dashboardDate(booking.periodEnd)}
                    </td>
                    <td>{dashboardDate(booking.nextRenewal)}</td>
                    <td>
                      <div className="dashboard-row-actions">
                        <button
                          type="button"
                          aria-label={`Payment history for ${booking.campaign}`}
                          title="View payment history"
                          onClick={() => void history(booking.id)}
                        >
                          <CreditCard size={17} aria-hidden="true" />
                        </button>
                        <DashboardConfirm
                          title="Manage subscription"
                          description="Cancellation takes effect at the end of the confirmed billing period. No change is made until the subscription service confirms it."
                          button="Manage"
                          confirm="Cancel at period end"
                          action={() =>
                            dashboardService.manageSubscription(
                              booking.id,
                              true,
                            )
                          }
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!bookings.length && (
          <DashboardEmpty
            icon={CalendarDays}
            title="No bookings to show"
            description="No subscriptions are connected to this account. You can explore advertising without starting a subscription."
            action="Explore advertising"
            href="/advertise"
          />
        )}
      </DashboardCard>
      <div className="dashboard-bottom-note">
        <span>
          <CreditCard size={17} aria-hidden="true" />
          Clear, monthly pricing.
        </span>
        <p>No availability, next renewal or active status is assumed.</p>
        <DashboardUnavailableButton
          message="Payment history isn’t connected yet. No billing information is available."
          className="text-link"
        >
          Payment history
          <ExternalLink size={14} aria-hidden="true" />
        </DashboardUnavailableButton>
      </div>
    </>
  );
}
