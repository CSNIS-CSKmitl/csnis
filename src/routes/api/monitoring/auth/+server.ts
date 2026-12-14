import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import {
  setTopologySession,
  verifyTopologyPin,
} from "$lib/server/topology-auth";
import { AppError, jsonErrorResponse } from "$lib/server/error";

export const POST: RequestHandler = async (event) => {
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
      setTopologySession(event);
      return json({ success: true, message: "Authenticated successfully." });
    } else {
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
