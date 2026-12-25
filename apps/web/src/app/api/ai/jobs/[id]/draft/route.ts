import { API_ERROR_CODES } from "@orindle/shared";

import { getDraft } from "@/features/submit/service";
import { jsonService } from "@/lib/route-helpers";
import { ServiceError } from "@/lib/service-error";

type Props = { params: Promise<{ id: string }> };

/**
 * GET /api/ai/jobs/[id]/draft — prefilled product draft with per-field
 * provenance. Prompt 7 wires the crawler/AI worker; Prompt 1 returns null
 * outside fixture runs (the UI then falls back to manual entry).
 */
export async function GET(_request: Request, { params }: Props) {
  const { id } = await params;
  return jsonService(async () => {
    const draft = await getDraft(id);
    if (!draft) {
      throw new ServiceError(
        API_ERROR_CODES.NOT_FOUND,
        "No draft is available for this job yet.",
      );
    }
    return draft;
  });
}
