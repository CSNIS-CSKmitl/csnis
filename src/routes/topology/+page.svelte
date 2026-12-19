<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { PageHeader } from "#lib/components/layout";
  import {
    AddDeviceModal,
    AdminPinModal,
    ConnectionsTable,
    DeviceDetails,
    NetworkSummary,
    RecentEvents,
    RefreshToolbar,
    TopologyErrorBanner,
    TopologyMapPanel,
    TopologySkeleton,
    applyDeviceAdd,
    applyDeviceDelete,
    applyDeviceUpdate,
    applyLinkConnect,
    downloadTopologyJson,
    registerTopologyModelContext,
    resetTopologyOnServer,
    saveTopologyToLocalStorage,
    saveTopologyToServer,
  } from "#lib/components/topology";
  import { createMockProvider } from "#lib/monitoring/mock";
  import { createApiProvider } from "#lib/monitoring/api";
  import { createPoller } from "#lib/monitoring/poller";
  import { toast } from "#lib/toast";
  import {
    computeMonitoringStats,
    type DeviceFilter,
    type StatsTimeRange,
  } from "#lib/monitoring-stats";
  import type {
    NetworkSnapshot,
    NetworkDevice,
  } from "#lib/monitoring/types";

  let snapshot = $state<NetworkSnapshot | null>(null);
  let selected = $state("opnsense");
  let autoRefresh = $state(true);
  let busy = $state(false);
  let error = $state("");
  let providerMode = $state<"mock" | "api">("api");
  let timeRange = $state<StatsTimeRange>("today");
  let activeFilter = $state<DeviceFilter>("all");
  let editMode = $state(false);
  let fullWidth = $state(false);
  let hasUnsavedChanges = $state(false);

  let pinModalOpen = $state(false);
  let addModalOpen = $state(false);
  let isSaving = $state(false);

  let poller: ReturnType<typeof createPoller> | undefined;
  let selectedDevice = $derived(
    snapshot?.devices.find((d) => d.id === selected),
  );
  let currentStats = $derived(
    snapshot
      ? snapshot.stats && snapshot.stats.range === timeRange
        ? snapshot.stats
        : computeMonitoringStats(snapshot, snapshot.samples ?? [], timeRange)
      : null,
  );
  let selectedDeviceStat = $derived(
    selected && currentStats ? currentStats.deviceStats[selected] : undefined,
  );
  let selectedDeviceIncidents = $derived(
    selected && currentStats
      ? currentStats.offlineHistory.filter((inc) => inc.deviceId === selected)
      : [],
  );

  function selectDevice(id: string) {
    selected = id;
  }

  async function handleSaveLayout() {
    if (!snapshot) return;
    isSaving = true;
    const result = await saveTopologyToServer(snapshot);
    isSaving = false;
    if (result.ok) {
      hasUnsavedChanges = false;
      await poller?.refresh();
      toast.success("บันทึกแผนผังเครือข่ายลงเซิร์ฟเวอร์เรียบร้อยแล้ว");
    } else {
      toast.error(
        result.error || "ไม่สามารถบันทึกแผนผังเครือข่ายลงเซิร์ฟเวอร์ได้",
      );
    }
  }

  async function handleResetLayout() {
    if (
      !confirm(
        "คุณต้องการรีเซ็ตแผนผังเครือข่ายกลับเป็นค่าเริ่มต้นบนเซิร์ฟเวอร์ใช่หรือไม่?",
      )
    ) {
      return;
    }
    isSaving = true;
    const result = await resetTopologyOnServer();
    isSaving = false;
    if (result.ok) {
      hasUnsavedChanges = false;
      await poller?.refresh();
      toast.success("รีเซ็ตแผนผังเครือข่ายบนเซิร์ฟเวอร์เรียบร้อยแล้ว");
    } else {
      toast.error(
        result.error || "เกิดข้อผิดพลาดในการรีเซ็ตแผนผังบนเซิร์ฟเวอร์",
      );
    }
  }

  function handleExportTopology() {
    if (!snapshot) return;
    downloadTopologyJson(snapshot);
    toast.success("ส่งออกไฟล์ Topology JSON เรียบร้อยแล้ว");
  }

  function handleImportTopology(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        if (!Array.isArray(parsed.devices) || !Array.isArray(parsed.links)) {
          toast.error(
            'รูปแบบไฟล์ JSON ไม่ถูกต้อง: จำเป็นต้องมีโครงสร้าง "devices" และ "links"',
          );
          return;
        }
        if (
          confirm(
            `คุณต้องการนำเข้าไฟล์ผังเครือข่ายที่มี ${parsed.devices.length} อุปกรณ์ และ ${parsed.links.length} การเชื่อมต่อ ใช่หรือไม่?`,
          )
        ) {
          snapshot = {
            devices: parsed.devices,
            links: parsed.links,
            events: snapshot?.events || [],
            timestamp: new Date().toISOString(),
            source: "api",
          };
          hasUnsavedChanges = true;
          toast.success(
            'นำเข้าผังเครือข่ายสำเร็จ! กรุณากด "Save Topology" เพื่อบันทึกลงเซิร์ฟเวอร์',
          );
        }
      } catch {
        toast.error("ไม่สามารถอ่านไฟล์ JSON ได้ กรุณาตรวจสอบความถูกต้องของไฟล์");
      }
    };
    reader.readAsText(file);
  }

  function handleUpdateDevice(updated: NetworkDevice) {
    if (!snapshot) return;
    snapshot = applyDeviceUpdate(snapshot, updated);
    hasUnsavedChanges = true;
  }

  function handleDeleteDevice(id: string) {
    if (!snapshot) return;
    snapshot = applyDeviceDelete(snapshot, id);
    if (selected === id) selected = snapshot.devices[0]?.id || "";
    hasUnsavedChanges = true;
    toast.info("ลบอุปกรณ์ออกจากแผนผังแล้ว (อย่าลืมกด Save Topology)");
  }

  function handleAddCustomDevice(
    newDev: Omit<NetworkDevice, "status" | "latency" | "utilization"> & {
      connectedTo?: string;
    },
  ) {
    if (!snapshot) return;
    const res = applyDeviceAdd(snapshot, newDev);
    snapshot = res.snapshot;
    selectDevice(res.added.id);
    hasUnsavedChanges = true;
    toast.success(`เพิ่มอุปกรณ์ "${res.added.name}" แล้ว`);
  }

  function handleMoveDevice(
    id: string,
    x: number,
    y: number,
    width?: number,
    height?: number,
  ) {
    if (!snapshot) return;
    const dev = snapshot.devices.find((d) => d.id === id);
    if (dev) {
      dev.x = x;
      dev.y = y;
      if (width !== undefined) dev.width = width;
      if (height !== undefined) dev.height = height;
      hasUnsavedChanges = true;
    }
  }

  function handleConnectLink(sourceId: string, targetId: string) {
    if (!snapshot) return;
    const next = applyLinkConnect(snapshot, sourceId, targetId);
    if (!next) return;
    snapshot = next;
    hasUnsavedChanges = true;
  }

  function handleDeleteLink(linkId: string) {
    if (!snapshot) return;
    snapshot = {
      ...snapshot,
      links: snapshot.links.filter((l) => l.id !== linkId),
    };
    hasUnsavedChanges = true;
  }

  function initPoller(mode: "mock" | "api") {
    poller?.dispose();
    const provider =
      mode === "api"
        ? createApiProvider(() => `/api/monitoring?range=${timeRange}`)
        : createMockProvider(() => timeRange);
    poller = createPoller(provider, {
      snapshot: (data) => {
        if (isSaving || editMode || hasUnsavedChanges) return;
        snapshot = data;
        error = "";
      },
      error: (message) => {
        if (!isSaving && !editMode && !hasUnsavedChanges) error = message;
      },
      busy: (value) => (busy = value),
    });
    if (!editMode) void poller.refresh();
  }

  function handleRangeChange(nextRange: StatsTimeRange) {
    timeRange = nextRange;
    void poller?.refresh();
  }

  function handleProviderChange(newMode: "mock" | "api") {
    providerMode = newMode;
    initPoller(newMode);
  }

  async function toggleAdmin() {
    if (editMode) {
      if (hasUnsavedChanges) {
        if (
          confirm(
            "คุณมีรายการแก้ไขแผนผังที่ยังไม่ได้บันทึก ต้องการบันทึกข้อมูลก่อนออกจาก Admin Mode ใช่หรือไม่?",
          )
        ) {
          await handleSaveLayout();
        }
      }
      editMode = false;
      hasUnsavedChanges = false;
      if (snapshot) saveTopologyToLocalStorage(snapshot);
      poller?.setPaused(!autoRefresh);
      void poller?.refresh();
    } else {
      pinModalOpen = true;
    }
  }

  onMount(() => {
    selected = page.url.searchParams.get("device") || "opnsense";
    initPoller(providerMode);

    const lifecycle = new AbortController();
    registerTopologyModelContext(
      () => snapshot?.devices,
      selectDevice,
      lifecycle.signal,
    );

    return () => {
      poller?.dispose();
      lifecycle.abort();
    };
  });
