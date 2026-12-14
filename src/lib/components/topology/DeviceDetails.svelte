<script lang="ts">
  import type { NetworkDevice, DeviceKind } from "$lib/monitoring/types";
  import StatusBadge from "./StatusBadge.svelte";
  import DeviceEditForm from "./DeviceEditForm.svelte";
  import {
    Activity,
    CheckCircle2,
    Copy,
    Edit2,
    Info,
    X,
    XCircle,
  } from "lucide-svelte";
  import { toast } from "$lib/toast";
  import { extractErrorMessage } from "$lib/error";
  import type { DeviceUptimeStat, OfflineIncident } from "$lib/monitoring-stats";

  let {
    device,
    deviceStat,
    deviceIncidents = [],
    editMode = false,
    onupdate,
    ondelete,
  }: {
    device: NetworkDevice | undefined;
    deviceStat?: DeviceUptimeStat;
    deviceIncidents?: OfflineIncident[];
    editMode?: boolean;
    onupdate?: (updated: NetworkDevice) => void;
    ondelete?: (id: string) => void;
  } = $props();

  let pinging = $state(false);
  let pingResult = $state<{
    latency?: number;
    status?: string;
    error?: string;
  } | null>(null);
  let editing = $state(false);

  let editName = $state("");
  let editIp = $state("");
  let editLocation = $state("");
  let editKind = $state<DeviceKind>("switch");
  let editWidth = $state(158);
  let editHeight = $state(100);

  function startEditing() {
    if (!device) return;
    editName = device.name;
    editIp = device.address;
    editLocation = device.location;
    editKind = device.kind;
    editWidth = device.width || 158;
    editHeight = device.height || 100;
    editing = true;
  }

  function saveChanges() {
    if (!device || !onupdate) return;
    device.name = editName.trim();
    device.address = editIp.trim() || "Unnumbered (L2 Bridge)";
    device.location = editLocation.trim();
    device.kind = editKind;
    device.width = editWidth;
    device.height = editHeight;
    onupdate(device);
    editing = false;
    toast.success(`อัปเดตข้อมูล "${device.name}" แล้ว`);
  }

  async function copyIp(ip: string) {
    try {
      await navigator.clipboard.writeText(ip);
      toast.success(`คัดลอก IP ${ip} เรียบร้อยแล้ว`);
    } catch {
      toast.error("ไม่สามารถคัดลอก IP ได้");
    }
  }

  function handleDelete() {
    if (!device || !ondelete) return;
    if (
      confirm(
        `คุณต้องการลบอุปกรณ์ "${device.name}" ออกจากแผนผังเครือข่ายใช่หรือไม่?`,
      )
    ) {
      ondelete(device.id);
      editing = false;
    }
  }

  async function runPingTest() {
    if (!device) return;
    pinging = true;
    pingResult = null;
    try {
      const res = await fetch("/api/monitoring", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ping", targetIp: device.address }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = extractErrorMessage(
          data,
          `ไม่สามารถทดสอบ Ping ได้ (HTTP ${res.status})`,
        );
        pingResult = { error: msg };
        toast.error(msg);
      } else if (data?.status === "online") {
        pingResult = { latency: data.latency, status: "online" };
        toast.success(`Ping ${device.address} สำเร็จ (${data.latency}ms)`);
      } else {
        pingResult = {
          error: "Request timed out / Target Unreachable (offline)",
        };
        toast.error(`Ping ${device.address} ไม่ตอบสนอง (offline)`);
      }
    } catch {
      pingResult = { error: "Network error performing live probe." };
      toast.error("ไม่สามารถเชื่อมต่อเพื่อทดสอบ Ping ได้");
    } finally {
      pinging = false;
    }
  }
</script>

