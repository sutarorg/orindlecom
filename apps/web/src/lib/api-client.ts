import type { ApiError, Envelope } from "@orindle/shared";
import { API_ERROR_CODES } from "@orindle/shared";

/**
 * Browser-side API client for ORINDLE route handlers.
 * All handlers return the `{ data, error, meta }` envelope; this helper
 * normalizes network failures into the same shape so UI error states are
 * consistent.
 */
export class ApiRequestError extends Error {
  readonly code: string;
  readonly details?: unknown;

  constructor(error: ApiError) {
    super(error.message);
    this.name = "ApiRequestError";
    this.code = error.code;
    this.details = error.details;
  }
}

export function isNotConnected(error: unknown): boolean {
  return error instanceof ApiRequestError && error.code === API_ERROR_CODES.NOT_CONNECTED;
}

export function isUnauthenticated(error: unknown): boolean {
  return error instanceof ApiRequestError && error.code === API_ERROR_CODES.UNAUTHENTICATED;
}

async function parseEnvelope<T>(response: Response): Promise<Envelope<T>> {
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiRequestError({
      code: API_ERROR_CODES.INTERNAL_ERROR,
      message: "The server returned an unreadable response. Please try again.",
    });
  }

  const envelope = payload as Envelope<T>;
  if (envelope && typeof envelope === "object" && "error" in envelope && envelope.error) {
    throw new ApiRequestError(envelope.error);
  }
  return envelope;
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<Envelope<T>> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiRequestError({
      code: API_ERROR_CODES.INTERNAL_ERROR,
      message: "Network error — check your connection and try again.",
    });
  }
  return parseEnvelope<T>(response);
}

export async function apiPost<T>(
  path: string,
  body?: unknown,
): Promise<Envelope<T>> {
  return apiRequest<T>(path, {
    method: "POST",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export async function apiGet<T>(path: string): Promise<Envelope<T>> {
  return apiRequest<T>(path, { method: "GET" });
}
