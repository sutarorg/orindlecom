import { z } from "zod";

import { getRotationSchedule } from "@/features/advertising/service";
import { jsonService } from "@/lib/route-helpers";

const querySchema = z.object({
  type: z.enum(["sidebar", "spotlight"]).default("sidebar"),
});

/**
 * GET /api/advertising/rotation?type=sidebar|spotlight
 * Returns a short-lived, type-specific rotation schedule (5,000 ms interval).
 * Pools are never mixed; empty pools mean unsold inventory (house card).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({ type: searchParams.get("type") ?? undefined });
  const type = parsed.success ? parsed.data.type : "sidebar";

  return jsonService(async () => {
    const schedule = await getRotationSchedule();
    return {
      intervalMs: schedule.intervalMs,
      expiresAt: schedule.expiresAt,
      creatives: type === "sidebar" ? schedule.sidebar : schedule.spotlight,
    };
  });
}
