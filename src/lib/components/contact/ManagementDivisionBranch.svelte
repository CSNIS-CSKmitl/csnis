<script lang="ts">
  import {
    ChevronDown,
    ChevronRight,
    Edit3,
    Plus,
    Trash2,
  } from "lucide-svelte";
  import type { OrgNode } from "$lib/data/orgChart";
  import { AvatarImage } from "$lib/components/ui";
  import { orgCategoryConfig } from "./orgTreeHelpers";

  let {
    division,
    collapsedNodes,
    isEditMode = false,
    ontogglecollapse,
    onselect,
    onedit,
    onadd,
    ondelete,
  }: {
    division: OrgNode;
    collapsedNodes: Record<string, boolean>;
    isEditMode: boolean;
    ontogglecollapse: (id: string, e: MouseEvent) => void;
    onselect: (node: OrgNode) => void;
    onedit: (node: OrgNode) => void;
    onadd: (parentId: string) => void;
    ondelete: (id: string) => void;
  } = $props();

  const divCfg = $derived(orgCategoryConfig[division.category]);
  const DivIcon = $derived(divCfg.icon);
  const isDivCollapsed = $derived(Boolean(collapsedNodes[division.id]));
</script>

<div class="relative flex flex-col items-center">
  <!-- Vertical tick down to Division Card -->
  <div class="absolute -top-4 h-4 w-0.5 bg-border"></div>

  <!-- Division Card Wrapper -->
  <div class="relative group">
    <button
      type="button"
      class="tree-node-card relative flex w-[265px] flex-col rounded-2xl border {divCfg.border} {divCfg.bg} p-4 text-left shadow-xs transition-colors duration-300 hover:scale-102 hover:shadow-lg cursor-pointer"
      onclick={() => onselect(division)}
    >
      <div class="flex items-center justify-between gap-1">
        <span
          class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold {divCfg.badgeBg}"
        >
          <DivIcon size={11} />
          {division.badge}
        </span>

        <span class="text-[10.5px] font-medium text-muted-foreground">
          {division.children?.length || 0} ทีมย่อย
        </span>
      </div>

      <div class="mt-2.5 flex items-start gap-2.5">
        {#if division.avatar}
          <AvatarImage
            src={division.avatar}
            alt={division.name}
            class="size-9 shrink-0 rounded-lg border border-card shadow-xs ring-1 ring-border"
          />
        {:else}
          <div
            class="grid size-8 shrink-0 place-items-center rounded-lg {divCfg.accentBg} shadow-2xs"
          >
            <DivIcon size={16} />
          </div>
        {/if}
        <div>
          <h4
            class="text-sm font-bold text-card-foreground group-hover:text-muted-foreground transition-colors leading-snug"
          >
            {division.name}
          </h4>
          <p class="text-[11px] font-medium text-muted-foreground mt-0.5">
            {division.role}
          </p>
        </div>
      </div>

      {#if division.skills}
        <div
          class="mt-2.5 flex flex-wrap gap-1 border-t border-border pt-2"
        >
          {#each division.skills.slice(0, 2) as skill}
            <span
              class="rounded-md bg-muted border border-border px-1.5 py-0.5 text-[9.5px] text-muted-foreground font-mono"
            >
              {skill}
            </span>
          {/each}
        </div>
      {/if}
    </button>

    {#if isEditMode}
      <div class="absolute -top-2 -right-2 z-30 flex items-center gap-1">
        <button
          type="button"
          class="grid size-6 place-items-center rounded-full bg-foreground text-background shadow-xs hover:bg-foreground/90 cursor-pointer"
          onclick={(e) => {
            e.stopPropagation();
            onedit(division);
          }}
          title="แก้ไขฝ่ายนี้"
        >
          <Edit3 size={11} />
        </button>
        <button
          type="button"
          class="grid size-6 place-items-center rounded-full bg-foreground/80 text-background shadow-xs hover:bg-foreground cursor-pointer"
          onclick={(e) => {
            e.stopPropagation();
            onadd(division.id);
          }}
          title="เพิ่มสมาชิกใต้ฝ่ายนี้"
        >
          <Plus size={12} />
        </button>
        <button
          type="button"
          class="grid size-6 place-items-center rounded-full bg-muted-foreground text-background shadow-xs hover:bg-foreground cursor-pointer"
          onclick={(e) => {
            e.stopPropagation();
            ondelete(division.id);
          }}
          title="ลบฝ่ายนี้"
        >
          <Trash2 size={11} />
        </button>
      </div>
    {/if}
  </div>

  <!-- Collapse Toggle for Sub-team -->
  {#if division.children && division.children.length > 0}
    <button
      type="button"
      class="mt-2 z-10 grid size-5 place-items-center rounded-full border border-border bg-card text-muted-foreground shadow-2xs hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
      onclick={(e) => ontogglecollapse(division.id, e)}
      title={isDivCollapsed ? "แสดงวิศวกรย่อย" : "ซ่อนวิศวกรย่อย"}
      aria-label="Toggle Division Children"
    >
      {#if isDivCollapsed}
        <ChevronRight size={12} />
      {:else}
        <ChevronDown size={12} />
      {/if}
    </button>
  {/if}

  <!-- LEVEL 3: Engineers & Specialists -->
  {#if !isDivCollapsed && division.children}
    <div class="h-6 w-0.5 bg-border"></div>

    <div class="flex flex-col gap-3">
      {#each division.children as specialist (specialist.id)}
        {@const specCfg = orgCategoryConfig[specialist.category]}
        {@const SpecIcon = specCfg.icon}

        <div class="relative group">
          <button
            type="button"
            class="relative flex w-[265px] flex-col rounded-xl border border-border bg-card p-3.5 text-left shadow-2xs transition-colors duration-200 hover:border-foreground/35 hover:shadow-md cursor-pointer"
            onclick={() => onselect(specialist)}
          >
            <div class="flex items-start justify-between gap-1">
              <span
                class="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9.5px] font-medium {specCfg.badgeBg}"
              >
                {specialist.badge}
              </span>
              <span class="text-[10px] text-muted-foreground">
                {specialist.room}
              </span>
            </div>

            <div class="mt-2 flex items-start gap-2">
              {#if specialist.avatar}
                <AvatarImage
                  src={specialist.avatar}
                  alt={specialist.name}
                  class="size-7 shrink-0 rounded-md border border-card shadow-2xs"
                />
              {:else}
                <div
                  class="grid size-6 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground group-hover:bg-muted/80 group-hover:text-foreground transition-colors"
                >
                  <SpecIcon size={13} />
                </div>
              {/if}
              <div>
                <h5
                  class="text-xs font-bold text-card-foreground leading-snug group-hover:text-muted-foreground transition-colors"
                >
                  {specialist.name}
                </h5>
                <p class="text-[10.5px] text-muted-foreground leading-tight mt-0.5">
                  {specialist.role}
                </p>
              </div>
            </div>
          </button>

          {#if isEditMode}
            <div class="absolute -top-2 -right-2 z-30 flex items-center gap-1">
              <button
                type="button"
                class="grid size-5 place-items-center rounded-full bg-foreground text-background shadow-xs hover:bg-foreground/90 cursor-pointer"
                onclick={(e) => {
                  e.stopPropagation();
                  onedit(specialist);
                }}
                title="แก้ไข"
              >
                <Edit3 size={10} />
              </button>
              <button
                type="button"
                class="grid size-5 place-items-center rounded-full bg-muted-foreground text-background shadow-xs hover:bg-foreground cursor-pointer"
                onclick={(e) => {
                  e.stopPropagation();
                  ondelete(specialist.id);
                }}
                title="ลบ"
              >
                <Trash2 size={10} />
              </button>
            </div>
          {/if}
        </div>
      {/each}
    </div>
  {/if}
</div>
