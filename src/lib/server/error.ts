import { randomUUID } from "node:crypto";
import { json, type RequestEvent } from "@sveltejs/kit";
import type { HandleServerError } from "@sveltejs/kit/hooks";

export const SERVICE_NAME = "csnis";

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    requestId: string;
    details?: unknown;
  };
}

export interface AppErrorOptions {
  status?: number;
  code?: string;
  details?: unknown;
  expose?: boolean;
  cause?: unknown;
}

export interface JsonErrorOptions {
  status?: number;
  code?: string;
  message?: string;
  requestId?: string;
  details?: unknown;
  context?: string;
  service?: string;
  event?: Pick<RequestEvent, "locals" | "request" | "url">;
}

/**
 * Application error carrying HTTP status, stable error code, and safe exposure control.
 */
export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;
  readonly expose: boolean;

  constructor(message: string, options: AppErrorOptions = {}) {
    super(
      message,
      options.cause !== undefined ? { cause: options.cause } : undefined,
    );
    this.name = "AppError";
    this.status = options.status ?? 500;
    this.code = options.code ?? defaultCodeForStatus(this.status);
    this.details = options.details;
    this.expose = options.expose ?? this.status < 500;
  }
}

function defaultCodeForStatus(status: number): string {
  switch (status) {
    case 400:
      return "BAD_REQUEST";
    case 401:
      return "UNAUTHORIZED";
    case 403:
      return "FORBIDDEN";
    case 404:
      return "NOT_FOUND";
    case 409:
      return "CONFLICT";
    case 413:
      return "PAYLOAD_TOO_LARGE";
    case 415:
      return "UNSUPPORTED_MEDIA_TYPE";
    case 422:
      return "UNPROCESSABLE_ENTITY";
    case 429:
      return "TOO_MANY_REQUESTS";
    case 502:
      return "BAD_GATEWAY";
    case 503:
      return "SERVICE_UNAVAILABLE";
    case 504:
      return "GATEWAY_TIMEOUT";
    default:
      return status >= 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR";
  }
}

/**
 * Generate a unique request identifier for tracing across logs and HTTP responses.
 */
export function generateRequestId(): string {
  return `req_${randomUUID()}`;
}

/**
 * Resolve an existing requestId from event locals/headers or generate a fresh one.
 */
export function resolveRequestId(
  event?: Pick<RequestEvent, "locals" | "request">,
  explicit?: string,
): string {
  if (explicit && explicit.trim()) return explicit.trim();
  const fromLocals = event?.locals?.requestId;
  if (fromLocals && fromLocals.trim()) return fromLocals.trim();
  const fromHeader = event?.request?.headers?.get("x-request-id")?.trim();
  if (fromHeader && /^[a-zA-Z0-9._-]{8,64}$/.test(fromHeader)) {
    return fromHeader;
  }
  return generateRequestId();
}

/**
 * Log a structured server error without leaking sensitive secrets.
 */
export function logError(
  service: string,
  context: string,
  error: unknown,
  meta: Record<string, unknown> = {},
): void {
  const errInfo =
    error instanceof Error
      ? {
          name: error.name,
          message: error.message,
          stack: error.stack,
          ...(error instanceof AppError
            ? { status: error.status, code: error.code }
            : {}),
        }
      : { value: String(error) };

  console.error(
    JSON.stringify({
      level: "error",
      service,
      context,
      timestamp: new Date().toISOString(),
      ...meta,
      error: errInfo,
    }),
  );
}

/**
 * Create a standardized JSON error response with x-request-id header.
 */
export function jsonErrorResponse(
  error: unknown,
  options: JsonErrorOptions = {},
): Response {
  const service = options.service ?? SERVICE_NAME;
  const requestId = resolveRequestId(options.event, options.requestId);

  const status =
    options.status ?? (error instanceof AppError ? error.status : 500);
  const code =
    options.code ??
    (error instanceof AppError ? error.code : defaultCodeForStatus(status));

  let message: string;
  if (options.message) {
    message = options.message;
  } else if (error instanceof AppError) {
    message = error.expose
      ? error.message
      : "An unexpected server error occurred.";
  } else if (status < 500 && error instanceof Error && error.message) {
    message = error.message;
  } else {
    message = "An unexpected server error occurred.";
  }

  const details =
    options.details !== undefined
      ? options.details
      : error instanceof AppError
        ? error.details
        : undefined;

  if (status >= 500) {
    const context =
      options.context ??
      (options.event
        ? `${options.event.request.method} ${options.event.url.pathname}`
        : "api");
    logError(service, context, error, { requestId, status, code });
  }

  const body: ApiErrorBody = {
    error: {
      code,
      message,
      requestId,
      ...(details !== undefined ? { details } : {}),
    },
  };

  return json(body, {
    status,
    headers: {
      "x-request-id": requestId,
    },
  });
}

/**
 * Create a SvelteKit handleError hook that logs server failures and returns safe App.Error metadata.
 */
export function createHandleError(
  service: string = SERVICE_NAME,
): HandleServerError {
  return ({ error, event, kind }) => {
    const requestId = resolveRequestId(event);
    event.locals.requestId = requestId;

    const effectiveStatus =
      error instanceof AppError
        ? error.status
        : kind === "framework" || kind === "validation"
          ? error.status
          : typeof (error as { status?: unknown })?.status === "number"
            ? Number((error as { status: number }).status)
            : 500;
    const message =
      kind === "framework" || kind === "validation" || kind === "app"
        ? error.message
        : error instanceof Error
          ? error.message
          : "";
    const code =
      error instanceof AppError
        ? error.code
        : defaultCodeForStatus(effectiveStatus);

    let safeMessage: string;
    if (error instanceof AppError) {
      safeMessage = error.expose
        ? error.message
        : "An unexpected internal error occurred. Please try again later.";
    } else if (effectiveStatus === 404) {
      safeMessage = "The requested page or resource could not be found.";
    } else if (effectiveStatus < 500) {
      safeMessage = message || "Unable to process request.";
    } else {
      safeMessage =
        "An unexpected internal error occurred. Please try again later.";
    }

    if (effectiveStatus >= 500 || effectiveStatus !== 404) {
      logError(
        service,
        `${event.request.method} ${event.url.pathname}`,
        error,
        {
          requestId,
          status: effectiveStatus,
          code,
        },
      );
    }

    return {
      message: safeMessage,
      code,
      requestId,
    };
  };
}
