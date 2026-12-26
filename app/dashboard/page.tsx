import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChartNoAxesCombined,
  Eye,
  FilePenLine,
  Megaphone,
  MessageCircle,
  MousePointer2,
  Package,
  Rocket,
  ThumbsUp,
  UserRound,
} from "lucide-react";
import {
  DashboardCard,
  DashboardEmpty,
  DashboardPageHeading,
} from "@/components/dashboard-ui";
import { dashboardDate, dashboardNumber } from "@/lib/dashboard";
import type { DashboardMetricKey } from "@/lib/dashboard";
import { dashboardService } from "@/lib/dashboard-service";
import { DashboardSkeleton } from "@/components/dashboard-skeleton";

export const metadata: Metadata = { title: "Overview" };
const metrics: {
  key: DashboardMetricKey;
  label: string;
  icon: typeof Package;
  description: string;
}[] = [
  {
    key: "publishedProducts",
    label: "Published products",
    icon: Package,
    description: "Products live on ORINDLE",
  },
  {
    key: "pageViews",
    label: "Product page views",
    icon: Eye,
    description: "Views of your product pages",
  },
  {
    key: "outboundVisits",
    label: "Outbound visits sent",
    icon: MousePointer2,
    description: "Visits sent to your website",
  },
  {
    key: "upvotes",
    label: "Upvotes",
    icon: ThumbsUp,
    description: "Support from the community",
  },
  {
    key: "bookmarks",
    label: "Bookmarks",
    icon: Bookmark,
    description: "People who saved your work",
  },
  {
    key: "comments",
    label: "New comments/replies",
    icon: MessageCircle,
    description: "Conversations on your products",
  },
  {
    key: "activeSubscriptions",
    label: "Active subscriptions",
    icon: Megaphone,
    description: "Confirmed advertising subscriptions",
  },
];
const actions = [
  {
    title: "Launch a product",
    description: "Share what you’ve built.",
    href: "/dashboard/products/new",
    icon: Rocket,
  },
  {
    title: "Edit public profile",
    description: "Introduce yourself to makers.",
    href: "/dashboard/profile",
    icon: UserRound,
  },
  {
    title: "View product pages",
    description: "Find your published products.",
    href: "/dashboard/products",
    icon: Package,
  },
  {
    title: "Publish a product update",
    description: "Tell people what’s new.",
    href: "/dashboard/products",
    icon: FilePenLine,
  },
  {
    title: "Book advertising",
    description: "Explore Sidebar and Spotlight.",
    href: "/advertise",
    icon: Megaphone,
  },
];

export default function DashboardOverview() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardOverviewContent />
    </Suspense>
  );
}

async function DashboardOverviewContent() {
  const [data, user] = await Promise.all([
    dashboardService.getOverview(),
    dashboardService.getSession(),
  ]);
  const first = user?.name.trim().split(/\s+/)[0];
  const visibleMetrics = metrics.filter(
    (metric) =>
      metric.key !== "activeSubscriptions" ||
      !!data.metrics?.activeSubscriptions,
  );
  return (
    <>
      <DashboardPageHeading
        eyebrow="FOUNDER WORKSPACE"
        title={first ? `Welcome back, ${first}` : "Make room for what’s next"}
        description={
          first
            ? "Here’s what’s happening with the things you build."
            : "A little space to launch, learn and keep building."
        }
        actions={
          <Link
            className="button button-primary"
            href="/dashboard/products/new"
          >
            <Rocket size={17} aria-hidden="true" />
            Launch a product
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        }
      />
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-welcome-badge">
            <Rocket size={15} aria-hidden="true" />
            BUILT FOR INDEPENDENT MAKERS
          </span>
          <h2>
            Your next launch starts here<span>.</span>
          </h2>
          <p>
            Share something useful. Product submission is free, and valid
            products publish immediately after server validation.
          </p>
          <Link href="/dashboard/products/new" className="text-link">
            Let’s build something
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="dashboard-welcome-art" aria-hidden="true">
          <span className="dashboard-orbit dashboard-orbit-one" />
          <span className="dashboard-orbit dashboard-orbit-two" />
          <span className="dashboard-orbit dashboard-orbit-three" />
          <span className="dashboard-art-rocket">
            <Rocket size={58} strokeWidth={1.7} />
          </span>
          <span className="dashboard-art-star">✳</span>
          <span className="dashboard-art-dot" />
        </div>
      </section>
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>At a glance</h2>
            <p>
              {data.metrics
                ? "Real activity for your products and campaigns."
                : "Your numbers will appear here when account data is connected."}
            </p>
          </div>
          <Link href="/dashboard/analytics" className="text-link">
            View analytics
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div
          className={`dashboard-metrics ${data.metrics?.activeSubscriptions ? "has-subscriptions" : ""}`}
        >
          {visibleMetrics.map(({ key, label, icon: Icon, description }) => (
            <article className="dashboard-metric" key={key}>
              <div>
                <span>{label}</span>
                <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <strong>{dashboardNumber(data.metrics?.[key] ?? null)}</strong>
              <small>
                {data.metrics ? description : "No connected account data"}
              </small>
            </article>
          ))}
        </div>
      </section>
      <div className="dashboard-overview-grid">
        <DashboardCard
          title="Quick actions"
          description="A few good things to do next."
        >
          <div className="dashboard-quick-actions">
            {actions.map(({ title, description, href, icon: Icon }) => (
              <Link key={title} href={href}>
                <span className="dashboard-quick-icon">
                  <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </span>
                <ChevronIcon />
              </Link>
            ))}
          </div>
        </DashboardCard>
        {data.activity.length ? (
          <DashboardCard
            title="Recent activity"
            description="The latest from your workspace."
            action={
              <span className="dashboard-chip">
                <Activity size={14} aria-hidden="true" />
                Activity
              </span>
            }
          >
            <ol className="dashboard-activity">
              {data.activity.map((item) => (
                <li key={item.id}>
                  <span className="dashboard-activity-dot" />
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
            </ol>
          </DashboardCard>
        ) : (
          <DashboardCard
            title="Your workspace is ready"
            description="Good things start with a first step."
          >
            <DashboardEmpty
              icon={<Package size={26} strokeWidth={1.8} aria-hidden="true" />}
              title={
                data.metrics?.publishedProducts
                  ? "Keep building something useful"
                  : "Make your first launch count"
              }
              description={
                data.metrics?.publishedProducts
                  ? "Keep building and share what’s new with the people who use your products."
                  : "No products are connected to this account. Share something useful and make it discoverable."
              }
              action="Launch a product"
              href="/dashboard/products/new"
              compact
            />
          </DashboardCard>
        )}
      </div>
      <div className="dashboard-bottom-note">
        <span>
          <ChartNoAxesCombined size={17} aria-hidden="true" />
          Small steps count.
        </span>
        <p>
          Useful feedback, real people and honest numbers. No shortcuts needed.
        </p>
        <Link href="/guides" className="text-link">
          Explore maker guides
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}

function ChevronIcon() {
  return <ArrowRight size={17} aria-hidden="true" />;
}
