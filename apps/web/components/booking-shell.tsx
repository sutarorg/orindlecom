import type { ReactNode } from "react";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";

export function BookingShell({ children }: { children: ReactNode }) {
  return <><a href="#main-content" className="skip-link">Skip to content</a><PublicHeader /><main id="main-content" className="booking-shell">{children}</main><PublicFooter /></>;
}
