import type { Metadata } from "next";
import { BookingWizard } from "@/components/booking-wizard";
import { absoluteUrl } from "@/lib/paths";

export const metadata: Metadata = { title: "Book Sidebar", description: "Prepare a Sidebar advertising campaign. $99 USD / month per campaign; checkout is not connected in this frontend.", alternates: { canonical: absoluteUrl("/book/sidebar") }, robots: { index: false, follow: true } };

export default function BookSidebar() { return <BookingWizard type="sidebar" />; }