</script>

<svelte:head>
  <title>Live Topology — CSNIS</title>
  <meta
    name="description"
    content="แผนผังเครือข่าย CSNIS พร้อมข้อมูล OPNsense, D-Link Smart Switch, Linux Bridge และสถานะอุปกรณ์ Real-time"
  />
</svelte:head>

<div class="container">
  <PageHeader
    label="Network visibility"
    title="Live Topology"
    description="มองเห็นทุกการเชื่อมต่อ ติดตามสถานะ OPNsense, D-Link Switch, Linux Bridge และตรวจสอบอุปกรณ์ในเครือข่าย"
  />

  <RefreshToolbar
    {autoRefresh}
    {busy}
    {editMode}
    {hasUnsavedChanges}
    onToggle={(checked) => {
      autoRefresh = checked;
      poller?.setPaused(!checked);
    }}
    onRefresh={() => void poller?.refresh()}
    onToggleAdmin={toggleAdmin}
    onOpenAddDevice={() => (addModalOpen = true)}
    onSaveLayout={handleSaveLayout}
    onResetLayout={handleResetLayout}
    onExportTopology={handleExportTopology}
    onImportTopology={handleImportTopology}
  />

  {#if error}
    <TopologyErrorBanner
      {error}
      hasSnapshot={Boolean(snapshot)}
      {providerMode}
      onrefresh={() => void poller?.refresh()}
      onswitchmock={() => handleProviderChange("mock")}
    />
  {/if}

  {#if snapshot}
    <NetworkSummary
      {snapshot}
      {timeRange}
      {activeFilter}
      {busy}
      {autoRefresh}
      onRangeChange={handleRangeChange}
      onFilterChange={(filter) => (activeFilter = filter)}
      onSelectDevice={selectDevice}
      onRefresh={() => void poller?.refresh()}
    />

    <div class="topology-layout" class:full-width={fullWidth}>
      <TopologyMapPanel
        {snapshot}
        {selected}
        {editMode}
        bind:fullWidth
        onselect={selectDevice}
        onmove={handleMoveDevice}
        onconnectlink={handleConnectLink}
        ondeletelink={handleDeleteLink}
      />

      <aside class="space-y-5">
        <DeviceDetails
          device={selectedDevice}
          deviceStat={selectedDeviceStat}
          deviceIncidents={selectedDeviceIncidents}
          {editMode}
          onupdate={handleUpdateDevice}
          ondelete={handleDeleteDevice}
        />
        <RecentEvents
          events={snapshot.events}
          offlineHistory={currentStats?.offlineHistory ?? []}
        />
      </aside>
    </div>

    <ConnectionsTable
      {snapshot}
      {activeFilter}
      {timeRange}
      onSelectDevice={selectDevice}
    />
  {:else if error}
    <div class="panel p-16 text-center muted" role="status">
      <p class="font-semibold text-destructive">
        โหลดข้อมูลไม่ได้ — Network data is unavailable.
      </p>
      <p class="mt-2 text-xs text-muted-foreground">
        กรุณาตรวจสอบสิทธิ์การเข้าถึงหรือกดปุ่ม Refresh เพื่อลองใหม่อีกครั้ง
      </p>
    </div>
  {:else}
    <TopologySkeleton />
  {/if}
</div>

<AdminPinModal
  bind:open={pinModalOpen}
  onsuccess={() => {
    editMode = true;
    poller?.setPaused(true);
    toast.success("ปลดล็อก Admin Edit Mode แล้ว");
  }}
/>
<AddDeviceModal bind:open={addModalOpen} onadd={handleAddCustomDevice} />

<style>
  .topology-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 330px;
    gap: 22px;
    transition: all 0.2s ease-in-out;
  }
  .topology-layout.full-width {
    grid-template-columns: minmax(0, 1fr);
  }
  .topology-layout.full-width aside {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }
  .topology-layout.full-width aside > :global(*) {
    margin-top: 0 !important;
  }
  @media (max-width: 1000px) {
    .topology-layout {
      grid-template-columns: minmax(0, 1fr);
    }
    aside {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    aside > :global(*) {
      margin-top: 0 !important;
    }
  }
  @media (max-width: 650px) {
    aside,
    .topology-layout.full-width aside {
      grid-template-columns: 1fr;
    }
  }
</style>
