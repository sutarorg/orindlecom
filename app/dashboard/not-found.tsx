import { PackageOpen } from "lucide-react";
import {
  DashboardEmpty,
  DashboardPageHeading,
} from "@/components/dashboard-ui";

export default function DashboardNotFound() {
  return (
    <>
      <DashboardPageHeading
        title="This item isn’t available"
        description="It may not exist or may not belong to your account."
      />
      <DashboardEmpty
        icon={<PackageOpen size={26} strokeWidth={1.8} aria-hidden="true" />}
        title="Nothing to show here"
        description="Only products you own will appear in your workspace. Return to your products to continue."
        action="Back to my products"
        href="/dashboard/products"
      />
    </>
  );
}
