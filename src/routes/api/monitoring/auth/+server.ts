import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import {
  clearTopologySession,
  setTopologySession,
  verifyTopologyPin,
} from "#lib/server/topology-auth";
import { AppError, jsonErrorResponse } from "#lib/server/error";

const failedAttempts = new Map<string, { count: number; lockedUntil: number }>();
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_WINDOW_MS = 15 * 60 * 1000;

function getClientKey(event: Parameters<RequestHandler>[0]): string {
  try {
    return event.getClientAddress();
  } catch {
    return "unknown";
  }
}

export const POST: RequestHandler = async (event) => {
  const clientKey = getClientKey(event);
  const now = Date.now();
  const state = failedAttempts.get(clientKey);
  if (state && state.lockedUntil > now) {
    return jsonErrorResponse(
      new AppError("Too many failed PIN attempts. Please try again later.", {
        status: 429,
        code: "TOO_MANY_ATTEMPTS",
      }),
      { event },
    );
  }

  try {
    const body = (await event.request.json()) as { pin?: string };
    if (!body || typeof body.pin !== "string") {
      return jsonErrorResponse(
        new AppError("PIN is required.", {
          status: 400,
          code: "PIN_REQUIRED",
        }),
        { event },
      );
    }

    if (verifyTopologyPin(body.pin.trim())) {
      failedAttempts.delete(clientKey);
      setTopologySession(event);
      return json({ success: true, message: "Authenticated successfully." });
    } else {
      const nextCount = (state && state.lockedUntil <= now ? 0 : state?.count || 0) + 1;
      if (failedAttempts.size > 2000) {
        for (const [k, v] of failedAttempts) {
          if (v.lockedUntil <= now && v.count < MAX_FAILED_ATTEMPTS) {
            failedAttempts.delete(k);
          }
        }
      }
      failedAttempts.set(clientKey, {
        count: nextCount,
        lockedUntil: nextCount >= MAX_FAILED_ATTEMPTS ? now + LOCK_WINDOW_MS : 0,
      });
      return jsonErrorResponse(
        new AppError("Invalid Admin PIN.", {
          status: 401,
          code: "INVALID_PIN",
        }),
        { event },
      );
    }
  } catch (err) {
    console.warn(
      "[monitoring/auth] Malformed authentication request:",
      err instanceof Error ? err.message : err,
    );
    return jsonErrorResponse(
      new AppError("Malformed authentication request.", {
        status: 400,
        code: "INVALID_AUTH_REQUEST",
        cause: err,
      }),
      { event },
    );
  }
};

export const DELETE: RequestHandler = async (event) => {
  clearTopologySession(event);
  return json({ success: true, message: "Signed out." });
};
