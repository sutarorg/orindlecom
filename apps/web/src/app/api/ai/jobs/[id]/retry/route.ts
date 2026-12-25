import { API_ERROR_CODES } from "@orindle/shared";

import { retryJob } from "@/features/submit/service";
import { jsonService } from "@/lib/route-helpers";
import { ServiceError } from "@/lib/service-error";

type Props = { params: Promise<{ id: string }> };

/** POST /api/ai/jobs/[id]/retry — retry a failed/partial crawl job. */
export async function POST(_request: Request, { params }: Props) {
  const { id } = await params;
  return jsonService(
    async () => {
      try {
        return await retryJob(id);
      } catch {
        throw new ServiceError(API_ERROR_CODES.NOT_FOUND, "Crawl job not found.");
      }
    },
    { successStatus: 202 },
  );
}