<section class="panel p-6" aria-label="Device details">
  <div class="flex items-center justify-between pb-3 border-b border-border">
    <h3 class="text-xs font-bold text-muted-foreground">Device Diagnostics</h3>
    {#if device && editMode}
      {#if editing}
        <button
          onclick={() => (editing = false)}
          class="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 font-medium"
        >
          <X size={14} />
          Close
        </button>
      {:else}
        <button
          onclick={startEditing}
          class="text-xs text-accent-foreground hover:text-primary flex items-center gap-1 font-medium bg-accent px-2 py-1 rounded"
        >
          <Edit2 size={13} />
          Edit Device
        </button>
      {/if}
    {/if}
  </div>

  {#if device}
    {@const isUnnumberedL2 =
      !device.address ||
      device.address === "N/A" ||
      device.address.toLowerCase().includes("l2") ||
      device.address.toLowerCase().includes("bridge") ||
      device.address.toLowerCase().includes("unnumbered")}

    {#if editing && editMode}
      <DeviceEditForm
        bind:editName
        bind:editIp
        bind:editLocation
        bind:editKind
        bind:editWidth
        bind:editHeight
        onsave={saveChanges}
        oncancel={() => (editing = false)}
        ondelete={handleDelete}
      />
    {:else}
      <div class="flex items-start justify-between gap-2 pt-3">
        <h3 class="font-semibold text-base text-card-foreground">{device.name}</h3>
        <StatusBadge status={device.status} />
      </div>
      <p class="mt-1 text-xs muted">{device.location}</p>

      <dl class="mt-5 space-y-3 text-xs">
        <div class="flex items-center justify-between gap-4">
          <dt class="muted">
            {isUnnumberedL2 ? "Layer 2 Interface" : "Management IP"}
          </dt>
          <dd class="font-mono font-medium text-foreground">
            {#if isUnnumberedL2}
              <span
                class="inline-block bg-accent text-accent-foreground border border-border px-2 py-0.5 rounded text-[11px]"
                >Unnumbered L2 Bridge</span
              >
            {:else}
              <span class="inline-flex items-center gap-1.5">
                <span>{device.address}</span>
                <button
                  type="button"
                  onclick={() => device && copyIp(device.address)}
                  class="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                  title="คัดลอก IP Address"
                  aria-label="คัดลอก IP Address"
                >
                  <Copy size={12} />
                </button>
              </span>
            {/if}
          </dd>
        </div>
        <div class="flex justify-between">
          <dt class="muted">Response time</dt>
          <dd class="font-medium text-foreground">
            {device.latency} ms
            {#if deviceStat && deviceStat.totalSamples > 1}
              <span class="text-muted-foreground font-normal">
                (avg {deviceStat.avgLatencyMs} ms)
              </span>
            {/if}
          </dd>
        </div>
        <div class="flex justify-between">
          <dt class="muted">Utilization</dt>
          <dd class="font-medium text-foreground">{device.utilization}%</dd>
        </div>
        <div class="flex justify-between">
          <dt class="muted">Uptime rate</dt>
          <dd class="font-semibold text-success">
            {deviceStat
              ? `${deviceStat.uptimePct}%`
              : device.status === "online"
                ? "100%"
                : "0%"}
            {#if deviceStat && deviceStat.totalSamples > 0}
              <span class="text-muted-foreground font-normal">
                ({deviceStat.onlineSamples}/{deviceStat.totalSamples} samples)
              </span>
            {/if}
          </dd>
        </div>
      </dl>

      <meter
        class="mt-3 w-full h-2 rounded overflow-hidden"
        min="0"
        max="100"
        low="60"
        high="80"
        optimum="30"
        value={device.utilization}
        aria-label={`${device.name} utilization`}>{device.utilization}%</meter
      >

      {#if deviceIncidents.length > 0}
        <div class="mt-4 rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-xs dark:border-amber-900 dark:bg-amber-950/40">
          <div class="font-semibold text-amber-900 dark:text-amber-300 mb-1">
            ประวัติออฟไลน์ล่าสุด ({deviceIncidents.length})
          </div>
          <ul class="space-y-1 text-[11px] text-amber-800 dark:text-amber-200">
            {#each deviceIncidents.slice(0, 3) as inc (inc.id)}
              <li class="flex items-center justify-between gap-2">
                <span class="font-mono">
                  {new Date(inc.startedAt).toLocaleTimeString("th-TH", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span>
                  {inc.ongoing
                    ? "กำลังออฟไลน์"
                    : `นาน ${Math.max(1, Math.round(inc.durationMs / 60000))} นาที`}
                </span>
              </li>
            {/each}
          </ul>
        </div>
      {/if}

      <div class="mt-5 pt-4 border-t border-border">
        {#if isUnnumberedL2}
          <div
            class="rounded-lg bg-accent p-2.5 text-xs text-accent-foreground border border-border flex items-center gap-2"
          >
            <Info size={15} class="shrink-0 text-primary" />
            <span>Linux Virtual Bridge: Frame Forwarding Active (No IP required)</span>
          </div>
        {:else}
          <button
            onclick={runPingTest}
            disabled={pinging}
            class="w-full flex items-center justify-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs font-medium text-foreground hover:bg-muted/80 transition-colors disabled:opacity-60"
          >
            <Activity
              size={14}
              class={pinging ? "text-primary" : "text-muted-foreground"}
            />
            {pinging ? "Pinging target…" : "Run Live Ping Test"}
          </button>

          {#if pingResult}
            <div
              class="mt-3 rounded-md p-2.5 text-xs flex items-center gap-2 {pingResult.error
                ? 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900'}"
            >
              {#if pingResult.error}
                <XCircle size={15} class="shrink-0 text-destructive" />
                <span>{pingResult.error}</span>
              {:else}
                <CheckCircle2 size={15} class="shrink-0 text-success" />
                <span>Probe Success: {pingResult.latency}ms ({pingResult.status})</span>
              {/if}
            </div>
          {/if}
        {/if}
      </div>
    {/if}
  {:else}
    <p class="muted text-xs">
      Select a device to view details and diagnostics.
    </p>
  {/if}
</section>
