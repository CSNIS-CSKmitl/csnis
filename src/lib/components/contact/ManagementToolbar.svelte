<script lang="ts">
  import {
    Award,
    Download,
    Edit3,
    GitFork,
    LayoutGrid,
    Lock,
    Plus,
    Save,
    Search,
    Undo2,
    Unlock,
    Upload,
    X,
  } from "lucide-svelte";

  let {
    viewMode = $bindable<"tree" | "grid" | "retired">("tree"),
    searchQuery = $bindable(""),
    selectedCategory = $bindable("all"),
    isEditMode = $bindable(false),
    hasUnsavedChanges = false,
    isSaving = false,
    totalDisplayNodes = 0,
    retiredCount = 0,
    onopenpin,
    onopenadd,
    onsaveserver,
    onexportjson,
    onimportjson,
    onresetserver,
  }: {
    viewMode: "tree" | "grid" | "retired";
    searchQuery: string;
    selectedCategory: string;
    isEditMode: boolean;
    hasUnsavedChanges: boolean;
    isSaving: boolean;
    totalDisplayNodes: number;
    retiredCount: number;
    onopenpin: () => void;
    onopenadd: (isRetired: boolean) => void;
    onsaveserver: () => void;
    onexportjson: () => void;
    onimportjson: (file: File) => void;
    onresetserver: () => void;
  } = $props();

  const categoryTabs = [
    { id: "executive", label: "ฝ่ายบริหาร" },
    { id: "network", label: "เครือข่าย & ความปลอดภัย" },
    { id: "systems", label: "ระบบแม่ข่าย & คลาวด์" },
    { id: "services", label: "บริการ & แอปพลิเคชัน" },
  ] as const;
</script>

