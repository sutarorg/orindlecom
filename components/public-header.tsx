"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Brand } from "@/components/brand";
import { GlobalSearch } from "@/components/global-search";
import { AuthLink } from "@/components/auth-link";

export function PublicHeader() {
  const [menu, setMenu] = useState(false);
  const pathname = usePathname();
  return <header className="public-header">
    <div className="header-inner">
      <Brand />
      <nav className="desktop-nav" aria-label="Main navigation">
        <Link href="/launches" className={pathname === "/launches" ? "active" : ""}>Leaderboards</Link>
        <Link href="/advertise" className={pathname.startsWith("/advertise") || pathname.startsWith("/book") ? "active" : ""}>Advertise</Link>
        <Link href="/guides" className="optional-nav">Guides</Link>
      </nav>
      <div className="header-actions">
        <GlobalSearch />
        <div className="desktop-signin"><Suspense fallback={<Link href="/login" className="signin-button">Sign in</Link>}><AuthLink /></Suspense></div>
        <Link href="/#submit" className="button button-primary header-launch">Launch Now<ArrowUpRight size={16} aria-hidden="true" /></Link>
        <button className="icon-button mobile-menu-toggle" aria-label={menu ? "Close navigation" : "Open navigation"} aria-expanded={menu} aria-controls="mobile-nav" onClick={() => setMenu(!menu)}>{menu ? <X size={21} /> : <Menu size={21} />}</button>
      </div>
    </div>
    {menu && <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation">
      <Link href="/launches" onClick={() => setMenu(false)}>Leaderboards</Link>
      <Link href="/categories" onClick={() => setMenu(false)}>Categories</Link>
      <Link href="/guides" onClick={() => setMenu(false)}>Guides</Link>
      <Link href="/about" onClick={() => setMenu(false)}>About</Link>
      <Link href="/faq" onClick={() => setMenu(false)}>FAQ</Link>
      <Link href="/advertise" onClick={() => setMenu(false)}>Advertise</Link>
      <Suspense fallback={<Link href="/login" className="mobile-signin" onClick={() => setMenu(false)}>Sign in</Link>}><AuthLink mobile onClick={() => setMenu(false)} /></Suspense>
    </nav>}
  </header>;
}
