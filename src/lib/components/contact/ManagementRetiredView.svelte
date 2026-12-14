<script lang="ts">
  import {
    Award,
    CheckCircle2,
    Edit3,
    MapPin,
    Plus,
    Sparkles,
    Trash2,
  } from "lucide-svelte";
  import type { OrgNode } from "$lib/data/orgChart";
  import { AvatarImage } from "$lib/components/ui";

  let {
    retiredMembers,
    isEditMode = false,
    onselect,
    onaddretired,
    onedit,
    ondelete,
  }: {
    retiredMembers: OrgNode[];
    isEditMode: boolean;
    onselect: (node: OrgNode) => void;
    onaddretired: () => void;
    onedit: (node: OrgNode) => void;
    ondelete: (id: string) => void;
  } = $props();
</script>

<div class="space-y-6">
  <!-- Section Banner -->
  <div
    class="rounded-2xl border border-border bg-card p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
  >
    <div class="flex items-start gap-3.5">
      <div
        class="grid size-12 place-items-center rounded-2xl bg-foreground text-background shadow-md"
      >
        <Award size={24} />
      </div>
      <div>
        <div class="eyebrow" style="color: var(--muted-foreground); margin-bottom: 4px;">
          Honorary & Retired Members
        </div>
        <h3 class="text-xl font-bold text-card-foreground">
          ทำเนียบสมาชิกเกษียณอายุและศิษย์เก่า CSNIS
        </h3>
        <p class="text-xs text-muted-foreground mt-1 max-w-xl leading-relaxed">
          เกียรติประวัติอาจารย์อาวุโส อดีตหัวหน้าโครงการ
          และผู้บุกเบิกโครงสร้างพื้นฐานเครือข่าย CSNIS
          ภาควิชาวิทยาการคอมพิวเตอร์ สจล.
        </p>
      </div>
    </div>

    {#if isEditMode}
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-xl bg-foreground px-4 py-2 text-xs font-semibold text-background shadow-sm hover:bg-foreground/90 transition-colors cursor-pointer self-start sm:self-auto"
        onclick={onaddretired}
      >
        <Plus size={14} />
        <span>เพิ่มสมาชิกเกษียณ</span>
      </button>
    {/if}
  </div>

  <!-- Retired Members Cards Grid -->
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {#each retiredMembers as ret (ret.id)}
      <div class="relative group">
        <button
          type="button"
          class="panel relative flex w-full flex-col justify-between rounded-2xl border border-border bg-card p-6 text-left transition-colors duration-300 hover:border-foreground/35 hover:shadow-md cursor-pointer"
          onclick={() => onselect(ret)}
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <span
                class="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-0.5 text-[10.5px] font-semibold text-foreground"
              >
                <Award size={12} class="text-muted-foreground" />
                {ret.badge}
              </span>

              {#if ret.retiredYear}
                <span
                  class="text-xs font-medium text-muted-foreground bg-muted border border-border px-2 py-0.5 rounded-md"
                >
                  วาระ {ret.retiredYear}
                </span>
              {/if}
            </div>

            <div class="mt-4 flex items-start gap-3">
              {#if ret.avatar}
                <AvatarImage
                  src={ret.avatar}
                  alt={ret.name}
                  class="size-12 shrink-0 rounded-xl border-2 border-card shadow-xs ring-1 ring-border"
                />
              {:else}
                <div
                  class="grid size-10 shrink-0 place-items-center rounded-xl bg-foreground/85 text-background shadow-2xs"
                >
                  <Award size={20} />
                </div>
              {/if}
              <div>
                <h4
                  class="text-base font-bold text-card-foreground group-hover:text-muted-foreground transition-colors"
                >
                  {ret.name}
                </h4>
                <p class="text-xs font-medium text-muted-foreground mt-0.5">
                  {ret.role}
                </p>
              </div>
            </div>

            {#if ret.honoraryTitle}
              <div
                class="mt-3 rounded-lg bg-muted/70 border border-border px-3 py-1.5 text-xs text-foreground font-medium flex items-center gap-1.5"
              >
                <Sparkles size={13} class="text-muted-foreground shrink-0" />
                <span>{ret.honoraryTitle}</span>
              </div>
            {/if}

            <div class="mt-4 space-y-1.5 border-t border-border pt-3">
              <div class="text-[10.5px] font-bold text-muted-foreground">
                ผลงานและบทบาทสำคัญ:
              </div>
              {#each ret.responsibilities.slice(0, 2) as resp}
                <div class="flex items-start gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 size={13} class="text-muted-foreground shrink-0 mt-0.5" />
                  <span class="line-clamp-2">{resp}</span>
                </div>
              {/each}
            </div>
          </div>

          <div
            class="mt-5 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground"
          >
            <span class="flex items-center gap-1">
              <MapPin size={12} class="text-muted-foreground" />
              {ret.room}
            </span>

            <span
              class="font-medium text-muted-foreground group-hover:text-foreground group-hover:underline"
            >
              ดูเกียรติประวัติ →
            </span>
          </div>
        </button>

        {#if isEditMode}
          <div class="absolute top-4 right-4 z-30 flex items-center gap-1.5">
            <button
              type="button"
              class="grid size-7 place-items-center rounded-full bg-card border border-border text-foreground shadow-sm hover:bg-muted cursor-pointer"
              onclick={(e) => {
                e.stopPropagation();
                onedit(ret);
              }}
              title="แก้ไขข้อมูลสมาชิกเกษียณ"
            >
              <Edit3 size={12} />
            </button>
            <button
              type="button"
              class="grid size-7 place-items-center rounded-full bg-card border border-border text-muted-foreground shadow-sm hover:bg-muted hover:text-foreground cursor-pointer"
              onclick={(e) => {
                e.stopPropagation();
                ondelete(ret.id);
              }}
              title="ลบ"
            >
              <Trash2 size={12} />
            </button>
          </div>
        {/if}
      </div>
    {/each}
  </div>
</div>
