<script lang="ts">
  import { Maximize2, Minimize2, Network, Unlock } from "lucide-svelte";
  import type { NetworkSnapshot } from "#lib/monitoring/types";
  import TopologyMap from "./TopologyMap.svelte";

  let {
    snapshot,
    selected,
    editMode = false,
    fullWidth = $bindable(false),
    onselect,
    onmove,
    onconnectlink,
    ondeletelink,
  }: {
    snapshot: NetworkSnapshot;
    selected: string;
    editMode: boolean;
    fullWidth: boolean;
    onselect: (id: string) => void;
    onmove: (
      id: string,
      x: number,
      y: number,
      width?: number,
      height?: number,
    ) => void;
    onconnectlink: (sourceId: string, targetId: string) => void;
    ondeletelink: (linkId: string) => void;
  } = $props();
</script>

<section class="panel overflow-hidden">
  <div class="map-heading">
    <div>
      <h2 class="text-base flex items-center gap-2">
        <Network size={18} class="text-primary" />
        Network map
      </h2>
      <p class="mt-1 text-xs muted">
        {#if editMode}
          <span class="text-amber-700 dark:text-amber-400 font-medium">
            Unlocked: Click and drag nodes to reposition layout.
          </span>
        {:else}
          Read-only mode: Select a device to inspect details.
        {/if}
      </p>
    </div>

    <div class="flex items-center gap-2">
      <button
        onclick={() => (fullWidth = !fullWidth)}
        class="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded border border-border bg-card hover:bg-muted text-foreground font-medium transition-colors cursor-pointer shadow-xs"
        title={fullWidth
          ? "ย่อพื้นที่กลับเป็นขนาดมาตรฐาน"
          : "ขยายพื้นที่แผนผังเต็มความกว้างซ้าย-ขวา (Full Width)"}
      >
        {#if fullWidth}
          <Minimize2 size={13} class="text-primary" />
          <span>ย่อกลับ (Normal)</span>
        {:else}
          <Maximize2 size={13} class="text-primary" />
          <span>ขยายซ้าย-ขวา (Full Width)</span>
        {/if}
      </button>

      {#if editMode}
        <span
          class="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-full font-medium"
        >
          <Unlock size={12} class="text-amber-700" />
          Admin Edit Mode
        </span>
      {/if}
    </div>
  </div>

  {#if snapshot.devices.length}
    <TopologyMap
      {snapshot}
      {selected}
      {editMode}
      {onselect}
      {onmove}
      {onconnectlink}
      {ondeletelink}
    />
  {:else}
    <p class="p-12 text-center muted">
      No devices are available from the monitoring source.
    </p>
  {/if}
</section>

<style>
  .map-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 20px 24px;
    border-bottom: 1px solid var(--border);
    flex-wrap: wrap;
  }
  @media (max-width: 650px) {
    .map-heading {
      padding-inline: 18px;
    }
  }
</style>
