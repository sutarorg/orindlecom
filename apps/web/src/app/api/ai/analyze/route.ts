import { analyzeRequestSchema } from "@orindle/shared";

import { startAnalysis } from "@/features/submit/service";
import { jsonService, parseBody } from "@/lib/route-helpers";

/**
 * POST /api/ai/analyze — start a website crawl + AI draft job.
 * Prompt 1 honestly returns NOT_CONNECTED (501) outside fixture runs so the
 * submit flow falls back to manual entry; it never pretends a crawl happened.
 * Prompt 7: validates URL, enqueues a Supabase Queues message, worker runs
 * Playwright + OpenAI structured output.
 */
export async function POST(request: Request) {
  const body = parseBody(
    analyzeRequestSchema,
    await request.json().catch(() => ({})),
  );
  return jsonService(() => startAnalysis(body), { successStatus: 202 });
}
