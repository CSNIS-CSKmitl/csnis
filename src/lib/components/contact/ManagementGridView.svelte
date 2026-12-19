<script lang="ts">
  import { Calendar, CheckCircle2, Edit3, MapPin, Trash2 } from "lucide-svelte";
  import type { OrgNode } from "#lib/data/orgChart";
  import { AvatarImage } from "#lib/components/ui";
  import { orgCategoryConfig } from "./orgTreeHelpers";

  let {
    nodes,
    rootId,
    isEditMode = false,
    onselect,
    onedit,
    ondelete,
  }: {
    nodes: OrgNode[];
    rootId: string;
    isEditMode: boolean;
    onselect: (node: OrgNode) => void;
    onedit: (node: OrgNode) => void;
    ondelete: (id: string, isRetired: boolean) => void;
  } = $props();
</script>

<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
  {#each nodes as node (node.id)}
    {@const cfg = orgCategoryConfig[node.category]}
    {@const Icon = cfg.icon}

    <div class="relative group">
      <button
        type="button"
        class="panel relative flex w-full flex-col justify-between rounded-2xl border border-border bg-card p-5 text-left transition-colors duration-300 hover:border-foreground/35 hover:shadow-md cursor-pointer"
        onclick={() => onselect(node)}
      >
        <div>
          <div class="flex items-center justify-between gap-2">
            <span
              class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold {cfg.badgeBg}"
            >
              <Icon size={11} />
              {node.department}
            </span>

            <span class="text-[11px] font-semibold text-muted-foreground">
              {node.badge}
            </span>
          </div>

          <div class="mt-3.5 flex items-start gap-3">
            {#if node.avatar}
              <AvatarImage
                src={node.avatar}
                alt={node.name}
                class="size-10 shrink-0 rounded-xl border-2 border-card shadow-xs ring-1 ring-border"
              />
            {:else}
              <div
                class="grid size-9 shrink-0 place-items-center rounded-xl {cfg.accentBg} shadow-2xs"
              >
                <Icon size={18} />
              </div>
            {/if}
            <div>
              <h3
                class="text-sm font-bold text-card-foreground group-hover:text-muted-foreground transition-colors"
              >
                {node.name}
              </h3>
              <p class="text-xs font-medium text-muted-foreground mt-0.5">
                {node.role}
              </p>
              {#if node.retiredYear}
                <span
                  class="inline-flex items-center gap-1 text-[11px] text-muted-foreground font-medium mt-1"
                >
                  <Calendar size={11} /> เกษียณปี {node.retiredYear}
                </span>
              {/if}
            </div>
          </div>

          <div class="mt-3.5 space-y-1 border-t border-border pt-3">
            {#each node.responsibilities.slice(0, 2) as resp}
              <div class="flex items-start gap-2 text-xs text-muted-foreground">
                <CheckCircle2 size={13} class="text-muted-foreground shrink-0 mt-0.5" />
                <span class="line-clamp-1">{resp}</span>
              </div>
            {/each}
          </div>
        </div>

        <div
          class="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground"
        >
          <span class="flex items-center gap-1">
            <MapPin size={12} class="text-muted-foreground" />
            {node.room}
          </span>

          <span
            class="font-medium text-muted-foreground group-hover:text-foreground group-hover:underline"
          >
            ดูข้อมูลเพิ่มเติม →
          </span>
        </div>
      </button>

      {#if isEditMode}
        <div class="absolute top-3 right-3 z-30 flex items-center gap-1.5">
          <button
            type="button"
            class="grid size-7 place-items-center rounded-full bg-card border border-border text-foreground shadow-sm hover:bg-muted cursor-pointer"
            onclick={(e) => {
              e.stopPropagation();
              onedit(node);
            }}
            title="แก้ไขข้อมูล"
          >
            <Edit3 size={12} />
          </button>
          {#if node.id !== rootId}
            <button
              type="button"
              class="grid size-7 place-items-center rounded-full bg-card border border-border text-muted-foreground shadow-sm hover:bg-muted hover:text-foreground cursor-pointer"
              onclick={(e) => {
                e.stopPropagation();
                ondelete(node.id, Boolean(node.isRetired));
              }}
              title="ลบ"
            >
              <Trash2 size={12} />
            </button>
          {/if}
        </div>
      {/if}
    </div>
  {/each}
</div>
