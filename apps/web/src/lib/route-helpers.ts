import { NextResponse } from "next/server";
import type { z } from "zod";

import { API_ERROR_CODES } from "@orindle/shared";

import { ServiceError, statusForCode } from "@/lib/service-error";

/**
 * Thin route-handler wrapper: run a service call and emit the standard
 * `{ data, error, meta }` envelope. Handlers stay small (backend blueprint §6);
 * business rules live in feature services.
 */

type Success<T> = { data: T; error: null; meta?: Record<string, unknown> };
type Failure = { data: null; error: { code: string; message: string; details?: unknown } };

export async function jsonService<T>(
  fn: () => Promise<T>,
  options?: { meta?: Record<string, unknown>; successStatus?: number },
): Promise<NextResponse<Success<T> | Failure>> {
  try {
    const data = await fn();
    const body: Success<T> = { data, error: null };
    if (options?.meta) body.meta = options.meta;
    return NextResponse.json(body, { status: options?.successStatus ?? 200 });
  } catch (error) {
    return errorResponse(error);
  }
}

export function errorResponse(error: unknown): NextResponse<Failure> {
  if (error instanceof ServiceError) {
    return NextResponse.json(
      { data: null, error: { code: error.code, message: error.message } },
      { status: error.status },
    );
  }
  // Never leak internals to clients.
  console.error("[api] unhandled error:", error);
  return NextResponse.json(
    {
      data: null,
      error: {
        code: API_ERROR_CODES.INTERNAL_ERROR,
        message: "Something went wrong on our side. Please try again.",
      },
    },
    { status: 500 },
  );
}

/** Parse a request body with a Zod schema, mapping failures to 400. */
export function parseBody<S extends z.ZodTypeAny>(
  schema: S,
  payload: unknown,
): z.infer<S> {
  const result = schema.safeParse(payload);
  if (!result.success) {
    throw new ServiceError(
      API_ERROR_CODES.VALIDATION_ERROR,
      "Please correct the highlighted fields.",
      statusForCode(API_ERROR_CODES.VALIDATION_ERROR),
    );
  }
  return result.data;
}

/** Parse URL search params with a Zod schema (coercion-friendly). */
export function parseQuery<S extends z.ZodTypeAny>(
  schema: S,
  params: URLSearchParams,
): z.infer<S> {
  const record: Record<string, string> = {};
  params.forEach((value, key) => {
    record[key] = value;
  });
  return parseBody(schema, record);
}
