import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import path from "path";
import { saveUploadedFile } from "#lib/server/dataStore";
import { hasTopologySession } from "#lib/server/topology-auth";
import { AppError, jsonErrorResponse } from "#lib/server/error";

const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
const VALID_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function detectImageExt(buf: Buffer): ".jpg" | ".png" | ".gif" | ".webp" | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return ".jpg";
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return ".png";
  }
  const gifSig = buf.subarray(0, 6).toString("ascii");
  if (gifSig === "GIF87a" || gifSig === "GIF89a") return ".gif";
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return ".webp";
  }
  return null;
}

export const POST: RequestHandler = async (event) => {
  if (!hasTopologySession(event)) {
    return jsonErrorResponse(
      new AppError("Admin authentication required.", {
        status: 401,
        code: "UPLOAD_AUTH_REQUIRED",
      }),
      { event },
    );
  }
  const { request } = event;
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return jsonErrorResponse(
        new AppError("กรุณาเลือกไฟล์ที่ต้องการอัปโหลด", {
          status: 400,
          code: "FILE_REQUIRED",
        }),
        { event },
      );
    }

    // Validate size (max 10MB)
    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      return jsonErrorResponse(
        new AppError("ขนาดไฟล์ไม่ถูกต้องหรือเกิน 10MB กรุณาเลือกไฟล์ที่เล็กลง", {
          status: 400,
          code: "FILE_TOO_LARGE",
        }),
        { event },
      );
    }

    // Enforce extension AND mime allowlist (no SVG / HTML)
    const rawExt = path.extname(file.name).toLowerCase();
    const mimeType = file.type || "";
    if (!ALLOWED_EXT.has(rawExt) || (mimeType && !VALID_MIMES.has(mimeType))) {
      return jsonErrorResponse(
        new AppError("รองรับเฉพาะไฟล์รูปภาพ (JPG, PNG, WebP, GIF)", {
          status: 400,
          code: "UNSUPPORTED_FILE_TYPE",
        }),
        { event },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const detectedExt = detectImageExt(buffer);
    if (!detectedExt) {
      return jsonErrorResponse(
        new AppError("เนื้อหาไฟล์ไม่ใช่รูปภาพที่รองรับ (JPG, PNG, WebP, GIF)", {
          status: 400,
          code: "INVALID_IMAGE_CONTENT",
        }),
        { event },
      );
    }

    // Generate clean unique filename using verified magic-byte extension
    const safeBase = file.name
      .replace(rawExt, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .substring(0, 30);
    const filename = `avatar-${safeBase || "member"}-${Date.now()}${detectedExt}`;

    const url = saveUploadedFile(filename, buffer);

    return json({
      success: true,
      url,
      filename,
      message: "อัปโหลดรูปภาพสำเร็จ",
    });
  } catch (err) {
    return jsonErrorResponse(err, {
      event,
      status: 500,
      code: "UPLOAD_FAILED",
      message: "เกิดข้อผิดพลาดในการอัปโหลดไฟล์",
      context: "POST /api/upload",
    });
  }
};
