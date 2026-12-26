import type { Metadata } from "next";
import { BookingWizard } from "@/components/booking-wizard";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Book Spotlight", description: "Prepare a Spotlight advertising campaign. $299 USD / month per campaign; checkout is not connected in this frontend.", alternates: { canonical: absoluteUrl("/book/spotlight") }, robots: { index: false, follow: true } };

export default function BookSpotlight() { return <BookingWizard type="spotlight" />; }
