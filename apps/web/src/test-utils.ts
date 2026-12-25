import { vi } from "vitest";

/** Shared test helpers for component tests. */

export function envelopeResponse<T>(
  data: T | null,
  error: { code: string; message: string } | null = null,
  status = 200,
): Response {
  return new Response(JSON.stringify({ data, error }), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export const notConnectedResponse = (message = "Service not connected.") =>
  envelopeResponse(null, { code: "NOT_CONNECTED", message }, 501);

export function stubFetch(
  handler: (url: string, init?: RequestInit) => Response | Promise<Response>,
) {
  const fn = vi.fn(handler);
  vi.stubGlobal("fetch", fn);
  return fn;
}
