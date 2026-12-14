import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import path from "path";
import { saveUploadedFile } from "$lib/server/dataStore";
import { AppError, jsonErrorResponse } from "$lib/server/error";

export const POST: RequestHandler = async (event) => {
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
    if (file.size > 10 * 1024 * 1024) {
      return jsonErrorResponse(
        new AppError("ขนาดไฟล์เกิน 10MB กรุณาเลือกไฟล์ที่เล็กลง", {
          status: 400,
          code: "FILE_TOO_LARGE",
        }),
        { event },
      );
    }

    // Validate file type
    const mimeType = file.type || "";
    const validMimes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    const isImage =
      validMimes.includes(mimeType) ||
      Boolean(file.name.match(/\.(jpe?g|png|webp|gif)$/i));

    if (!isImage) {
      return jsonErrorResponse(
        new AppError("รองรับเฉพาะไฟล์รูปภาพ (JPG, PNG, WebP, GIF)", {
          status: 400,
          code: "UNSUPPORTED_FILE_TYPE",
        }),
        { event },
      );
    }

    // Get safe extension
    let ext = path.extname(file.name).toLowerCase() || ".webp";
    if (!ext.startsWith(".")) ext = "." + ext;

    // Generate clean unique filename
    const safeBase = file.name
      .replace(ext, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .substring(0, 30);
    const filename = `avatar-${safeBase || "member"}-${Date.now()}${ext}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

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
