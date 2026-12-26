import type { Metadata } from "next";
import { AdvertisingDetail } from "@/components/advertising-detail";
import { absoluteUrl } from "@/lib/paths";
import { advertisingPriceLabel } from "@/lib/pricing";

export const metadata: Metadata = { title: "Spotlight advertising", description: `Spotlight: ${advertisingPriceLabel("spotlight")} per campaign. Three horizontal homepage banners immediately after the top three launches, with separate fair rotation.`, alternates: { canonical: absoluteUrl("/advertise/spotlight") } };

export default function SpotlightAdvertising() { return <AdvertisingDetail type="spotlight" />; }
