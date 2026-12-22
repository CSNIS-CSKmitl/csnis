import type { Handle } from "@sveltejs/kit/hooks";
import { ensureDataFilesExist } from "#lib/server/dataStore";
import { writeServiceAudit } from "#lib/server/audit-log";
import {
  SERVICE_NAME,
  createHandleError,
  resolveRequestId,
} from "#lib/server/error";

// Ensure data/topology.json and data/org-chart.json exist immediately upon server initialization
ensureDataFilesExist();

export const handle: Handle = async ({ event, resolve }) => {
  const requestId = resolveRequestId(event);
  event.locals.requestId = requestId;

  const response = await resolve(event);
  try {
    response.headers.set("x-request-id", requestId);
    response.headers.set("X-Frame-Options", "SAMEORIGIN");
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    response.headers.set(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=()",
    );
  } catch {
    // Ignore if response headers are immutable for this response type
  }

  if (
    !event.url.pathname.startsWith("/_app") &&
    event.url.pathname !== "/favicon.ico"
  ) {
    void writeServiceAudit(event, response.status);
  }
  return response;
};

export const handleError = createHandleError(SERVICE_NAME);
