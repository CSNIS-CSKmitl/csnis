<script lang="ts">
  import type { NetworkSnapshot } from "#lib/monitoring/types";
  import { Lock, Unlock } from "lucide-svelte";
  import TopologyNode from "./TopologyNode.svelte";
  import TopologyMapControls from "./TopologyMapControls.svelte";
  import TopologyLinkLayer from "./TopologyLinkLayer.svelte";

  let {
    snapshot,
    selected,
    editMode = false,
    onselect,
    onmove,
    onconnectlink,
    ondeletelink,
  }: {
    snapshot: NetworkSnapshot;
    selected: string;
    editMode?: boolean;
    onselect: (id: string) => void;
    onmove?: (
      id: string,
      x: number,
      y: number,
      width?: number,
      height?: number,
    ) => void;
    onconnectlink?: (sourceId: string, targetId: string) => void;
    ondeletelink?: (linkId: string) => void;
  } = $props();

  const MAP_CONFIG_KEY = "csnis_map_config_v2";

  let mapEl: HTMLDivElement | undefined = $state();
  let draggingId = $state<string | null>(null);
  let connectingFromId = $state<string | null>(null);
  let mousePos = $state<{ x: number; y: number }>({ x: 0, y: 0 });
  let resizingId = $state<string | null>(null);
  let resizeStartPos = $state({
    mouseX: 0,
    mouseY: 0,
    startW: 158,
    startH: 100,
  });

  let mapWidth = $state(600);
  let mapHeight = $state(480);
  let isSizeLocked = $state(true);

  let resizingMapHeight = $state(false);
  let startMapH = 480;
  let startMapMouseY = 0;

  $effect(() => {
    if (typeof localStorage !== "undefined") {
      try {
        const saved = localStorage.getItem(MAP_CONFIG_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.mapWidth) mapWidth = parsed.mapWidth;
          if (parsed.mapHeight) mapHeight = parsed.mapHeight;
          if (typeof parsed.isSizeLocked === "boolean")
            isSizeLocked = parsed.isSizeLocked;
        }
      } catch {
        /* Fallback */
      }
    }
  });

  function saveMapConfig() {
    if (typeof localStorage === "undefined") return;
    try {
      localStorage.setItem(
        MAP_CONFIG_KEY,
        JSON.stringify({ mapWidth, mapHeight, isSizeLocked }),
      );
    } catch {
      /* Fallback */
    }
  }

  function toggleLockSize() {
    isSizeLocked = !isSizeLocked;
    saveMapConfig();
  }

  function setWidthPreset(w: number) {
    if (isSizeLocked) return;
    mapWidth = w;
    saveMapConfig();
  }

  function toMapCoords(e: MouseEvent, paddingX = 0, paddingY = 0) {
    if (!mapEl) return null;
    const rect = mapEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: Math.max(
        paddingX,
        Math.min(
          mapWidth - paddingX,
          Math.round(((e.clientX - rect.left) / rect.width) * mapWidth),
        ),
      ),
      y: Math.max(
        paddingY,
        Math.min(
          mapHeight - paddingY,
          Math.round(((e.clientY - rect.top) / rect.height) * mapHeight),
        ),
      ),
    };
  }

  function handleDragStart(_e: MouseEvent, id: string) {
    if (!editMode) return;
    draggingId = id;
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  }

  function handleStartConnect(e: MouseEvent, id: string) {
    if (!editMode) return;
    connectingFromId = id;
    const pos = toMapCoords(e, 10, 10);
    if (pos) mousePos = pos;
    window.addEventListener("mousemove", handleConnectMouseMove);
    window.addEventListener("mouseup", handleConnectMouseUp);
  }

  function handleResizeStart(e: MouseEvent, id: string) {
    if (!editMode) return;
    const dev = snapshot.devices.find((d) => d.id === id);
    if (!dev) return;
    resizingId = id;
    resizeStartPos = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      startW: dev.width || 158,
      startH: dev.height || 100,
    };
    window.addEventListener("mousemove", handleResizeMouseMove);
    window.addEventListener("mouseup", handleResizeMouseUp);
  }

  function handleResizeMouseMove(e: MouseEvent) {
    if (!resizingId) return;
    const dx = e.clientX - resizeStartPos.mouseX;
    const dy = e.clientY - resizeStartPos.mouseY;
    const dev = snapshot.devices.find((d) => d.id === resizingId);
    if (dev) {
      const newWidth = Math.max(
        120,
        Math.min(320, Math.round(resizeStartPos.startW + dx)),
      );
      const newHeight = Math.max(
        40,
        Math.min(260, Math.round(resizeStartPos.startH + dy)),
      );
      dev.width = newWidth;
      dev.height = newHeight;
      onmove?.(resizingId, dev.x, dev.y, newWidth, newHeight);
    }
  }

  function handleResizeMouseUp() {
    resizingId = null;
    window.removeEventListener("mousemove", handleResizeMouseMove);
    window.removeEventListener("mouseup", handleResizeMouseUp);
  }

  function handleMapHeightResizeStart(e: MouseEvent) {
    if (isSizeLocked) return;
    resizingMapHeight = true;
    startMapH = mapHeight;
    startMapMouseY = e.clientY;
    window.addEventListener("mousemove", handleMapHeightMouseMove);
    window.addEventListener("mouseup", handleMapHeightMouseUp);
  }

  function handleMapHeightMouseMove(e: MouseEvent) {
    if (!resizingMapHeight) return;
    mapHeight = Math.max(320, Math.min(850, startMapH + (e.clientY - startMapMouseY)));
  }

  function handleMapHeightMouseUp() {
    resizingMapHeight = false;
    window.removeEventListener("mousemove", handleMapHeightMouseMove);
    window.removeEventListener("mouseup", handleMapHeightMouseUp);
    saveMapConfig();
  }

  function handleConnectMouseMove(e: MouseEvent) {
    const pos = toMapCoords(e, 10, 10);
    if (pos) mousePos = pos;
  }

  function handleConnectMouseUp(e: MouseEvent) {
    if (!connectingFromId || !mapEl) return;
    const rect = mapEl.getBoundingClientRect();
    const dropX = Math.round(((e.clientX - rect.left) / rect.width) * mapWidth);
    const dropY = Math.round(((e.clientY - rect.top) / rect.height) * mapHeight);

    const targetDev = snapshot.devices.find(
      (d) =>
        d.id !== connectingFromId &&
        Math.abs(d.x - dropX) <= 80 &&
        Math.abs(d.y - dropY) <= 55,
    );

    if (targetDev && onconnectlink) {
      onconnectlink(connectingFromId, targetDev.id);
    }

    connectingFromId = null;
    window.removeEventListener("mousemove", handleConnectMouseMove);
    window.removeEventListener("mouseup", handleConnectMouseUp);
  }

  function handleMouseMove(e: MouseEvent) {
    if (!draggingId) return;
    const pos = toMapCoords(e, 40, 40);
    if (!pos) return;
    const dev = snapshot.devices.find((d) => d.id === draggingId);
    if (dev) {
      dev.x = pos.x;
      dev.y = pos.y;
      onmove?.(draggingId, pos.x, pos.y, dev.width, dev.height);
    }
  }

  function handleMouseUp() {
    draggingId = null;
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
  }

  function handleRemoveLink(linkId: string) {
    if (editMode && confirm("ต้องการลบเส้นเชื่อมต่อสาย Link นี้หรือไม่?")) {
      ondeletelink?.(linkId);
    }
  }
