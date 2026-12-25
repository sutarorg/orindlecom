import { API_ERROR_CODES } from "@orindle/shared";

import { getGuide } from "@/features/guides/service";
import { jsonService } from "@/lib/route-helpers";
import { ServiceError } from "@/lib/service-error";

type Props = { params: Promise<{ slug: string }> };

/** GET /api/guides/[slug] — full editorial article. */
export async function GET(_request: Request, { params }: Props) {
  const { slug } = await params;
  return jsonService(async () => {
    const guide = await getGuide(slug);
    if (!guide) {
      throw new ServiceError(API_ERROR_CODES.NOT_FOUND, "Guide not found.");
    }
    return guide;
  });
}
