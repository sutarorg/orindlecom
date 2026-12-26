"use client";

import { useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Eye,
  Flag,
  Megaphone,
  MousePointer2,
  Package,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { adminMoney, type AdminData, type AdminChartPoint } from "@/lib/admin";
import { advertisingConfig } from "@/lib/config";
import {
  AdminActionDialog,
  AdminBadge,
  AdminEmpty,
  AdminExport,
  AdminNotice,
  AdminPageHeader,
  AdminPanel,
  AdminSelect,
  AdminTextLink,
  type AdminActionRequest,
} from "@/components/admin-ui";
import { AdminQuickLinks } from "@/components/admin-shell";

const metricIcons = {
  users: UsersRound,
  products: Package,
  campaigns: Megaphone,
  revenue: Wallet,
};
const periods = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
];

function MetricCard({
  title,
  value,
  note,
  icon,
  tone,
}: {
  title: string;
  value: string;
  note: string;
  icon: keyof typeof metricIcons;
  tone?: string;
}) {
  const Icon = metricIcons[icon];
  return (
    <div className="admin-metric">
      <div className="admin-metric-top">
        <span>{title}</span>
        <span className={`admin-metric-icon ${tone ?? ""}`}>
          <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
        </span>
      </div>
      <strong>{value}</strong>
      <div className="admin-metric-bottom">
        <span className="admin-metric-dot" />
        <span>{note}</span>
      </div>
    </div>
  );
}