</script>

<TopologyMapControls
  {mapWidth}
  {mapHeight}
  {isSizeLocked}
  ontogglelock={toggleLockSize}
  onselectwidth={setWidthPreset}
/>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard access is required to scroll the wide topology region.) -->
<div
  class="map-scroll"
  role="region"
  aria-label="Network topology diagram. Scroll horizontally on small screens."
  tabindex="0"
>
  <div class="map" bind:this={mapEl} style:height={`${mapHeight}px`}>
    <TopologyLinkLayer
      devices={snapshot.devices}
      links={snapshot.links}
      {mapWidth}
      {mapHeight}
      {editMode}
      {connectingFromId}
      {mousePos}
      onremovelink={handleRemoveLink}
    />

    {#each snapshot.devices as device (device.id)}
      <TopologyNode
        {device}
        selected={selected === device.id}
        {editMode}
        {mapWidth}
        {mapHeight}
        {onselect}
        ondragstart={handleDragStart}
        onstartconnect={handleStartConnect}
        onresizestart={handleResizeStart}
      />
    {/each}
  </div>

  <!-- Map Height Resize Bar -->
  <div
    class="map-resize-bar"
    class:locked={isSizeLocked}
    onmousedown={handleMapHeightResizeStart}
    onclick={() => isSizeLocked && toggleLockSize()}
    title={isSizeLocked
      ? "ขนาด Map ถูกล็อกไว้ (คลิกเพื่อปลดล็อก)"
      : "ลากขึ้น/ลง เพื่อปรับความสูงของแผนผังเครือข่าย"}
    role="slider"
    aria-valuenow={mapHeight}
    aria-valuemin={320}
    aria-valuemax={850}
    aria-label="Resize map view height"
    tabindex="0"
  >
    <div class="resize-pill"></div>
    <span class="resize-hint flex items-center gap-1">
      {#if isSizeLocked}
        <Lock size={10} class="text-muted-foreground" />
        <span>Locked {mapWidth}×{mapHeight}px</span>
      {:else}
        <Unlock size={10} class="text-amber-600 dark:text-amber-400" />
        <span>Drag {mapHeight}px</span>
      {/if}
    </span>
  </div>
</div>

<style>
  .map-scroll {
    overflow-x: auto;
    position: relative;
  }
  .map {
    height: 480px;
    min-width: 610px;
    position: relative;
    background: var(--card);
    transition: height 0.05s ease-out;
  }
  .map-resize-bar {
    height: 22px;
    background: var(--muted);
    border-top: 1px dashed var(--border);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: ns-resize;
    position: relative;
    user-select: none;
    transition: background-color 0.15s;
  }
  .map-resize-bar.locked {
    cursor: pointer;
    background: var(--secondary);
    border-top-style: solid;
  }
  .map-resize-bar:hover {
    background: var(--border);
  }
  .resize-pill {
    width: 48px;
    height: 4px;
    background: var(--muted-foreground);
    border-radius: 2px;
  }
  .resize-hint {
    position: absolute;
    right: 12px;
    font-size: 10px;
    color: var(--muted-foreground);
    font-family: monospace;
  }
</style>
