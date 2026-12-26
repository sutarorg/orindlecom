"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import type { Campaign } from "@/lib/types";
import { useRotation } from "@/hooks/use-rotation";
import { eligibleCampaigns } from "@/lib/ads";

const SidebarRotation = createContext<ReturnType<typeof useRotation> | null>(null);

export function SidebarRotationProvider({ campaigns, children }: { campaigns: Campaign[]; children: ReactNode }) {
  const rotation = useRotation(eligibleCampaigns(campaigns, "sidebar").length > 1);
  return <SidebarRotation.Provider value={rotation}>{children}</SidebarRotation.Provider>;
}

export function useSidebarRotation() {
  const context = useContext(SidebarRotation);
  if (!context) throw new Error("Sidebar rotation must be used inside SidebarRotationProvider");
  return context;
}
