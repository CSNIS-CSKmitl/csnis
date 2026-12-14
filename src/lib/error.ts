export interface ClientErrorInfo {
  code?: string;
  message: string;
  requestId?: string;
  details?: unknown;
}

/**
 * Safely extract structured error information from standardized `{ error: { code, message, requestId } }`,
 * legacy `{ message }` / `{ error: "..." }`, or raw Error/string values.
 * Never returns `[object Object]`.
 */
export function extractErrorInfo(
  payload: unknown,
  fallback = "เกิดข้อผิดพลาดในการดำเนินการ",
): ClientErrorInfo {
  if (payload === null || payload === undefined) {
    return { message: fallback };
  }

  if (typeof payload === "string") {
    const trimmed = payload.trim();
    return { message: trimmed || fallback };
  }

  if (payload instanceof Error) {
    return { message: payload.message?.trim() || fallback };
  }

  if (typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const topCode =
      typeof record.code === "string" && record.code.trim()
        ? record.code.trim()
        : undefined;
    const topRequestId =
      typeof record.requestId === "string" && record.requestId.trim()
        ? record.requestId.trim()
        : undefined;
    const topMessage =
      typeof record.message === "string" && record.message.trim()
        ? record.message.trim()
        : undefined;

    const nestedError = record.error;
    if (nestedError && typeof nestedError === "object") {
      const errObj = nestedError as Record<string, unknown>;
      const nestedMessage =
        typeof errObj.message === "string" && errObj.message.trim()
          ? errObj.message.trim()
          : undefined;
      const nestedCode =
        typeof errObj.code === "string" && errObj.code.trim()
          ? errObj.code.trim()
          : topCode;
      const nestedRequestId =
        typeof errObj.requestId === "string" && errObj.requestId.trim()
          ? errObj.requestId.trim()
          : topRequestId;

      return {
        code: nestedCode,
        message: nestedMessage || topMessage || fallback,
        requestId: nestedRequestId,
        ...(errObj.details !== undefined ? { details: errObj.details } : {}),
      };
    }

    if (typeof nestedError === "string" && nestedError.trim()) {
      return {
        code: topCode,
        message: nestedError.trim(),
        requestId: topRequestId,
      };
    }

    if (topMessage) {
      return {
        code: topCode,
        message: topMessage,
        requestId: topRequestId,
        ...(record.details !== undefined ? { details: record.details } : {}),
      };
    }
  }

  return { message: fallback };
}

/**
 * Safely extract a user-facing error message string from an API payload or error value.
 */
export function extractErrorMessage(
  payload: unknown,
  fallback = "เกิดข้อผิดพลาดในการดำเนินการ",
): string {
  return extractErrorInfo(payload, fallback).message;
}
