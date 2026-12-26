import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";

export function AuthShell({ children }: { children: ReactNode }) {
  return <><a href="#main-content" className="skip-link">Skip to content</a><PublicHeader /><main id="main-content" className="auth-shell"><div className="auth-wrap"><Link href="/" className="auth-back"><ArrowLeft size={15} aria-hidden="true" />Back to ORINDLE</Link>{children}<p className="auth-help">Need a hand? <Link href="/contact">Contact Tejas<ArrowUpRight size={13} aria-hidden="true" /></Link></p></div></main><PublicFooter /></>;
}
