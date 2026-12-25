import { API_ERROR_CODES } from "@orindle/shared";

import { getFounder } from "@/features/founders/service";
import { jsonService } from "@/lib/route-helpers";
import { ServiceError } from "@/lib/service-error";

type Props = { params: Promise<{ username: string }> };

/** GET /api/founders/[username]/products — published products only. */
export async function GET(_request: Request, { params }: Props) {
  const { username } = await params;
  return jsonService(async () => {
    const page = await getFounder(username);
    if (!page) {
      throw new ServiceError(API_ERROR_CODES.NOT_FOUND, "Founder not found.");
    }
    return page.products;
  });
}
