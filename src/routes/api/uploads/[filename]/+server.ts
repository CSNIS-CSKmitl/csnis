import type { RequestHandler } from "./$types";
import fs from "fs";
import path from "path";
import { getUploadedFilePath } from "#lib/server/dataStore";
import { AppError, jsonErrorResponse } from "#lib/server/error";

const MIME_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
};

export const GET: RequestHandler = async (event) => {
  const filename = event.params.filename;
  if (!filename) {
    return jsonErrorResponse(
      new AppError("Uploaded file not found.", {
        status: 404,
        code: "UPLOAD_NOT_FOUND",
      }),
      { event },
    );
  }

  const filePath = getUploadedFilePath(filename);
  if (!filePath) {
    return jsonErrorResponse(
      new AppError("Uploaded file not found.", {
        status: 404,
        code: "UPLOAD_NOT_FOUND",
      }),
      { event },
    );
  }

  try {
    const ext = path.extname(filename).toLowerCase();
    const mime = MIME_TYPES[ext];
    const fileBuffer = fs.readFileSync(filePath);

    const headers: Record<string, string> = {
      "Content-Type": mime || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    };
    if (!mime) {
      headers["Content-Disposition"] = "attachment";
      headers["Content-Security-Policy"] = "sandbox";
    }

    return new Response(fileBuffer, { headers });
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code === "ENOENT") {
      return jsonErrorResponse(
        new AppError("Uploaded file not found.", {
          status: 404,
          code: "UPLOAD_NOT_FOUND",
          cause: err,
        }),
        { event },
      );
    }

    return jsonErrorResponse(err, {
      event,
      status: 500,
      code: "UPLOAD_READ_FAILED",
      message: "Failed to read uploaded file.",
      context: `GET /api/uploads/${filename}`,
    });
  }
};
