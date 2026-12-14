<script lang="ts">
  import {
    Award,
    Briefcase,
    CheckCircle2,
    Copy,
    Edit3,
    ExternalLink,
    Mail,
    MapPin,
    Sparkles,
    X,
  } from "lucide-svelte";
  import type { OrgNode } from "$lib/data/orgChart";
  import { AvatarImage } from "$lib/components/ui";
  import { toast } from "$lib/toast";
  import { orgCategoryConfig } from "./orgTreeHelpers";

  let {
    selectedNode = $bindable<OrgNode | null>(null),
    isEditMode = false,
    onedit,
  }: {
    selectedNode: OrgNode | null;
    isEditMode: boolean;
    onedit: (node: OrgNode) => void;
  } = $props();

  function closeModal() {
    selectedNode = null;
  }

  async function copyEmail(email: string) {
    try {
      await navigator.clipboard.writeText(email);
      toast.success(`คัดลอกอีเมล ${email} แล้ว`);
    } catch {
      toast.error("ไม่สามารถคัดลอกอีเมลได้");
    }
  }
</script>

{#if selectedNode}
  {@const mCfg = orgCategoryConfig[selectedNode.category]}
  {@const ModalIcon = mCfg.icon}

  <div
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/60 backdrop-blur-xs animate-in fade-in duration-200"
    role="dialog"
    aria-modal="true"
    aria-labelledby="modal-title"
    tabindex="-1"
    onclick={(e) => {
      if (e.target === e.currentTarget) closeModal();
    }}
    onkeydown={(e) => {
      if (e.key === "Escape") closeModal();
    }}
  >
    <div
      class="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card text-card-foreground p-6 sm:p-7 shadow-2xl animate-in zoom-in-95 duration-200"
    >
      <button
        type="button"
        class="absolute top-5 right-5 grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
        onclick={closeModal}
        aria-label="ปิดหน้าต่าง"
      >
        <X size={18} />
      </button>

      <div class="flex items-start gap-3.5 pr-8">
        {#if selectedNode.avatar}
          <AvatarImage
            src={selectedNode.avatar}
            alt={selectedNode.name}
            class="size-14 shrink-0 rounded-2xl border-2 border-card shadow-sm ring-1 ring-border"
          />
        {:else}
          <div
            class="grid size-12 shrink-0 place-items-center rounded-2xl {mCfg.accentBg} shadow-sm"
          >
            <ModalIcon size={24} />
          </div>
        {/if}

        <div>
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold {mCfg.badgeBg}"
            >
              {selectedNode.department}
            </span>
            <span class="text-xs font-semibold text-muted-foreground">
              {selectedNode.badge}
            </span>
          </div>

          <h3 id="modal-title" class="mt-1.5 text-lg font-bold text-card-foreground">
            {selectedNode.name}
          </h3>
          <p class="text-xs font-medium text-muted-foreground">
            {selectedNode.role}
          </p>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-muted p-3 text-xs">
        <div class="flex items-center gap-2 text-foreground">
          <MapPin size={15} class="text-muted-foreground shrink-0" />
          <div>
            <span class="block text-[10px] text-muted-foreground">สถานที่ปฏิบัติงาน</span>
            <span class="font-medium">{selectedNode.room}</span>
          </div>
        </div>

        <div class="flex items-center justify-between gap-2 text-foreground">
          <div class="flex items-center gap-2 min-w-0">
            <Mail size={15} class="text-muted-foreground shrink-0" />
            <div class="truncate">
              <span class="block text-[10px] text-muted-foreground">อีเมลติดต่อ</span>
              <span class="font-medium truncate block">{selectedNode.email}</span>
            </div>
          </div>
          <button
            type="button"
            onclick={() => selectedNode && copyEmail(selectedNode.email)}
            class="shrink-0 rounded-lg p-1.5 text-muted-foreground hover:bg-background/60 hover:text-foreground transition-colors cursor-pointer"
            title="คัดลอกอีเมล"
            aria-label="คัดลอกอีเมล"
          >
            <Copy size={13} />
          </button>
        </div>
      </div>

      <div class="mt-5">
        <h4 class="text-xs font-bold text-muted-foreground flex items-center gap-1.5 mb-2">
          {#if selectedNode.isRetired}
            <Award size={13} class="text-muted-foreground" />
            <span>ผลงานและเกียรติประวัติสำคัญ</span>
          {:else}
            <Briefcase size={13} class="text-muted-foreground" />
            <span>หน้าที่และความรับผิดชอบหลัก</span>
          {/if}
        </h4>

        <div class="space-y-2">
          {#each selectedNode.responsibilities as resp}
            <div class="flex items-start gap-2.5 text-xs text-foreground">
              <CheckCircle2 size={14} class="text-muted-foreground shrink-0 mt-0.5" />
              <span class="leading-relaxed">{resp}</span>
            </div>
          {/each}
        </div>
      </div>

      {#if selectedNode.skills && selectedNode.skills.length > 0}
        <div class="mt-5">
          <h4 class="text-xs font-bold text-muted-foreground flex items-center gap-1.5 mb-2">
            <Sparkles size={13} class="text-muted-foreground" />
            ระบบและทักษะที่เกี่ยวข้อง
          </h4>

          <div class="flex flex-wrap gap-1.5">
            {#each selectedNode.skills as skill}
              <span
                class="rounded-lg border border-border bg-muted/80 px-2.5 py-1 text-xs font-mono font-medium text-foreground"
              >
                {skill}
              </span>
            {/each}
          </div>
        </div>
      {/if}

      <div
        class="mt-6 flex items-center justify-end gap-2 border-t border-border pt-4"
      >
        {#if isEditMode}
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-xl bg-muted border border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted/80 transition-colors cursor-pointer mr-auto"
            onclick={() => {
              const node = selectedNode;
              closeModal();
              if (node) onedit(node);
            }}
          >
            <Edit3 size={13} />
            <span>แก้ไขข้อมูลตำแหน่งนี้</span>
          </button>
        {/if}

        <a
          href="mailto:{selectedNode.email}"
          class="inline-flex items-center gap-1.5 rounded-xl bg-foreground px-4 py-2 text-xs font-semibold text-background shadow-xs hover:bg-foreground/90 transition-colors"
        >
          <Mail size={14} />
          <span>ส่งอีเมลติดต่อ</span>
          <ExternalLink size={13} />
        </a>

        <button
          type="button"
          class="rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
          onclick={closeModal}
        >
          ปิด
        </button>
      </div>
    </div>
  </div>
{/if}
