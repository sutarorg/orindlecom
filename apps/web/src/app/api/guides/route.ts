import { listGuides } from "@/features/guides/service";
import { jsonService } from "@/lib/route-helpers";

/** GET /api/guides — published editorial entries (empty until Prompt 6 content). */
export async function GET() {
  return jsonService(() => listGuides());
}
