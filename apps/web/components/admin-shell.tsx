"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  ExternalLink,
  FileClock,
  Flag,
  Gauge,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UsersRound,
  Wallet,
  X,
} from "lucide-react";
import { Brand, BrandMark } from "@/components/brand";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  adminNavigation,
  adminPages,
  adminSearchItems,
  adminTitle,
  type AdminAlert,
  type AdminData,
  type AdminSession,
} from "@/lib/admin";
import { BASE_PATH } from "@/lib/paths";

const icons = {
  overview: LayoutDashboard,
  products: Package,
  users: UsersRound,
  reports: Flag,
  advertisements: Megaphone,
  campaigns: Sparkles,
  bookings: CalendarDays,
  orders: ClipboardList,
  subscriptions: Wallet,
  crawls: Gauge,
  seo: Search,
  audit: FileClock,
  settings: Settings,
};

function cleanPath(path: string) {
  let clean = path.split(/[?#]/, 1)[0];
  if (BASE_PATH && clean.startsWith(`${BASE_PATH}/`))
    clean = clean.slice(BASE_PATH.length);
  return clean.replace(/\/+$/, "") || "/";
}

function Navigation({
  path,
  onNavigate,
}: {
  path: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="admin-navigation" aria-label="Admin navigation">
      {adminNavigation.map((group) => (
        <div className="admin-nav-group" key={group.label}>
          <p>{group.label}</p>
          <div>
            {group.items.map((item) => {
              const Icon = icons[item.icon];
              const active =
                item.href === "/admin"
                  ? path === item.href
                  : path === item.href || path.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`admin-nav-item ${active ? "active" : ""}`}
                  title={item.label}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                >
                  <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                  <span>{item.label}</span>
                  {active && (
                    <ChevronRight
                      size={15}
                      className="admin-nav-arrow"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function Sidebar({
  path,
  collapsed,
  onCollapse,
}: {
  path: string;
  collapsed: boolean;
  onCollapse: () => void;
}) {
  return (
    <aside
      className={`admin-sidebar ${collapsed ? "collapsed" : ""}`}
      aria-label="Admin sidebar"
    >
      <div className="admin-sidebar-brand">
        <Brand />
        <span>INTERNAL ADMIN</span>
      </div>
      <Navigation path={path} />
      <div className="admin-sidebar-bottom">
        <Link
          href="/"
          className="admin-sidebar-link"
          title="Back to public site"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          <span>Back to public site</span>
          <ExternalLink size={14} aria-hidden="true" />
        </Link>
        <Link
          href="/contact"
          className="admin-sidebar-link"
          title="Help & contact"
        >
          <CircleHelp size={17} aria-hidden="true" />
          <span>Help &amp; contact</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
        <button
          type="button"
          className="admin-sidebar-link admin-collapse"
          onClick={onCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen size={18} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={18} aria-hidden="true" />
          )}
          <span>{collapsed ? "Expand sidebar" : "Collapse sidebar"}</span>
        </button>
      </div>
    </aside>
  );
}

export function AdminShell({
  children,
  user,
  alerts,
  data,
}: {
  children: ReactNode;
  user: AdminSession | null;
  alerts: AdminAlert[];
  data?: AdminData;
}) {
  const path = cleanPath(usePathname());
  const [collapsed, setCollapsed] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [panel, setPanel] = useState<"search" | "alerts" | "account" | null>(
    null,
  );
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const region = useRef<HTMLDivElement>(null);
  const title = adminTitle(path);
  const results = adminSearchItems().filter((item) =>
    `${item.label} ${item.description}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const recordResults =
    query.trim() && data
      ? [
          ...data.products.map((item) => ({
            label: item.name,
            href: "/admin/products",
            detail: "Product",
          })),
          ...data.users.map((item) => ({
            label: item.name,
            href: "/admin/users",
            detail: "User",
          })),
          ...data.campaigns.map((item) => ({
            label: item.name,
            href: "/admin/campaigns",
            detail: "Campaign",
          })),
          ...data.reports.map((item) => ({
            label: item.target,
            href: "/admin/reports",
            detail: "Report",
          })),
          ...data.orders.map((item) => ({
            label: item.id,
            href: "/admin/orders",
            detail: "Order",
          })),
        ]
          .filter((item) =>
            item.label.toLowerCase().includes(query.trim().toLowerCase()),
          )
          .slice(0, 5)
      : [];
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPanel("search");
        searchRef.current?.focus();
      }
      if (event.key === "Escape") setPanel(null);
    };
    const click = (event: MouseEvent) => {
      if (region.current && !region.current.contains(event.target as Node))
        setPanel(null);
    };
    document.addEventListener("keydown", key);
    document.addEventListener("mousedown", click);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("mousedown", click);
    };
  }, []);
  useEffect(() => {
    if (panel === "search") searchRef.current?.focus();
  }, [panel]);
  return (
    <div className={`admin-app ${collapsed ? "admin-is-collapsed" : ""}`}>
      <a className="admin-skip" href="#admin-main">
        Skip to main content
      </a>
      <Sidebar
        path={path}
        collapsed={collapsed}
        onCollapse={() => setCollapsed(!collapsed)}
      />
      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <Sheet open={sheet} onOpenChange={setSheet}>
              <SheetTrigger
                className="admin-mobile-menu"
                aria-label="Open admin navigation"
              >
                <Menu size={23} aria-hidden="true" />
              </SheetTrigger>
              <SheetContent className="admin-sheet">
                <SheetTitle className="sr-only">Admin navigation</SheetTitle>
                <SheetDescription className="sr-only">
                  Navigate internal ORINDLE administration.
                </SheetDescription>
                <div className="admin-mobile-brand">
                  <BrandMark />
                  <strong>
                    orindle<span>.</span>
                  </strong>
                </div>
                <Navigation path={path} onNavigate={() => setSheet(false)} />
                <Link
                  href="/"
                  className="admin-sidebar-link"
                  onClick={() => setSheet(false)}
                >
                  <ArrowLeft size={17} aria-hidden="true" />
                  Back to public site
                </Link>
              </SheetContent>
            </Sheet>
            <div className="admin-top-title">
              <span>Workspace</span>
              <ChevronRight size={15} aria-hidden="true" />
              <strong>{title}</strong>
            </div>
          </div>
          <div className="admin-top-actions" ref={region}>
            <div className="admin-global-search">
              <Search size={17} aria-hidden="true" />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPanel("search");
                }}
                onFocus={() => setPanel("search")}
                placeholder="Search anything…"
                aria-label="Global admin search"
                aria-controls={
                  panel === "search" ? "admin-search-results" : undefined
                }
              />
              <kbd>⌘ K</kbd>
              {panel === "search" && (
                <div
                  className="admin-popover admin-search-popover"
                  id="admin-search-results"
                >
                  <div className="admin-popover-heading">
                    <strong>Quick navigation</strong>
                    <button
                      type="button"
                      onClick={() => setPanel(null)}
                      aria-label="Close search"
                    >
                      <X size={17} aria-hidden="true" />
                    </button>
                  </div>
                  {results.map((item) => {
                    const Icon = icons[item.icon];
                    return (
                      <Link
                        href={item.href}
                        key={item.href}
                        onClick={() => {
                          setPanel(null);
                          setQuery("");
                        }}
                      >
                        <Icon size={18} aria-hidden="true" />
                        <div>
                          <strong>{item.label}</strong>
                          <small>{item.description}</small>
                        </div>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    );
                  })}
                  {recordResults.length > 0 && (
                    <div className="admin-popover-heading">
                      <strong>Records</strong>
                    </div>
                  )}
                  {recordResults.map((item) => (
                    <Link
                      href={item.href}
                      key={`${item.href}-${item.label}`}
                      onClick={() => {
                        setPanel(null);
                        setQuery("");
                      }}
                    >
                      <Search size={18} aria-hidden="true" />
                      <div>
                        <strong>{item.label}</strong>
                        <small>{item.detail}</small>
                      </div>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  ))}
                  {!results.length && !recordResults.length && (
                    <p>No matching admin pages or records.</p>
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              className={`admin-icon ${panel === "alerts" ? "selected" : ""}`}
              aria-label="Alerts"
              aria-expanded={panel === "alerts"}
              aria-controls="admin-alerts"
              onClick={() => setPanel(panel === "alerts" ? null : "alerts")}
            >
              <Bell size={21} strokeWidth={1.8} aria-hidden="true" />
              {alerts.length > 0 && <i aria-hidden="true" />}
            </button>
            <div className="admin-account-wrap">
              <button
                type="button"
                className="admin-account"
                aria-expanded={panel === "account"}
                aria-controls="admin-account-menu"
                onClick={() => setPanel(panel === "account" ? null : "account")}
              >
                <span className="admin-avatar">
                  {user ? (
                    user.name
                      .split(" ")
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")
                  ) : (
                    <ShieldCheck
                      size={21}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  )}
                </span>
                <span>
                  <strong>{user?.name ?? "Admin workspace"}</strong>
                  <small>{user ? "Administrator" : "Not signed in"}</small>
                </span>
                <ChevronDown size={15} aria-hidden="true" />
                <span className="sr-only">Account menu</span>
              </button>
              {panel === "account" && (
                <div
                  className="admin-popover admin-account-popover"
                  id="admin-account-menu"
                >
                  <div className="admin-popover-heading">
                    <strong>Account</strong>
                    <button
                      type="button"
                      onClick={() => setPanel(null)}
                      aria-label="Close account menu"
                    >
                      <X size={17} aria-hidden="true" />
                    </button>
                  </div>
                  <p>
                    {user
                      ? user.email
                      : "Admin sign-in isn’t connected. Frontend access is not authorization."}
                  </p>
                  <Link href="/admin/settings" onClick={() => setPanel(null)}>
                    <Settings size={17} aria-hidden="true" />
                    Settings
                  </Link>
                  <Link href="/login" onClick={() => setPanel(null)}>
                    <LogOut size={17} aria-hidden="true" />
                    {user ? "Manage session" : "Sign in"}
                  </Link>
                </div>
              )}
            </div>
            {panel === "alerts" && (
              <div
                className="admin-popover admin-alert-popover"
                id="admin-alerts"
              >
                <div className="admin-popover-heading">
                  <strong>Alerts</strong>
                  <button
                    type="button"
                    onClick={() => setPanel(null)}
                    aria-label="Close alerts"
                  >
                    <X size={17} aria-hidden="true" />
                  </button>
                </div>
                {alerts.length ? (
                  alerts.map((alert) => (
                    <div className="admin-alert-item" key={alert.id}>
                      <strong>{alert.title}</strong>
                      <p>{alert.description}</p>
                      {alert.href && (
                        <Link href={alert.href} onClick={() => setPanel(null)}>
                          View details{" "}
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="admin-alert-empty">
                    <Bell size={25} aria-hidden="true" />
                    <strong>You’re all caught up.</strong>
                    <p>No alerts are available.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>
        <main className="admin-main" id="admin-main" tabIndex={-1}>
          {children}
          <div className="admin-page-footer">
            <span>
              <ShieldCheck size={15} aria-hidden="true" />
              Internal workspace · Frontend access is not authorization.
            </span>
            <span>
              ORINDLE <i /> Admin
            </span>
          </div>
        </main>
      </div>
    </div>
  );
}

export function AdminBreadcrumb({ current }: { current: string }) {
  return (
    <div className="admin-breadcrumb">
      <Link href="/admin">Admin</Link>
      <ChevronRight size={13} aria-hidden="true" />
      <span>{current}</span>
    </div>
  );
}

export function AdminQuickLinks() {
  return (
    <div className="admin-quick-links">
      {[
        {
          href: "/admin/products",
          icon: Package,
          title: "Products",
          text: "Manage the directory",
        },
        {
          href: "/admin/reports",
          icon: Flag,
          title: "Reports",
          text: "Review reported content",
        },
        {
          href: "/admin/settings",
          icon: SlidersHorizontal,
          title: "Settings",
          text: "Manage configuration",
        },
      ].map((item) => (
        <Link href={item.href} key={item.href}>
          <span>
            <item.icon size={20} aria-hidden="true" />
          </span>
          <div>
            <strong>{item.title}</strong>
            <small>{item.text}</small>
          </div>
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}

export function AdminOverviewLinks() {
  return (
    <div className="admin-overview-links">
      <BookOpen size={16} aria-hidden="true" />
      <span>Looking for something else?</span>
      <Link href="/admin/audit-logs">
        Audit logs <ArrowRight size={13} aria-hidden="true" />
      </Link>
    </div>
  );
}

export function adminRouteExists(path: string) {
  return adminPages.some((page) => page.href === path);
}
