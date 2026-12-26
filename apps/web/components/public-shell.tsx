import type { ReactNode } from "react";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { LeftAdRail, RightAdRail } from "@/components/ad-rails";
import { MobileSponsorTicker } from "@/components/mobile-sponsor-ticker";
import { SidebarRotationProvider } from "@/components/rotation-provider";
import { publicService } from "@/lib/server/public";
import { AnalyticsTracker } from "@/components/analytics-tracker";

export async function PublicShell({ children }: { children: ReactNode }) {
  const campaigns = await publicService.getCampaigns("sidebar");
  return <SidebarRotationProvider campaigns={campaigns}>
    <AnalyticsTracker />
    <a href="#main-content" className="skip-link">Skip to content</a>
    <PublicHeader />
    <MobileSponsorTicker campaigns={campaigns} />
    <div className="public-shell"><LeftAdRail campaigns={campaigns} /><main id="main-content" className="main-content">{children}</main><RightAdRail campaigns={campaigns} /></div>
    <PublicFooter />
  </SidebarRotationProvider>;
}
