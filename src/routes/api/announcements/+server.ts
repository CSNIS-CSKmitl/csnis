import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { createHash } from "node:crypto";
import { env } from "$env/dynamic/private";
const url =
  env.PRIVATE_POCKETBASE_URL ??
  env.POCKETBASE_URL ??
  env.PUBLIC_POCKETBASE_URL ??
  "http://192.168.15.14:8080";
export const GET: RequestHandler = async ({ locals }) => {
  try {
    const r = await fetch(
      `${url}/api/collections/announcements/records?filter=status%3D%22published%22&sort=-updated&perPage=100`,
    );
    const data = await r.json();
    const items = (data.items || []).filter(
      (a: any) =>
        !a.targets?.length ||
        a.targets.includes("all") ||
        a.targets.includes("csnis"),
    );
    return json({ items, configured: r.ok });
  } catch (err) {
    console.warn(
      `[announcements] Failed to fetch announcements (requestId=${locals.requestId ?? "unknown"}):`,
      err instanceof Error ? err.message : err,
    );
    return json({ items: [], configured: false });
  }
};
export const POST: RequestHandler = async ({
  request,
  getClientAddress,
  locals,
}) => {
  try {
    const p = await request.json();
    const id = String(p.announcement || p.id || "").trim();
    if (!/^[a-zA-Z0-9_-]{1,32}$/.test(id))
      return json({ ok: true, recorded: false });
    const viewer_hash = createHash("sha256")
      .update(
        `${getClientAddress()}:${request.headers.get("user-agent") || "unknown"}`,
      )
      .digest("hex");
    const r = await fetch(`${url}/api/collections/announcement_reads/records`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        announcement: id,
        revision: String(p.revision || "default").slice(0, 100),
        site: "i1xjo94dysy434b", // CSNIS relation in services
        viewer_hash,
      }),
    });
    return json({ ok: true, recorded: r.ok });
  } catch (err) {
    console.warn(
      `[announcements] Failed to record announcement read (requestId=${locals.requestId ?? "unknown"}):`,
      err instanceof Error ? err.message : err,
    );
    return json({ ok: true, recorded: false });
  }
};
