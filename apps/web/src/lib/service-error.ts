import { API_ERROR_CODES, type ApiErrorCode } from "@orindle/shared";

/**
 * Error thrown by feature services. Route handlers convert it into the
 * standard `{ data: null, error }` envelope with an appropriate status;
 * pages translate it into 404s and honest error states.
 */
export class ServiceError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;

  constructor(code: ApiErrorCode, message: string, status?: number) {
    super(message);
    this.name = "ServiceError";
    this.code = code;
    this.status = status ?? statusForCode(code);
  }
}

export function statusForCode(code: ApiErrorCode): number {
  switch (code) {
    case API_ERROR_CODES.VALIDATION_ERROR:
      return 400;
    case API_ERROR_CODES.UNAUTHENTICATED:
      return 401;
    case API_ERROR_CODES.FORBIDDEN:
      return 403;
    case API_ERROR_CODES.NOT_FOUND:
      return 404;
    case API_ERROR_CODES.CONFLICT:
      return 409;
    case API_ERROR_CODES.RATE_LIMITED:
      return 429;
    case API_ERROR_CODES.NOT_CONNECTED:
      return 501;
    case API_ERROR_CODES.INTERNAL_ERROR:
    default:
      return 500;
  }
}

/** Message shown when a backing service is not connected in this environment. */
export const NOT_CONNECTED_MESSAGES = {
  newsletter:
    "Newsletter signup is not connected in this environment — your address was not stored.",
  analyze:
    "The website analyzer is not connected in this environment. You can enter your product details manually.",
  publish:
    "Product publishing is not connected in this environment — nothing was saved.",
  vote: "Voting is not connected in this environment.",
  bookmark: "Bookmarks are not connected in this environment.",
  comment: "Comments are not connected in this environment.",
} as const;

export function notConnected(message: string): ServiceError {
  return new ServiceError(API_ERROR_CODES.NOT_CONNECTED, message);
}
