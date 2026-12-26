import type { Metadata } from "next";
import { AdvertisingDetail } from "@/components/advertising-detail";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Spotlight advertising", description: "Spotlight: $299 USD / month per campaign. Three horizontal homepage banners immediately after the top three launches, with separate fair rotation.", alternates: { canonical: absoluteUrl("/advertise/spotlight") } };

export default function SpotlightAdvertising() { return <AdvertisingDetail type="spotlight" />; }
