<script lang="ts">
  import type { NetworkDevice, NetworkLink } from "$lib/monitoring/types";

  let {
    devices,
    links,
    mapWidth,
    mapHeight,
    editMode = false,
    connectingFromId = null,
    mousePos = { x: 0, y: 0 },
    onremovelink,
  }: {
    devices: NetworkDevice[];
    links: NetworkLink[];
    mapWidth: number;
    mapHeight: number;
    editMode: boolean;
    connectingFromId: string | null;
    mousePos: { x: number; y: number };
    onremovelink: (linkId: string) => void;
  } = $props();
</script>

<svg
  viewBox={`0 0 ${mapWidth} ${mapHeight}`}
  preserveAspectRatio="none"
  aria-hidden="true"
  class="topology-svg"
>
  <defs>
    <pattern
      id="topology-grid"
      width="24"
      height="24"
      patternUnits="userSpaceOnUse"
    >
      <circle cx="1" cy="1" r="1" fill="var(--border)" />
    </pattern>
    <filter id="particle-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
      <feMerge>
        <feMergeNode in="coloredBlur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
  <rect width={mapWidth} height={mapHeight} fill="url(#topology-grid)" />

  {#each links as link, index (link.id)}
    {@const from = devices.find((d) => d.id === link.source)}
    {@const to = devices.find((d) => d.id === link.target)}
    {#if from && to}
      {@const isOffline =
        link.status === "offline" ||
        from.status === "offline" ||
        to.status === "offline"}
      {@const pathD =
        from.y === to.y
          ? `M${from.x} ${from.y} H${to.x}`
          : `M${from.x} ${from.y} V${(from.y + to.y) / 2} H${to.x} V${to.y}`}
      {@const strokeColor = isOffline
        ? "var(--destructive)"
        : "color-mix(in oklch, var(--accent-ink) 45%, var(--border))"}
      {@const particleColor = isOffline ? "var(--destructive)" : "var(--primary)"}
      {@const duration = `${(1.8 + (index % 3) * 0.6).toFixed(1)}s`}

      <!-- Base Connection Path -->
      <path
        id={`path-${link.id}`}
        d={pathD}
        fill="none"
        stroke={strokeColor}
        stroke-width={isOffline ? "3.5" : editMode ? "4" : "2"}
        stroke-dasharray={isOffline ? "6 4" : undefined}
        class="transition-colors duration-150 {editMode
          ? 'cursor-pointer hover:stroke-red-500'
          : ''}"
        onclick={() => editMode && onremovelink(link.id)}
      />

      {#if !isOffline}
        <circle r="4.5" fill={particleColor} filter="url(#particle-glow)">
          <animateMotion dur={duration} repeatCount="indefinite">
            <mpath href={`#path-${link.id}`} />
          </animateMotion>
        </circle>
      {/if}
    {/if}
  {/each}

  {#if connectingFromId}
    {@const sourceDev = devices.find((d) => d.id === connectingFromId)}
    {#if sourceDev}
      <path
        d={`M ${sourceDev.x} ${sourceDev.y} L ${mousePos.x} ${mousePos.y}`}
        fill="none"
        stroke="var(--primary)"
        stroke-width="3"
        stroke-dasharray="6 4"
      />
      <circle cx={mousePos.x} cy={mousePos.y} r="6" fill="var(--primary)" />
    {/if}
  {/if}
</svg>

<style>
  .topology-svg {
    width: 100%;
    height: 100%;
    position: absolute;
    inset: 0;
  }
</style>
