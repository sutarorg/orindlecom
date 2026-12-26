import type { ServiceResult } from "@/lib/types";
import { emptyAdminData, type AdminData, type AdminSession } from "@/lib/admin";

export type AdminMutation = {
  action: string;
  resource: string;
  resourceId?: string;
  reason?: string;
  metadata?: Record<string, unknown>;
};

// Frontend-only boundary. No data is seeded and no write reports success.
// Prompt 07 must enforce admin authorization on the server, with RLS and audited mutations.
export const adminService = {
  available: false,
  async getSession(): Promise<AdminSession | null> {
    return null;
  },
  async getData(): Promise<AdminData> {
    return emptyAdminData;
  },
  async mutate(input: AdminMutation): Promise<ServiceResult> {
    return {
      ok: false,
      code: "unavailable",
      message: `Admin changes are not connected yet. ${input.action} was not performed, nothing was saved, and no audit entry was created.`,
    };
  },
};
