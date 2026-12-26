"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Bookmark,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  LayoutDashboard,
  LogOut,
  Menu,
  Megaphone,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Rocket,
  Settings,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Brand, BrandMark } from "@/components/brand";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useDashboardFeedback } from "@/components/dashboard-feedback";
import {
  dashboardInitials,
  dashboardNavigation,
  dashboardTitle,
} from "@/lib/dashboard";
import type { DashboardSession } from "@/lib/dashboard";
import { dashboardService } from "@/lib/dashboard-service";
import { authHref } from "@/lib/auth-paths";
import { BASE_PATH, withBasePath } from "@/lib/paths";

const icons = {
  overview: LayoutDashboard,
  products: Package,
  profile: UserRound,
  saved: Bookmark,
  bookings: CalendarDays,
  advertisements: Megaphone,
  analytics: ChartNoAxesCombined,
  settings: Settings,
};

function cleanPath(path: string): string {
  let clean = path.split(/[?#]/, 1)[0];
  if (BASE_PATH && clean.startsWith(`${BASE_PATH}/`))
    clean = clean.slice(BASE_PATH.length);
  return clean.replace(/\/+$/, "") || "/";
}

function Navigation({
  path,
  onNavigate,
  signOut,
}: {
  path: string;
  onNavigate?: () => void;
  signOut: () => void;
}) {
  return (
    <nav aria-label="Dashboard navigation" className="dashboard-navigation">
      {dashboardNavigation.map((group) => (
        <div className="dashboard-nav-group" key={group.label}>
          <p>{group.label}</p>
          <div>
            {group.items.map((item) => {
              const Icon = icons[item.icon];
              const active =
                item.href === "/dashboard"
                  ? path === item.href
                  : path === item.href || path.startsWith(`${item.href}/`);
              return (
                <Link
                  href={item.href}
                  key={item.href}
                  className={`dashboard-nav-item ${active ? "active" : ""}`}
                  aria-current={active ? "page" : undefined}
                  title={item.label}
                  onClick={onNavigate}
                >
                  <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                  <span>{item.label}</span>
                  {active && (
                    <ChevronRight
                      size={15}
                      className="dashboard-nav-arrow"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
      <div className="dashboard-nav-group dashboard-nav-account">
        <p>SESSION</p>
        <button
          type="button"
          className="dashboard-nav-item"
          title="Sign out"
          onClick={() => {
            onNavigate?.();
            signOut();
          }}
        >
          <LogOut size={19} strokeWidth={1.9} aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </nav>
  );
}

export function DashboardChrome({
  children,
  user,
  available,
}: {
  children: ReactNode;
  user: DashboardSession | null;
  available: boolean;
}) {
  const pathname = cleanPath(usePathname());
  const title = dashboardTitle(pathname);
  const [sheet, setSheet] = useState(false);
  const [tablet, setTablet] = useState(false);
  const [account, setAccount] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const notify = useDashboardFeedback();
  const signoutLock = useRef(false);
  useEffect(() => {
    if (!account) return;
    function close(event: MouseEvent) {
      if (!menu.current?.contains(event.target as Node)) setAccount(false);
    }
    function key(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") setAccount(false);
    }
    document.addEventListener("click", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", key);
    };
  }, [account]);
  async function signOut() {
    if (signoutLock.current) return;
    signoutLock.current = true;
    setAccount(false);
    try {
      const result = await dashboardService.signOut();
      if (!result.ok) notify({ message: result.message });
      else {
        notify({ message: "You’ve been signed out.", tone: "success" });
        window.location.assign(withBasePath(authHref("/login")));
      }
    } finally {
      signoutLock.current = false;
    }
  }
  return (
    <div className={`dashboard-app ${tablet ? "dashboard-expanded" : ""}`}>
      <a href="#dashboard-main" className="skip-link">
        Skip to dashboard content
      </a>
      <aside className="dashboard-sidebar">
        <div className="dashboard-sidebar-brand">
          <Brand />
          <span>FOUNDER WORKSPACE</span>
        </div>
        <Navigation path={pathname} signOut={signOut} />
        <div className="dashboard-sidebar-bottom">
          <Link href="/" className="dashboard-back">
            <ArrowLeft size={17} aria-hidden="true" />
            <span>Back to ORINDLE</span>
          </Link>
          <Link href="/contact" className="dashboard-help">
            <CircleHelp size={18} aria-hidden="true" />
            <span>Need a hand?</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </aside>
      <div className="dashboard-workspace">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-left">
            <Sheet open={sheet} onOpenChange={setSheet}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="dashboard-icon dashboard-mobile-toggle"
                  aria-label="Open navigation"
                >
                  <Menu size={23} aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent aria-describedby="dashboard-sheet-description">
                <div className="dashboard-sheet-brand">
                  <BrandMark />
                  <SheetTitle>ORINDLE workspace</SheetTitle>
                </div>
                <SheetDescription
                  id="dashboard-sheet-description"
                  className="sr-only"
                >
                  Navigate your founder workspace.
                </SheetDescription>
                <Navigation
                  path={pathname}
                  onNavigate={() => setSheet(false)}
                  signOut={signOut}
                />
                <Link
                  href="/"
                  className="dashboard-back"
                  onClick={() => setSheet(false)}
                >
                  <ArrowLeft size={17} aria-hidden="true" />
                  Back to ORINDLE
                </Link>
              </SheetContent>
            </Sheet>
            <button
              type="button"
              className="dashboard-icon dashboard-collapse"
              aria-label={tablet ? "Collapse navigation" : "Expand navigation"}
              aria-expanded={tablet}
              onClick={() => setTablet(!tablet)}
            >
              {tablet ? (
                <PanelLeftClose size={22} aria-hidden="true" />
              ) : (
                <PanelLeftOpen size={22} aria-hidden="true" />
              )}
            </button>
            <div className="dashboard-top-title">
              <span>Workspace</span>
              <ChevronRight size={14} aria-hidden="true" />
              <strong>{title}</strong>
            </div>
          </div>
          <div className="dashboard-top-actions">
            <Link
              href="/dashboard/notifications"
              className={`dashboard-icon ${pathname === "/dashboard/notifications" ? "active" : ""}`}
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={21} strokeWidth={1.8} aria-hidden="true" />
            </Link>
            <span className="dashboard-top-divider" />
            <div className="dashboard-account" ref={menu}>
              <button
                type="button"
                className="dashboard-account-trigger"
                aria-expanded={account}
                aria-controls="dashboard-account-menu"
                onClick={() => setAccount(!account)}
              >
                <span className="dashboard-avatar">
                  {user?.avatarUrl ? (
                    <Image
                      src={user.avatarUrl}
                      alt=""
                      width={34}
                      height={34}
                      unoptimized
                    />
                  ) : user ? (
                    dashboardInitials(user.name) || (
                      <UserRound size={18} aria-hidden="true" />
                    )
                  ) : (
                    <UserRound size={19} aria-hidden="true" />
                  )}
                </span>
                <span>
                  <strong>{user?.name || "Your workspace"}</strong>
                  <small>{user ? "Founder account" : "Not signed in"}</small>
                </span>
                <ChevronDown size={15} aria-hidden="true" />
                <span className="sr-only">Account menu</span>
              </button>
              {account && (
                <div
                  className="dashboard-account-menu"
                  id="dashboard-account-menu"
                >
                  <p>YOUR ACCOUNT</p>
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setAccount(false)}
                  >
                    <UserRound size={17} aria-hidden="true" />
                    My profile
                  </Link>
                  <Link
                    href="/dashboard/settings"
                    onClick={() => setAccount(false)}
                  >
                    <Settings size={17} aria-hidden="true" />
                    Settings
                  </Link>
                  <button type="button" onClick={signOut}>
                    <LogOut size={17} aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main id="dashboard-main" className="dashboard-main">
          <div className="dashboard-main-inner">
            {!available && (
              <div className="dashboard-boundary">
                <span>
                  <ShieldCheck size={17} aria-hidden="true" />
                  <strong>Frontend preview</strong>
                  <span className="dashboard-boundary-detail">
                    Not signed in. No account data is connected.
                  </span>
                </span>
                <Link href={authHref("/login", pathname)} className="text-link">
                  Sign in
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            )}
            {children}
            <footer className="dashboard-footer">
              <span>
                <Rocket size={15} aria-hidden="true" />A little space to build
                something good.
              </span>
              <Link href="/contact">
                Contact Tejas
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
