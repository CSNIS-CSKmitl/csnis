import { extractErrorMessage } from "#lib/error";
import type {
  NetworkDevice,
  NetworkLink,
  NetworkSnapshot,
} from "#lib/monitoring/types";

export const TOPOLOGY_STORAGE_KEY = "csnis_custom_topology_v1";

export function saveTopologyToLocalStorage(data: NetworkSnapshot): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(
      TOPOLOGY_STORAGE_KEY,
      JSON.stringify({ devices: data.devices, links: data.links }),
    );
  } catch {
    /* LocalStorage permission fallback */
  }
}

export function loadTopologyFromLocalStorage(): {
  devices: NetworkDevice[];
  links: NetworkLink[];
} | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(TOPOLOGY_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* Fallback */
  }
  return null;
}

export function downloadTopologyJson(snapshot: NetworkSnapshot): void {
  const exportData = {
    devices: snapshot.devices,
    links: snapshot.links,
  };
  const dataStr =
    "data:text/json;charset=utf-8," +
    encodeURIComponent(JSON.stringify(exportData, null, 2));
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute(
    "download",
    `csnis-topology-${new Date().toISOString().slice(0, 10)}.json`,
  );
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export async function saveTopologyToServer(
  data: NetworkSnapshot,
): Promise<{ ok: boolean; error?: string }> {
  if (!data) return { ok: false, error: "ไม่มีข้อมูลแผนผังสำหรับบันทึก" };
  try {
    const res = await fetch("/api/monitoring", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_topology",
        devices: data.devices,
        links: data.links,
      }),
    });
    if (res.ok) return { ok: true };
    const errBody: unknown = await res.json().catch(() => null);
    return {
      ok: false,
      error: extractErrorMessage(
        errBody,
        "ไม่สามารถบันทึกแผนผังเครือข่ายลงเซิร์ฟเวอร์ได้",
      ),
    };
  } catch (err) {
    console.error("Error saving topology to server:", err);
    return {
      ok: false,
      error: "ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์เพื่อบันทึกแผนผังได้",
    };
  }
}

export async function resetTopologyOnServer(): Promise<{
  ok: boolean;
  error?: string;
}> {
  try {
    const res = await fetch("/api/monitoring", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset_topology" }),
    });
    if (res.ok) return { ok: true };
    const errBody: unknown = await res.json().catch(() => null);
    return {
      ok: false,
      error: extractErrorMessage(
        errBody,
        "เกิดข้อผิดพลาดในการรีเซ็ตแผนผังบนเซิร์ฟเวอร์",
      ),
    };
  } catch {
    return {
      ok: false,
      error: "เกิดข้อผิดพลาดในการรีเซ็ตผังบนเซิร์ฟเวอร์",
    };
  }
}

export function applyDeviceUpdate(
  snapshot: NetworkSnapshot,
  updated: NetworkDevice,
): NetworkSnapshot {
  const idx = snapshot.devices.findIndex((d) => d.id === updated.id);
  if (idx === -1) return snapshot;
  const devices = [...snapshot.devices];
  devices[idx] = { ...updated };
  return { ...snapshot, devices };
}

export function applyDeviceDelete(
  snapshot: NetworkSnapshot,
  id: string,
): NetworkSnapshot {
  return {
    ...snapshot,
    devices: snapshot.devices.filter((d) => d.id !== id),
    links: snapshot.links.filter((l) => l.source !== id && l.target !== id),
  };
}

export function applyDeviceAdd(
  snapshot: NetworkSnapshot,
  newDev: Omit<NetworkDevice, "status" | "latency" | "utilization"> & {
    connectedTo?: string;
  },
): { snapshot: NetworkSnapshot; added: NetworkDevice } {
  const added: NetworkDevice = {
    ...newDev,
    status: "online",
    latency: 1,
    utilization: 20,
  };
  const links = [...snapshot.links];
  if (newDev.connectedTo) {
    links.push({
      id: `link-${Date.now()}`,
      source: newDev.connectedTo,
      target: newDev.id,
      capacity: "1 Gbps",
      status: "online",
    });
  }
  return {
    added,
    snapshot: {
      ...snapshot,
      devices: [...snapshot.devices, added],
      links,
    },
  };
}

export function applyLinkConnect(
  snapshot: NetworkSnapshot,
  sourceId: string,
  targetId: string,
): NetworkSnapshot | null {
  if (sourceId === targetId) return null;
  const exists = snapshot.links.some(
    (l) =>
      (l.source === sourceId && l.target === targetId) ||
      (l.source === targetId && l.target === sourceId),
  );
  if (exists) return null;
  const newLink: NetworkLink = {
    id: `link-${Date.now()}`,
    source: sourceId,
    target: targetId,
    capacity: "1 Gbps",
    status: "online",
  };
  return { ...snapshot, links: [...snapshot.links, newLink] };
}

export function registerTopologyModelContext(
  getDevices: () => NetworkDevice[] | undefined,
  onSelect: (id: string) => void,
  signal: AbortSignal,
): void {
  const context = (
    document as Document & {
      modelContext?: {
        registerTool: (
          tool: unknown,
          options: { signal: AbortSignal },
        ) => void | Promise<void>;
      };
    }
  ).modelContext;

  if (!context?.registerTool) return;
  try {
    void Promise.resolve(
      context.registerTool(
        {
          name: "select_network_device",
          title: "Inspect network device",
          description:
            "Select a CSNIS device and show its current details in the topology view.",
          inputSchema: {
            type: "object",
            properties: { deviceId: { type: "string" } },
            required: ["deviceId"],
            additionalProperties: false,
          },
          annotations: { readOnlyHint: false, untrustedContentHint: false },
          execute(input: unknown) {
            const id = (input as { deviceId?: unknown })?.deviceId;
            const devices = getDevices();
            if (typeof id !== "string" || !devices?.some((d) => d.id === id)) {
              throw new Error("Unknown network device.");
            }
            onSelect(id);
            return devices.find((d) => d.id === id);
          },
        },
        { signal },
      ),
    ).catch(() => {});
  } catch {
    /* Optional browser capability. */
  }
}