function chartPath(
  points: AdminChartPoint[],
  key: "revenue" | "publications" | "users" | "impressions" | "clicks",
  width = 600,
  height = 160,
) {
  if (!points.length) return "";
  const max = Math.max(...points.map((point) => point[key]), 1);
  return points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${points.length === 1 ? width / 2 : (index * width) / (points.length - 1)} ${height - (point[key] / max) * (height - 12)}`,
    )
    .join(" ");
}

function AdminChart({
  series,
  metric,
  label,
  description,
}: {
  series: AdminChartPoint[];
  metric: "revenue" | "publications" | "users" | "impressions" | "clicks";
  label: string;
  description: string;
}) {
  const hasData = series.length > 0;
  const max = Math.max(0, ...series.map((point) => point[metric]));
  const axis = (fraction: number) =>
    !max
      ? "—"
      : metric === "revenue"
        ? `$${Math.round(max * fraction)}`
        : String(Math.round(max * fraction));
  const path = chartPath(series, metric);
  return (
    <div className="admin-chart">
      <div className="admin-chart-axis">
        <span>{axis(1)}</span>
        <span>{axis(0.75)}</span>
        <span>{axis(0.5)}</span>
        <span>{axis(0.25)}</span>
        <span>0</span>
      </div>
      <div className="admin-chart-plot">
        <div className="admin-chart-grid" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <svg
          viewBox="0 0 600 160"
          preserveAspectRatio="none"
          role="img"
          aria-label={hasData ? label : `${label}: no data available`}
        >
          <path
            d={hasData ? path : "M 0 158 L 600 158"}
            fill="none"
            stroke={hasData ? "#c58b11" : "#d0c8ab"}
            strokeWidth={hasData ? 3 : 1.5}
            strokeDasharray={hasData ? undefined : "5 5"}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {!hasData && (
          <div className="admin-chart-empty">
            <span>
              <BarChart3 size={22} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <strong>No data yet</strong>
            <small>{description}</small>
          </div>
        )}
        <div className="admin-chart-dates">
          <span>{hasData ? series[0].date : "Start of period"}</span>
          <span>
            {hasData ? series[Math.floor(series.length / 2)].date : "Midpoint"}
          </span>
          <span>{hasData ? series[series.length - 1].date : "Today"}</span>
        </div>
      </div>
    </div>
  );
}

export function AdminOverview({ data }: { data: AdminData }) {
  const [period, setPeriod] = useState("30");
  const [chart, setChart] = useState("revenue");
  const [request, setRequest] = useState<AdminActionRequest | null>(null);
  const [activity, setActivity] = useState("activity");
  const [adChart, setAdChart] = useState<"impressions" | "clicks">(
    "impressions",
  );
  const [now] = useState(() => Date.now());
  const series = data.series.filter((point) => {
    const timestamp = new Date(point.date).getTime();
    return (
      Number.isFinite(timestamp) &&
      timestamp >= now - Number(period) * 86_400_000
    );
  });
  const m = data.metrics;
  const paid = data.subscriptions.filter(
    (subscription) =>
      subscription.confirmed &&
      (subscription.status === "active" || subscription.status === "renewing"),
  );
  const campaigns = data.campaigns.filter(
    (campaign) => campaign.status === "active",
  );
  const connected = data.settings !== undefined;
  const savedAllocation = data.settings?.advertising as Record<string, unknown> | undefined;
  const sidebarLimit = typeof savedAllocation?.sidebar === "number" ? savedAllocation.sidebar : advertisingConfig.sidebarAllocation;
  const spotlightLimit = typeof savedAllocation?.spotlight === "number" ? savedAllocation.spotlight : advertisingConfig.spotlightAllocation;
  const allocation = sidebarLimit === null && spotlightLimit === null
    ? "Not configured"
    : `${sidebarLimit ?? 0} Sidebar / ${spotlightLimit ?? 0} Spotlight`;
  const metric = chart as "revenue" | "publications" | "users";
  return (
    <>
      <AdminPageHeader
        eyebrow="YOUR CONTROL CENTER"
        title="Overview"
        description="A clear view of what’s happening across ORINDLE."
        actions={
          <>
            <AdminSelect
              label="Overview time period"
              value={period}
              onChange={setPeriod}
              options={periods}
            />
            <AdminExport
              onClick={() =>
                setRequest({
                  title: "Export overview",
                  action: "Export",
                  resource: "overview",
                  reason: false,
                  description: connected
                    ? "Export the current overview as a CSV. The export is recorded in the audit log."
                    : "Data exports aren’t connected yet. No file will be downloaded or generated.",
                })
              }
            />
          </>
        }
      />
      <div className="admin-overview-status">
        <span>
          <ShieldCheck size={17} aria-hidden="true" />
          <strong>Admin workspace</strong>
          <span>{connected ? "Server-authorized workspace · provider verification is shown separately." : "Frontend only · no live services connected."}</span>
        </span>
        <AdminBadge tone={connected ? "green" : "yellow"} dot>
          {connected ? "Connected" : "Not connected"}
        </AdminBadge>
      </div>
      <div className="admin-metrics">
        <MetricCard
          title="Total users"
          value={m.users.value === null ? "—" : m.users.value.toLocaleString()}
          note="Registered accounts"
          icon="users"
        />
        <MetricCard
          title="Published products"
          value={
            m.published.value === null
              ? "—"
              : m.published.value.toLocaleString()
          }
          note="Live in the directory"
          icon="products"
          tone="green"
        />
        <MetricCard
          title="Active campaigns"
          value={
            m.campaigns.value === null
              ? "—"
              : m.campaigns.value.toLocaleString()
          }
          note={`${m.advertisers.value ?? 0} active advertiser${m.advertisers.value === 1 ? "" : "s"}`}
          icon="campaigns"
          tone="yellow"
        />
        <MetricCard
          title="Confirmed MRR"
          value={m.revenue.value === null ? "—" : adminMoney(m.revenue.value)}
          note="Provider-confirmed only"
          icon="revenue"
          tone="blue"
        />
      </div>
      <div className="admin-overview-grid">
        <AdminPanel
          title="Growth overview"
          description="Trends across the selected period."
          action={
            <div className="admin-tabs" aria-label="Growth chart">
              <button
                type="button"
                aria-pressed={chart === "revenue"}
                className={chart === "revenue" ? "active" : ""}
                onClick={() => setChart("revenue")}
              >
                Revenue
              </button>
              <button
                type="button"
                aria-pressed={chart === "publications"}
                className={chart === "publications" ? "active" : ""}
                onClick={() => setChart("publications")}
              >
                Publications
              </button>
              <button
                type="button"
                aria-pressed={chart === "users"}
                className={chart === "users" ? "active" : ""}
                onClick={() => setChart("users")}
              >
                Users
              </button>
            </div>
          }
        >
          <AdminChart
            series={series}
            metric={metric}
            label={chart}
            description="Trends will appear when real data is available."
          />
        </AdminPanel>
        <AdminPanel
          title="Advertising at a glance"
          description="Physical slots are separate from campaign capacity."
          action={
            <Link
              className="admin-icon-link"
              href="/admin/advertisements"
              aria-label="View advertisements"
            >
              <ArrowUpRight size={21} aria-hidden="true" />
            </Link>
          }
        >
          <div className="admin-occupancy">
            <div>
              <span>
                <i className="admin-dot-yellow" />
                Sidebar occupancy
              </span>
              <strong>
                {m.sidebar.value ?? 0}
                <small> / 8</small>
              </strong>
            </div>
            <div className="admin-progress">
              <span
                style={{
                  width: `${Math.min(100, ((m.sidebar.value ?? 0) / 8) * 100)}%`,
                }}
              />
            </div>
            <div>
              <span>
                <i className="admin-dot-dark" />
                Spotlight occupancy
              </span>
              <strong>
                {m.spotlight.value ?? 0}
                <small> / 3</small>
              </strong>
            </div>
            <div className="admin-progress dark">
              <span
                style={{
                  width: `${Math.min(100, ((m.spotlight.value ?? 0) / 3) * 100)}%`,
                }}
              />
            </div>
            <div className="admin-capacity">
              <span>Active / bookable campaign cap</span>
              <strong>
                {campaigns.length} / {advertisingConfig.maxCampaigns}
              </strong>
            </div>
            <div className="admin-capacity">
              <span>Allocation</span>
              <strong>{allocation}</strong>
            </div>
          </div>
        </AdminPanel>
      </div>
      <div className="admin-overview-grid admin-overview-grid-secondary">
        <AdminPanel
          title="Ad performance"
          description="Scheduled displays and viewable impressions are tracked separately."
          action={
            <div className="admin-tabs" aria-label="Ad performance chart">
              <button
                type="button"
                aria-pressed={adChart === "impressions"}
                className={adChart === "impressions" ? "active" : ""}
                onClick={() => setAdChart("impressions")}
              >
                Impressions
              </button>
              <button
                type="button"
                aria-pressed={adChart === "clicks"}
                className={adChart === "clicks" ? "active" : ""}
                onClick={() => setAdChart("clicks")}
              >
                Clicks
              </button>
            </div>
          }
        >
          <div className="admin-mini-metrics">
            <div>
              <Eye size={18} aria-hidden="true" />
              <span>Impressions</span>
              <strong>
                {data.campaigns.reduce(
                  (sum, campaign) => sum + campaign.impressions,
                  0,
                )}
              </strong>
            </div>
            <div>
              <MousePointer2 size={18} aria-hidden="true" />
              <span>Clicks</span>
              <strong>
                {data.campaigns.reduce(
                  (sum, campaign) => sum + campaign.clicks,
                  0,
                )}
              </strong>
            </div>
            <div>
              <CalendarDays size={18} aria-hidden="true" />
              <span>Scheduled</span>
              <strong>
                {data.campaigns.reduce(
                  (sum, campaign) => sum + campaign.scheduled,
                  0,
                )}
              </strong>
            </div>
          </div>
          <AdminChart
            series={series}
            metric={adChart}
            label={adChart === "impressions" ? "Impressions" : "Clicks"}
            description={
              adChart === "impressions"
                ? "No impression data has been recorded."
                : "No click data has been recorded."
            }
          />
        </AdminPanel>
        <AdminPanel
          title="Recent activity"
          description="A clear record of important admin actions."
          action={
            <div className="admin-tabs">
              <button
                type="button"
                className={activity === "activity" ? "active" : ""}
                aria-pressed={activity === "activity"}
                onClick={() => setActivity("activity")}
              >
                Activity
              </button>
              <button
                type="button"
                className={activity === "reports" ? "active" : ""}
                aria-pressed={activity === "reports"}
                onClick={() => setActivity("reports")}
              >
                Reports
              </button>
            </div>
          }
        >
          {activity === "activity" ? (
            data.audit.length ? (
              <ul className="admin-activity">
                {data.audit.slice(0, 4).map((item) => (
                  <li key={item.id}>
                    <span>
                      <Activity size={17} aria-hidden="true" />
                    </span>
                    <div>
                      <strong>{item.action}</strong>
                      <small>
                        {item.resource} · {item.actor}
                      </small>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <AdminEmpty
                title="No activity yet"
                description="Administrative actions will appear here when recorded."
                icon="shield"
              />
            )
          ) : data.reports.length ? (
            <ul className="admin-activity">
              {data.reports.slice(0, 4).map((item) => (
                <li key={item.id}>
                  <span>
                    <Flag size={17} aria-hidden="true" />
                  </span>
                  <div>
                    <strong>{item.target}</strong>
                    <small>
                      {item.type} · {item.status}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <AdminEmpty
              title="No reports to review"
              description="Reports will appear here when they’re submitted."
              icon="shield"
            />
          )}
          <div className="admin-panel-footer">
            <AdminTextLink
              href={
                activity === "activity" ? "/admin/audit-logs" : "/admin/reports"
              }
            >
              {activity === "activity" ? "View audit log" : "View reports"}
            </AdminTextLink>
          </div>
        </AdminPanel>
      </div>
      <div className="admin-overview-grid admin-overview-grid-secondary">
        <AdminPanel
          title="Payments & traffic"
          description="Only confirmed data is counted."
          action={<ShieldCheck size={21} aria-hidden="true" />}
        >
          <div className="admin-stat-list">
            <div>
              <span>Payments succeeded</span>
              <strong>{m.succeeded.value ?? "—"}</strong>
            </div>
            <div>
              <span>Payments failed</span>
              <strong>{m.failed.value ?? "—"}</strong>
            </div>
            <div>
              <span>Product views</span>
              <strong>{m.views.value ?? "—"}</strong>
            </div>
            <div>
              <span>Visits sent</span>
              <strong>{m.visits.value ?? "—"}</strong>
            </div>
          </div>
        </AdminPanel>
        <AdminPanel
          title="Quick access"
          description="Get to the areas you manage most."
          action={<Sparkles size={21} aria-hidden="true" />}
        >
          <AdminQuickLinks />
        </AdminPanel>
      </div>
      <AdminNotice title="A note on data">
        <span>
          Counts are based only on available records. No sample products,
          advertisers, payments or traffic are shown.{" "}
          {paid.length === 0
            ? "No provider-confirmed subscription is available yet."
            : "Revenue includes provider-confirmed subscriptions only."}
        </span>
      </AdminNotice>
      <AdminActionDialog request={request} onClose={() => setRequest(null)} />
    </>
  );
}
