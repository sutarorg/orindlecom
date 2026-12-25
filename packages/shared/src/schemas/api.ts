import { z } from "zod";

/**
 * Standard ORINDLE API envelope (backend blueprint §6).
 * Every route handler returns `{ data, error, meta }`.
 */
export const apiErrorSchema = z.object({
  /** Stable machine-readable error code. */
  code: z.string().min(1),
  /** Human-readable, safe to display. Never leaks internals. */
  message: z.string().min(1),
  /** Optional field-level details for validation errors. */
  details: z.unknown().optional(),
});

export type ApiError = z.infer<typeof apiErrorSchema>;

/** Error codes shared between frontend services and backend handlers. */
export const API_ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  NOT_FOUND: "NOT_FOUND",
  UNAUTHENTICATED: "UNAUTHENTICATED",
  FORBIDDEN: "FORBIDDEN",
  CONFLICT: "CONFLICT",
  RATE_LIMITED: "RATE_LIMITED",
  /**
   * The route exists and the contract is defined, but the backing service
   * (Supabase, crawler, payments, email) is not connected in this environment.
   * The UI must show an honest failure — never fake success.
   */
  NOT_CONNECTED: "NOT_CONNECTED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES];

export function envelopeSchema<T extends z.ZodTypeAny>(data: T) {
  return z.object({
    data: data.nullable(),
    error: apiErrorSchema.nullable(),
    meta: z.record(z.string(), z.unknown()).optional(),
  });
}

export type Envelope<T> = {
  data: T | null;
  error: ApiError | null;
  meta?: Record<string, unknown>;
};

/** Pagination meta attached to list responses. */
export const paginationMetaSchema = z.object({
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  perPage: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
});

export type PaginationMeta = z.infer<typeof paginationMetaSchema>;
