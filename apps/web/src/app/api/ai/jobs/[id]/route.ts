import { API_ERROR_CODES } from "@orindle/shared";

import { getJob } from "@/features/submit/service";
import { jsonService } from "@/lib/route-helpers";
import { ServiceError } from "@/lib/service-error";

type Props = { params: Promise<{ id: string }> };

/** GET /api/ai/jobs/[id] — real crawl job status (poll while running). */
export async function GET(_request: Request, { params }: Props) {
  const { id } = await params;
  return jsonService(async () => {
    const job = await getJob(id);
    if (!job) {
      throw new ServiceError(API_ERROR_CODES.NOT_FOUND, "Crawl job not found.");
    }
    return job;
  });
}