<!-- Top Header with Admin Edit Controls -->
<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
  <div>
    <div class="flex items-center gap-1.5 text-xs font-bold text-muted-foreground mb-1.5">
      <GitFork size={15} />
      Management Structure
    </div>
    <h2 class="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
      <span>ผังโครงสร้างการบริหาร CSNIS</span>
      {#if hasUnsavedChanges}
        <span
          class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-muted text-foreground border border-border"
        >
          ● มีการแก้ไขที่ยังไม่บันทึก
        </span>
      {/if}
    </h2>
    <p class="mt-1 text-sm text-muted-foreground">
      แผนผังสายการบังคับบัญชา หน้าที่ความรับผิดชอบ และทำเนียบสมาชิกเกษียณอายุ
    </p>
  </div>

  <!-- Admin Edit Mode Trigger & View Modes -->
  <div class="flex flex-wrap items-center gap-2 self-start sm:self-auto">
    {#if !isEditMode}
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs hover:bg-muted hover:border-foreground/30 transition-colors cursor-pointer"
        onclick={onopenpin}
        title="ปลดล็อกเพื่อแก้ไขผังการบริหาร (ใช้รหัสผ่านเดียวกับ Topology)"
      >
        <Lock size={14} class="text-muted-foreground" />
        <span>แก้ไขผังบริหาร</span>
      </button>
    {:else}
      <div
        class="inline-flex items-center gap-1.5 rounded-xl bg-muted border border-border px-3 py-1.5 text-xs font-semibold text-foreground"
      >
        <Unlock size={14} class="text-foreground" />
        <span>Admin Edit Mode</span>
        <button
          type="button"
          class="ml-1 text-muted-foreground hover:text-foreground cursor-pointer"
          onclick={() => (isEditMode = false)}
          title="ออกจากโหมดแก้ไข"
        >
          <X size={14} />
        </button>
      </div>
    {/if}

    <div class="inline-flex rounded-xl border border-border bg-muted/80 p-1">
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer {viewMode ===
        'tree'
          ? 'bg-card text-foreground shadow-xs font-bold'
          : 'text-muted-foreground hover:text-foreground'}"
        onclick={() => (viewMode = "tree")}
      >
        <GitFork size={14} />
        <span>Tree Map</span>
      </button>

      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer {viewMode ===
        'grid'
          ? 'bg-card text-foreground shadow-xs font-bold'
          : 'text-muted-foreground hover:text-foreground'}"
        onclick={() => (viewMode = "grid")}
      >
        <LayoutGrid size={14} />
        <span>Card View</span>
      </button>

      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer {viewMode ===
        'retired'
          ? 'bg-card text-foreground shadow-xs font-bold'
          : 'text-muted-foreground hover:text-foreground'}"
        onclick={() => (viewMode = "retired")}
        title="ดูทำเนียบสมาชิกเกษียณอายุและอาจารย์อาวุโส"
      >
        <Award size={14} />
        <span>สมาชิกเกษียณอายุ ({retiredCount})</span>
      </button>
    </div>
  </div>
</div>

<!-- Admin Action Toolbar (Visible when in Edit Mode) -->
{#if isEditMode}
  <div
    class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted/70 p-4 shadow-xs animate-in fade-in duration-200"
  >
    <div class="flex items-center gap-2">
      <div class="grid size-8 place-items-center rounded-lg bg-foreground text-background shadow-2xs">
        <Edit3 size={16} />
      </div>
      <div>
        <h4 class="text-xs font-bold text-foreground">
          โหมดแก้ไขโครงสร้างองค์กร (Admin Edit Active)
        </h4>
        <p class="text-[11px] text-muted-foreground">
          คุณสามารถเพิ่ม/แก้ไข/ลบสมาชิก และบันทึกลงไฟล์ JSON เซิร์ฟเวอร์ได้โดยตรง
        </p>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-xl bg-card border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors shadow-2xs cursor-pointer"
        onclick={() => onopenadd(false)}
      >
        <Plus size={14} />
        <span>เพิ่มตำแหน่งใหม่</span>
      </button>

      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-xl bg-card border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors shadow-2xs cursor-pointer"
        onclick={() => onopenadd(true)}
      >
        <Award size={14} />
        <span>+ สมาชิกเกษียณ</span>
      </button>

      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-xl bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background hover:bg-foreground/90 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
        onclick={onsaveserver}
        disabled={isSaving}
      >
        <Save size={14} />
        <span>{isSaving ? "กำลังบันทึก..." : "บันทึกลงเซิร์ฟเวอร์"}</span>
      </button>

      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-xl bg-card border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors shadow-2xs cursor-pointer"
        onclick={onexportjson}
        title="ดาวน์โหลดข้อมูลเป็นไฟล์ JSON"
      >
        <Download size={14} />
        <span>Export JSON</span>
      </button>

      <label
        class="inline-flex items-center gap-1.5 rounded-xl bg-card border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors shadow-2xs cursor-pointer"
        title="นำเข้าข้อมูลจากไฟล์ JSON"
      >
        <Upload size={14} />
        <span>Import JSON</span>
        <input
          type="file"
          accept=".json"
          class="hidden"
          onchange={(e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) onimportjson(file);
          }}
        />
      </label>

      <button
        type="button"
        class="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-2.5 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
        onclick={onresetserver}
        title="รีเซ็ตผังกลับเป็นค่าเริ่มต้น"
      >
        <Undo2 size={13} />
        <span>รีเซ็ต</span>
      </button>
    </div>
  </div>
{/if}

<!-- Search and Category Filter Toolbar -->
<div
  class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-xs"
>
  <div class="relative min-w-[240px] flex-1">
    <Search
      size={16}
      class="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
    />
    <input
      type="text"
      bind:value={searchQuery}
      placeholder="ค้นหาตำแหน่ง, ชื่อฝ่าย, หรือหน้าที่ความรับผิดชอบ..."
      class="w-full rounded-xl border border-input bg-muted/50 py-2 pr-4 pl-10 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:bg-card focus:outline-hidden"
    />
    {#if searchQuery}
      <button
        type="button"
        class="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
        onclick={() => (searchQuery = "")}
        aria-label="ล้างคำค้นหา"
      >
        <X size={14} />
      </button>
    {/if}
  </div>

  <div class="flex flex-wrap items-center gap-1.5">
    <button
      type="button"
      class="rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer {selectedCategory ===
      'all'
        ? 'bg-foreground text-background font-semibold shadow-xs'
        : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'}"
      onclick={() => (selectedCategory = "all")}
    >
      ทุกฝ่าย ({totalDisplayNodes})
    </button>

    {#each categoryTabs as tab (tab.id)}
      <button
        type="button"
        class="rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer {selectedCategory ===
        tab.id
          ? 'bg-foreground text-background font-semibold shadow-xs'
          : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'}"
        onclick={() => (selectedCategory = tab.id)}
      >
        {tab.label}
      </button>
    {/each}

    <button
      type="button"
      class="rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer {selectedCategory ===
      'retired'
        ? 'bg-foreground text-background font-semibold shadow-xs'
        : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'}"
      onclick={() => (selectedCategory = "retired")}
    >
      สมาชิกเกษียณอายุ ({retiredCount})
    </button>
  </div>
</div>
