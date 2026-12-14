<script lang="ts">
  import { Lock, MoveHorizontal, Unlock } from "lucide-svelte";

  let {
    mapWidth,
    mapHeight,
    isSizeLocked,
    ontogglelock,
    onselectwidth,
  }: {
    mapWidth: number;
    mapHeight: number;
    isSizeLocked: boolean;
    ontogglelock: () => void;
    onselectwidth: (w: number) => void;
  } = $props();

  const widthPresets = [
    { width: 600, label: "ปกติ (600px)" },
    { width: 900, label: "กว้าง (900px)" },
    { width: 1200, label: "กว้างมาก (1200px)" },
  ] as const;
</script>

<div class="map-controls-bar">
  <div class="flex items-center gap-2">
    <button
      onclick={ontogglelock}
      class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer {isSizeLocked
        ? 'bg-card text-foreground border border-border hover:bg-muted'
        : 'bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800'}"
      title={isSizeLocked
        ? "ขนาด Map ถูกล็อกไว้ (คลิกเพื่อปลดล็อกขยายขนาด)"
        : "ขนาด Map ปลดล็อกอยู่ (คลิกเพื่อล็อกขนาด)"}
    >
      {#if isSizeLocked}
        <Lock size={13} class="text-muted-foreground" />
        <span>Map Size Locked ({mapWidth}×{mapHeight}px)</span>
      {:else}
        <Unlock size={13} class="text-amber-700 dark:text-amber-400" />
        <span>Map Resizable ({mapWidth}×{mapHeight}px)</span>
      {/if}
    </button>
  </div>

  <div class="flex items-center gap-1 text-xs">
    <span class="text-muted-foreground font-medium flex items-center gap-1 mr-1">
      <MoveHorizontal size={13} />
      ความกว้าง:
    </span>
    {#each widthPresets as preset (preset.width)}
      <button
        onclick={() => onselectwidth(preset.width)}
        disabled={isSizeLocked}
        class="px-2 py-0.5 rounded text-[11px] font-medium border transition-colors disabled:opacity-50 {mapWidth ===
        preset.width
          ? 'bg-primary text-primary-foreground border-primary'
          : 'bg-card text-foreground border-border hover:bg-muted'}"
      >
        {preset.label}
      </button>
    {/each}
  </div>
</div>

<style>
  .map-controls-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 16px;
    background: var(--muted);
    border-bottom: 1px solid var(--border);
    flex-wrap: wrap;
  }
</style>
