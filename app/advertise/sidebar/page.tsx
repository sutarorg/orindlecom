import type { Metadata } from "next";
import { AdvertisingDetail } from "@/components/advertising-detail";
import { absoluteUrl } from "@/lib/paths";
import { advertisingPriceLabel } from "@/lib/pricing";

export const metadata: Metadata = { title: "Sidebar advertising", description: `Sidebar: ${advertisingPriceLabel("sidebar")} per campaign. Four cards on each desktop rail and a sponsored mobile ticker, with fair rotation.`, alternates: { canonical: absoluteUrl("/advertise/sidebar") } };

export default function SidebarAdvertising() { return <AdvertisingDetail type="sidebar" />; }
