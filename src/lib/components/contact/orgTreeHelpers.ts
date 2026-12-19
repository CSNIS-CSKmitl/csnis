import {
  Award,
  Layers,
  Network,
  Server,
  ShieldCheck,
} from "lucide-svelte";
import type { OrgChartData, OrgNode } from "#lib/data/orgChart";
import { extractErrorMessage } from "#lib/error";

export const ORG_STORAGE_KEY = "csnis_custom_org_chart_v1";

export interface OrgCategoryStyle {
  icon: typeof ShieldCheck;
  border: string;
  bg: string;
  badgeBg: string;
  badgeText: string;
  accentBg: string;
  accentText: string;
}

export const orgCategoryConfig: Record<string, OrgCategoryStyle> = {
  executive: {
    icon: ShieldCheck,
    border: "border-border hover:border-foreground/35",
    bg: "bg-card",
    badgeBg: "bg-muted text-foreground border-border",
    badgeText: "text-foreground",
    accentBg: "bg-foreground text-background",
    accentText: "text-muted-foreground",
  },
  network: {
    icon: Network,
    border: "border-border hover:border-foreground/35",
    bg: "bg-card",
    badgeBg: "bg-muted text-foreground border-border",
    badgeText: "text-foreground",
    accentBg: "bg-foreground/90 text-background",
    accentText: "text-muted-foreground",
  },
  systems: {
    icon: Server,
    border: "border-border hover:border-foreground/35",
    bg: "bg-card",
    badgeBg: "bg-muted text-foreground border-border",
    badgeText: "text-foreground",
    accentBg: "bg-foreground/90 text-background",
    accentText: "text-muted-foreground",
  },
  services: {
    icon: Layers,
    border: "border-border hover:border-foreground/35",
    bg: "bg-card",
    badgeBg: "bg-muted text-foreground border-border",
    badgeText: "text-foreground",
    accentBg: "bg-foreground/90 text-background",
    accentText: "text-muted-foreground",
  },
  retired: {
    icon: Award,
    border: "border-border hover:border-foreground/35",
    bg: "bg-card",
    badgeBg: "bg-muted text-foreground border-border",
    badgeText: "text-foreground",
    accentBg: "bg-foreground/80 text-background",
    accentText: "text-muted-foreground",
  },
};

export function saveOrgChartToStorage(data: {
  chart: OrgNode;
  retiredMembers: OrgNode[];
}): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(ORG_STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore storage quota/privacy mode failures */
  }
}

export function loadOrgChartFromStorage(): {
  chart: OrgNode;
  retiredMembers: OrgNode[];
} | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(ORG_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore malformed localStorage cache */
  }
  return null;
}

export function filterOrgNodes(
  nodes: OrgNode[],
  selectedCategory: string,
  searchQuery: string,
): OrgNode[] {
  const q = searchQuery.trim().toLowerCase();
  return nodes.filter((n) => {
    const matchCat =
      selectedCategory === "all" || n.category === selectedCategory;
    const matchSearch =
      !q ||
      n.name.toLowerCase().includes(q) ||
      n.role.toLowerCase().includes(q) ||
      n.department.toLowerCase().includes(q) ||
      Boolean(n.honoraryTitle && n.honoraryTitle.toLowerCase().includes(q)) ||
      Boolean(n.retiredYear && n.retiredYear.toLowerCase().includes(q)) ||
      n.responsibilities.some((r) => r.toLowerCase().includes(q)) ||
      Boolean(n.skills && n.skills.some((s) => s.toLowerCase().includes(q)));
    return matchCat && matchSearch;
  });
}

export function downloadOrgChartJson(
  chart: OrgNode,
  retiredMembers: OrgNode[],
): void {
  const exportData = {
    chart,
    retiredMembers,
    exportedAt: new Date().toISOString(),
  };
  const dataStr =
    "data:text/json;charset=utf-8," +
    encodeURIComponent(JSON.stringify(exportData, null, 2));
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute(
    "download",
    `csnis-management-chart-${new Date().toISOString().slice(0, 10)}.json`,
  );
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export async function saveOrgChartToServer(
  chart: OrgNode,
  retiredMembers: OrgNode[],
  fallbackMessage = "เกิดข้อผิดพลาดในการบันทึกข้อมูล",
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch("/api/org-chart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "save_org_chart",
      chart,
      retiredMembers,
    }),
  });
  const result = await res.json().catch(() => null);
  if (res.ok && result?.success) {
    return { ok: true };
  }
  return { ok: false, error: extractErrorMessage(result, fallbackMessage) };
}

export async function resetOrgChartOnServer(): Promise<{
  ok: boolean;
  data?: OrgChartData;
  error?: string;
}> {
  const res = await fetch("/api/org-chart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "reset_org_chart" }),
  });
  const result = await res.json().catch(() => null);
  if (res.ok && result?.success && result?.data) {
    return { ok: true, data: result.data as OrgChartData };
  }
  return {
    ok: false,
    error: extractErrorMessage(result, "เกิดข้อผิดพลาดในการรีเซ็ตผัง"),
  };
}
