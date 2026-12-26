"use client";

import { useEffect, useState } from "react";
import {
  ChartNoAxesCombined,
  ChartColumn,
  ChevronDown,
  MousePointer2,
} from "lucide-react";
import {
  DashboardCard,
  DashboardEmpty,
  DashboardPageHeading,
} from "@/components/dashboard-ui";
import { dashboardCtr, dashboardDate, dashboardNumber } from "@/lib/dashboard";
import type { DashboardAnalytics } from "@/lib/dashboard";
import { dashboardService } from "@/lib/dashboard-service";

export function DashboardAnalyticsView({
  initial,
}: {
  initial: DashboardAnalytics;
}) {
  const [scope, setScope] = useState<"products" | "campaigns">("products");
  const [range, setRange] = useState("30");
  const [data, setData] = useState(initial);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (
        new URLSearchParams(window.location.search).get("scope") === "campaigns"
      )
        setScope("campaigns");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!dashboardService.available) return;
    let active = true;
    const timer = window.setTimeout(() => {
      if (scope !== "products" || range !== "30")
        setData({ points: [], campaignPoints: [], topProducts: [] });
    }, 0);
    void dashboardService
      .getAnalytics(scope, range)
      .then((value) => {
        window.clearTimeout(timer);
        if (active) setData(value);
      })
      .catch(() => {
        window.clearTimeout(timer);
        if (active)
          setData({ points: [], campaignPoints: [], topProducts: [] });
      });
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [scope, range]);
  const totals = data.points.reduce(
    (total, point) => ({
      views: total.views + point.views,
      outbound: total.outbound + point.outbound,
      upvotes: total.upvotes + point.upvotes,
      bookmarks: total.bookmarks + point.bookmarks,
      comments: total.comments + point.comments,
    }),
    { views: 0, outbound: 0, upvotes: 0, bookmarks: 0, comments: 0 },
  );
  const campaignTotals = data.campaignPoints.reduce(
    (total, point) => ({
      impressions: total.impressions + point.impressions,
      clicks: total.clicks + point.clicks,
    }),
    { impressions: 0, clicks: 0 },
  );
  const hasData =
    scope === "products"
      ? data.points.length > 0
      : data.campaignPoints.length > 0;
  const title =
    scope === "products" ? "Product analytics" : "Campaign analytics";
  return (
    <>
      <DashboardPageHeading
        eyebrow="KNOW WHAT’S WORKING"
        title="Analytics"
        description="Understand what’s happening without inventing a trend."
        actions={
          <label className="dashboard-select dashboard-range">
            <span className="sr-only">Date range</span>
            <select
              value={range}
              onChange={(event) => setRange(event.target.value)}
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>
        }
      />
      <div className="dashboard-segment" aria-label="Analytics type">
        <button
          type="button"
          aria-pressed={scope === "products"}
          className={scope === "products" ? "active" : ""}
          onClick={() => setScope("products")}
        >
          Products
        </button>
        <button
          type="button"
          aria-pressed={scope === "campaigns"}
          className={scope === "campaigns" ? "active" : ""}
          onClick={() => setScope("campaigns")}
        >
          Campaigns
        </button>
      </div>
      <DashboardCard
        title={title}
        description={`The last ${range} days. ${scope === "products" ? "Product views and outbound visits are separate from campaign metrics." : "Campaign viewable impressions and clicks are separate from product metrics."}`}
      >
        <div className="dashboard-analytics-metrics">
          {(scope === "products"
            ? [
                ["Product views", totals.views],
                ["Outbound visits", totals.outbound],
                ["Upvotes", totals.upvotes],
                ["Bookmarks", totals.bookmarks],
                ["Comments", totals.comments],
              ]
            : [
                ["Viewable impressions", campaignTotals.impressions],
                ["Clicks", campaignTotals.clicks],
              ]
          ).map(([label, value]) => (
            <div key={String(label)}>
              <span>{label}</span>
              <strong>{dashboardNumber(hasData ? Number(value) : null)}</strong>
            </div>
          ))}
          {scope === "campaigns" && (
            <div>
              <span>CTR</span>
              <strong>
                {hasData
                  ? dashboardCtr(
                      campaignTotals.clicks,
                      campaignTotals.impressions,
                    )
                  : "—"}
              </strong>
            </div>
          )}
        </div>
        {hasData ? (
          <div className="dashboard-table-scroll">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>
                    {scope === "products"
                      ? "Daily views"
                      : "Viewable impressions"}
                  </th>
                  <th>{scope === "products" ? "Outbound visits" : "Clicks"}</th>
                  {scope === "products" && (
                    <>
                      <th>Upvotes</th>
                      <th>Bookmarks</th>
                      <th>Comments</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {scope === "products"
                  ? data.points.map((point) => (
                      <tr key={point.date}>
                        <td>{dashboardDate(point.date)}</td>
                        <td>{dashboardNumber(point.views)}</td>
                        <td>{dashboardNumber(point.outbound)}</td>
                        <td>{point.upvotes}</td>
                        <td>{point.bookmarks}</td>
                        <td>{point.comments}</td>
                      </tr>
                    ))
                  : data.campaignPoints.map((point) => (
                      <tr key={point.date}>
                        <td>{dashboardDate(point.date)}</td>
                        <td>{dashboardNumber(point.impressions)}</td>
                        <td>{dashboardNumber(point.clicks)}</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        ) : (
          <DashboardEmpty
            icon={ChartNoAxesCombined}
            title="Not enough data yet"
            description={
              scope === "products"
                ? "Real daily views, outbound visits and engagement will appear when there’s activity on your products."
                : "Real viewable impressions and clicks will appear when a campaign has confirmed analytics."
            }
            compact
          />
        )}
      </DashboardCard>
      {scope === "products" && (
        <div className="dashboard-overview-grid">
          <DashboardCard
            title="Top products"
            description="Your products ranked by real page views."
          >
            {data.topProducts.length ? (
              <ol className="dashboard-top-products">
                {data.topProducts.map((product, index) => (
                  <li key={product.id}>
                    <span>{index + 1}</span>
                    <strong>{product.name}</strong>
                    <small>{dashboardNumber(product.views)} views</small>
                  </li>
                ))}
              </ol>
            ) : (
              <DashboardEmpty
                icon={ChartColumn}
                title="No top products yet"
                description="Products appear here when there’s real activity to measure."
                compact
              />
            )}
          </DashboardCard>
          <DashboardCard
            title="Where visits go"
            description="Outbound visits are separate from page views."
          >
            {data.points.length ? (
              <div className="dashboard-outbound-summary">
                <MousePointer2 size={27} aria-hidden="true" />
                <strong>{dashboardNumber(totals.outbound)}</strong>
                <p>
                  Confirmed outbound visits to your product websites in this
                  period.
                </p>
              </div>
            ) : (
              <DashboardEmpty
                icon={MousePointer2}
                title="No outbound data yet"
                description="Only confirmed visits sent to your website are counted."
                compact
              />
            )}
          </DashboardCard>
        </div>
      )}
    </>
  );
}
