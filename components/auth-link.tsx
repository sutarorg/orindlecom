"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";
import { authHref, isAuthPath, safeReturnTarget } from "@/lib/auth-paths";

export function AuthLink({ mobile = false, onClick }: { mobile?: boolean; onClick?: () => void }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const next = isAuthPath(pathname) ? safeReturnTarget(search.get("next")) : pathname === "/" ? null : safeReturnTarget(`${pathname}${search.toString() ? `?${search}` : ""}`);
  return <Link href={authHref("/login", next)} className={mobile ? "mobile-signin" : "signin-button"} onClick={onClick}><LogIn size={16} aria-hidden="true" />Sign in</Link>;
}
