<script lang="ts">
  import { Edit3, Save, UserPlus, X } from "lucide-svelte";
  import type { OrgNode } from "$lib/data/orgChart";
  import { toast } from "$lib/toast";
  import OrgAvatarUploader from "./OrgAvatarUploader.svelte";
  import OrgNodeFormFields from "./OrgNodeFormFields.svelte";

  let {
    open = false,
    node = null,
    availableParents = [],
    isAddingRetired = false,
    defaultParentId,
    onsave,
    onclose,
  }: {
    open: boolean;
    node: OrgNode | null;
    availableParents: { id: string; name: string; role: string }[];
    isAddingRetired?: boolean;
    defaultParentId?: string;
    onsave: (updated: OrgNode, parentId?: string) => void;
    onclose: () => void;
  } = $props();

  let name = $state("");
  let role = $state("");
  let department = $state("");
  let category = $state<"executive" | "network" | "systems" | "services" | "retired">("network");
  let badge = $state("");
  let email = $state("");
  let room = $state("");
  let avatar = $state<string | undefined>(undefined);
  let isRetired = $state(false);
  let retiredYear = $state("");
  let honoraryTitle = $state("");
  let responsibilitiesText = $state("");
  let skillsText = $state("");
  let selectedParentId = $state("");
  let isUploading = $state(false);
  let uploadMessage = $state("");
  let uploadIsSuccess = $state(false);
  let imageUrlInput = $state("");
  let showUrlInput = $state(false);

  $effect(() => {
    if (open) {
      isUploading = false;
      uploadMessage = "";
      uploadIsSuccess = false;
      imageUrlInput = "";
      showUrlInput = false;

      if (node) {
        name = node.name || "";
        role = node.role || "";
        department = node.department || "";
        category = node.category || (node.isRetired ? "retired" : "network");
        badge = node.badge || "";
        email = node.email || "";
        room = node.room || "";
        avatar = node.avatar || undefined;
        isRetired = Boolean(node.isRetired);
        retiredYear = node.retiredYear || "";
        honoraryTitle = node.honoraryTitle || "";
        responsibilitiesText = (node.responsibilities || []).join("\n");
        skillsText = (node.skills || []).join(", ");
        selectedParentId = "";
      } else {
        isRetired = Boolean(isAddingRetired);
        name = "";
        role = "";
        department = isAddingRetired
          ? "ทำเนียบสมาชิกเกษียณอายุ"
          : "Network & Security Division";
        category = isAddingRetired ? "retired" : "network";
        badge = isAddingRetired ? "เกษียณอายุราชการ" : "Staff";
        email = isAddingRetired ? "alumni@cskmitl.com" : "staff@cskmitl.com";
        room = isAddingRetired ? "ทำเนียบศิษย์เก่า CS KMITL" : "พระจอมเกล้า 713";
        avatar = undefined;
        retiredYear = isAddingRetired ? "2566" : "";
        honoraryTitle = isAddingRetired
          ? "อดีตผู้ดูแลระบบโครงสร้างพื้นฐาน"
          : "";
        responsibilitiesText = "";
        skillsText = "";
        selectedParentId =
          defaultParentId || availableParents[0]?.id || "exec-head";
      }
    }
  });

  function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!name.trim() || !role.trim()) {
      toast.error("กรุณากรอกชื่อและตำแหน่งงาน");
      return;
    }

    const responsibilities = responsibilitiesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const skills = skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const updatedNode: OrgNode = {
      id: node?.id || `node-${Date.now()}`,
      name: name.trim(),
      role: role.trim(),
      department: department.trim() || "CSNIS Division",
      category: isRetired ? "retired" : category,
      badge: badge.trim() || (isRetired ? "สมาชิกเกษียณ" : "Staff"),
      email: email.trim() || "contact@cskmitl.com",
      room: room.trim() || "พระจอมเกล้า 713",
      avatar: avatar || undefined,
      isRetired,
      retiredYear: isRetired ? retiredYear.trim() : undefined,
      honoraryTitle: isRetired ? honoraryTitle.trim() : undefined,
      responsibilities:
        responsibilities.length > 0
          ? responsibilities
          : ["ดูแลและปฏิบัติงานตามที่ได้รับมอบหมาย"],
      skills: skills.length > 0 ? skills : undefined,
      children: node?.children,
    };

    onsave(updatedNode, selectedParentId);
    onclose();
  }
</script>

{#if open}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/60 backdrop-blur-xs animate-in fade-in duration-200"
    role="dialog"
    aria-modal="true"
    aria-labelledby="edit-modal-title"
    tabindex="-1"
    onclick={(e) => {
      if (e.target === e.currentTarget) onclose();
    }}
    onkeydown={(e) => {
      if (e.key === "Escape") onclose();
    }}
  >
    <div
      class="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-border bg-card text-card-foreground p-6 sm:p-7 shadow-2xl animate-in zoom-in-95 duration-200"
    >
      <div class="flex items-center justify-between border-b border-border pb-4">
        <div class="flex items-center gap-2.5">
          <div class="grid size-9 place-items-center rounded-xl bg-muted text-foreground">
            {#if node}
              <Edit3 size={18} />
            {:else}
              <UserPlus size={18} />
            {/if}
          </div>
          <div>
            <h3 id="edit-modal-title" class="text-base font-bold text-card-foreground">
              {node
                ? "แก้ไขข้อมูลสมาชิก / ตำแหน่ง"
                : isAddingRetired
                  ? "เพิ่มสมาชิกที่เกษียณแล้ว / ทำเนียบรุ่นพี่"
                  : "เพิ่มสมาชิกใหม่ในผังบริหาร"}
            </h3>
            <p class="text-xs text-muted-foreground">
              {node
                ? `รหัสสมาชิก: ${node.id}`
                : "กรอกข้อมูลเพื่อแสดงผลบนผังองค์กร"}
            </p>
          </div>
        </div>

        <button
          type="button"
          class="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          onclick={onclose}
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>

      <form onsubmit={handleSubmit} class="mt-5 space-y-4">
        <OrgAvatarUploader
          bind:avatar
          bind:isUploading
          bind:uploadMessage
          bind:uploadIsSuccess
          bind:imageUrlInput
          bind:showUrlInput
        />

        <OrgNodeFormFields
          {node}
          {availableParents}
          bind:isRetired
          bind:retiredYear
          bind:honoraryTitle
          bind:name
          bind:role
          bind:department
          bind:category
          bind:selectedParentId
          bind:badge
          bind:room
          bind:email
          bind:responsibilitiesText
          bind:skillsText
        />

        <div class="mt-6 flex items-center justify-end gap-2 border-t border-border pt-4">
          <button
            type="button"
            class="rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
            onclick={onclose}
          >
            ยกเลิก
          </button>

          <button
            type="submit"
            class="inline-flex items-center gap-1.5 rounded-xl bg-foreground px-5 py-2 text-xs font-semibold text-background shadow-xs hover:bg-foreground/90 transition-colors cursor-pointer"
          >
            <Save size={14} />
            <span>{node ? "บันทึกการแก้ไข" : "เพิ่มสมาชิก"}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}
