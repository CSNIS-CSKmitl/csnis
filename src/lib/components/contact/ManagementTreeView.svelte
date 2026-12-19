<script lang="ts">
  import {
    ChevronDown,
    ChevronRight,
    Edit3,
    MapPin,
    Plus,
    RotateCcw,
    Sparkles,
    ZoomIn,
    ZoomOut,
  } from "lucide-svelte";
  import type { OrgNode } from "#lib/data/orgChart";
  import { AvatarImage } from "#lib/components/ui";
  import ManagementDivisionBranch from "./ManagementDivisionBranch.svelte";
  import { orgCategoryConfig } from "./orgTreeHelpers";

  let {
    chart,
    collapsedNodes,
    zoomScale = $bindable(1),
    isEditMode = false,
    ontogglecollapse,
    onselect,
    onedit,
    onadd,
    ondelete,
  }: {
    chart: OrgNode;
    collapsedNodes: Record<string, boolean>;
    zoomScale: number;
    isEditMode: boolean;
    ontogglecollapse: (id: string, e: MouseEvent) => void;
    onselect: (node: OrgNode) => void;
    onedit: (node: OrgNode) => void;
    onadd: (parentId: string) => void;
    ondelete: (id: string) => void;
  } = $props();

  const rootCfg = $derived(orgCategoryConfig[chart.category]);
  const RootIcon = $derived(rootCfg.icon);
  const isRootCollapsed = $derived(Boolean(collapsedNodes[chart.id]));

  function handleZoomIn() {
    zoomScale = Math.min(zoomScale + 0.15, 1.6);
  }

  function handleZoomOut() {
    zoomScale = Math.max(zoomScale - 0.15, 0.65);
  }

  function handleZoomReset() {
    zoomScale = 1;
  }
</script>

<div
  class="tree-canvas-wrapper relative overflow-hidden rounded-2xl border border-border bg-muted/60 p-4 shadow-inner sm:p-8"
>
  <!-- Zoom & Controls Float Bar -->
  <div
    class="absolute top-4 right-4 z-20 flex items-center gap-1 rounded-xl border border-border bg-card/90 p-1 shadow-xs backdrop-blur-md"
  >
    <button
      type="button"
      class="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
      onclick={handleZoomIn}
      title="ขยาย (Zoom In)"
      aria-label="Zoom In"
    >
      <ZoomIn size={16} />
    </button>

    <span
      class="px-1 text-[11px] font-mono font-medium text-muted-foreground select-none"
    >
      {Math.round(zoomScale * 100)}%
    </span>

    <button
      type="button"
      class="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
      onclick={handleZoomOut}
      title="ย่อ (Zoom Out)"
      aria-label="Zoom Out"
    >
      <ZoomOut size={16} />
    </button>

    <button
      type="button"
      class="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
      onclick={handleZoomReset}
      title="รีเซ็ตขนาด (Reset)"
      aria-label="Reset Zoom"
    >
      <RotateCcw size={15} />
    </button>
  </div>

  <!-- Hint Badge -->
  <div
    class="absolute bottom-4 left-4 z-20 hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex"
  >
    <Sparkles size={13} class="text-muted-foreground" />
    <span>คลิกที่การ์ดเพื่อดูหน้าที่ความรับผิดชอบ และช่องทางติดต่อ</span>
  </div>

  <!-- Scrollable Tree Container -->
  <div class="overflow-x-auto pb-6 pt-4">
    <div
      class="tree-container min-w-[860px] flex flex-col items-center transition-transform duration-200 origin-top"
      style="transform: scale({zoomScale});"
    >
      <!-- ROOT NODE: Executive Board -->
      <div class="relative flex flex-col items-center">
        <div class="relative group">
          <button
            type="button"
            class="tree-node-card relative flex w-[360px] flex-col rounded-2xl border {rootCfg.border} {rootCfg.bg} p-5 text-left shadow-md transition-colors duration-300 hover:scale-102 hover:shadow-xl cursor-pointer"
            onclick={() => onselect(chart)}
          >
            <div class="flex items-center justify-between gap-2">
              <span
                class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold {rootCfg.badgeBg}"
              >
                <RootIcon size={12} />
                {chart.department}
              </span>

              <span
                class="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground border border-border"
              >
                {chart.badge}
              </span>
            </div>

            <div class="mt-3.5 flex items-start gap-3">
              {#if chart.avatar}
                <AvatarImage
                  src={chart.avatar}
                  alt={chart.name}
                  class="size-11 shrink-0 rounded-xl border-2 border-card shadow-sm ring-1 ring-border"
                />
              {:else}
                <div
                  class="grid size-10 shrink-0 place-items-center rounded-xl {rootCfg.accentBg} shadow-xs"
                >
                  <RootIcon size={20} />
                </div>
              {/if}
              <div>
                <h3
                  class="text-base font-bold text-card-foreground group-hover:text-muted-foreground transition-colors"
                >
                  {chart.name}
                </h3>
                <p class="text-xs font-medium text-muted-foreground">
                  {chart.role}
                </p>
              </div>
            </div>

            <div
              class="mt-3.5 flex items-center justify-between border-t border-border pt-2.5 text-xs text-muted-foreground"
            >
              <span class="flex items-center gap-1 text-[11.5px]">
                <MapPin size={12} class="text-muted-foreground" />
                {chart.room}
              </span>
              <span
                class="text-muted-foreground font-medium group-hover:text-foreground group-hover:underline"
              >
                ดูรายละเอียด →
              </span>
            </div>
          </button>

          {#if isEditMode}
            <div class="absolute -top-3 -right-3 z-30 flex items-center gap-1">
              <button
                type="button"
                class="grid size-7 place-items-center rounded-full bg-foreground text-background shadow-md hover:bg-foreground/90 transition-colors cursor-pointer"
                onclick={(e) => {
                  e.stopPropagation();
                  onedit(chart);
                }}
                title="แก้ไขข้อมูลตำแหน่งนี้"
              >
                <Edit3 size={13} />
              </button>
              <button
                type="button"
                class="grid size-7 place-items-center rounded-full bg-foreground/80 text-background shadow-md hover:bg-foreground transition-colors cursor-pointer"
                onclick={(e) => {
                  e.stopPropagation();
                  onadd(chart.id);
                }}
                title="เพิ่มตำแหน่งลูกใต้ฝ่ายนี้"
              >
                <Plus size={14} />
              </button>
            </div>
          {/if}
        </div>

        {#if chart.children && chart.children.length > 0}
          <button
            type="button"
            class="mt-2 z-10 grid size-6 place-items-center rounded-full border border-border bg-card text-muted-foreground shadow-xs hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            onclick={(e) => ontogglecollapse(chart.id, e)}
            title={isRootCollapsed ? "แสดงฝ่ายย่อย" : "ซ่อนฝ่ายย่อย"}
            aria-label="Toggle Root Children"
          >
            {#if isRootCollapsed}
              <ChevronRight size={14} />
            {:else}
              <ChevronDown size={14} />
            {/if}
          </button>
        {/if}

        {#if !isRootCollapsed && chart.children}
          <div class="h-8 w-0.5 bg-border"></div>

          <div class="relative flex justify-center gap-6 pt-4">
            <div
              class="absolute top-0 left-[16%] right-[16%] h-0.5 bg-border"
            ></div>

            {#each chart.children as division (division.id)}
              <ManagementDivisionBranch
                {division}
                {collapsedNodes}
                {isEditMode}
                {ontogglecollapse}
                {onselect}
                {onedit}
                {onadd}
                {ondelete}
              />
            {/each}
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>
