<script lang="ts">
  import { Award } from "lucide-svelte";
  import type { OrgNode } from "$lib/data/orgChart";

  let {
    node = null,
    availableParents = [],
    isRetired = $bindable(false),
    retiredYear = $bindable(""),
    honoraryTitle = $bindable(""),
    name = $bindable(""),
    role = $bindable(""),
    department = $bindable(""),
    category = $bindable<"executive" | "network" | "systems" | "services" | "retired">("network"),
    selectedParentId = $bindable(""),
    badge = $bindable(""),
    room = $bindable(""),
    email = $bindable(""),
    responsibilitiesText = $bindable(""),
    skillsText = $bindable(""),
  }: {
    node: OrgNode | null;
    availableParents: { id: string; name: string; role: string }[];
    isRetired: boolean;
    retiredYear: string;
    honoraryTitle: string;
    name: string;
    role: string;
    department: string;
    category: "executive" | "network" | "systems" | "services" | "retired";
    selectedParentId: string;
    badge: string;
    room: string;
    email: string;
    responsibilitiesText: string;
    skillsText: string;
  } = $props();
</script>

<!-- Status Switch: Is Retired? -->
<div class="flex items-center justify-between rounded-xl border border-border bg-muted p-3.5">
  <div class="flex items-center gap-2.5">
    <Award size={20} class="text-foreground" />
    <div>
      <span class="text-xs font-bold text-foreground block">
        สมาชิกที่เกษียณแล้ว / ทำเนียบเกียรติยศ (Retired / Emeritus)
      </span>
      <span class="text-[11px] text-muted-foreground">
        ทำเครื่องหมายหากเป็นอาจารย์อาวุโส อดีตผู้ดูแลระบบ หรือศิษย์เก่าที่พ้นวาระ
      </span>
    </div>
  </div>

  <label class="relative inline-flex items-center cursor-pointer">
    <input type="checkbox" bind:checked={isRetired} class="sr-only peer" />
    <div class="w-11 h-6 bg-border peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-background after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-card after:border-border after:border after:rounded-full after:h-5 after:w-5 after:transition-colors peer-checked:bg-foreground"></div>
  </label>
</div>

<!-- Retired Specific Info -->
{#if isRetired}
  <div class="grid gap-3 sm:grid-cols-2 rounded-xl border border-border bg-muted/50 p-3.5">
    <div>
      <label for="ret-year" class="block text-xs font-semibold text-foreground mb-1">
        ปีที่เกษียณ / วาระการทำงาน
      </label>
      <input
        id="ret-year"
        type="text"
        bind:value={retiredYear}
        placeholder="เช่น 2566 (2023) หรือ 2018 - 2024"
        class="w-full rounded-xl border border-input bg-card px-3 py-2 text-xs text-foreground focus:border-ring focus:outline-hidden"
      />
    </div>

    <div>
      <label for="ret-title" class="block text-xs font-semibold text-foreground mb-1">
        ฉายาเกียรติยศ / บทบาทสำคัญ
      </label>
      <input
        id="ret-title"
        type="text"
        bind:value={honoraryTitle}
        placeholder="เช่น ผู้ร่วมก่อตั้งโครงสร้างพื้นฐาน CSNIS"
        class="w-full rounded-xl border border-input bg-card px-3 py-2 text-xs text-foreground focus:border-ring focus:outline-hidden"
      />
    </div>
  </div>
{/if}

<!-- Name & Role -->
<div class="grid gap-3 sm:grid-cols-2">
  <div>
    <label for="member-name" class="block text-xs font-semibold text-foreground mb-1">
      ชื่อ - สกุล / ชื่อตำแหน่งทางการ <span class="text-destructive">*</span>
    </label>
    <input
      id="member-name"
      type="text"
      bind:value={name}
      placeholder="เช่น นายวิทยา เครือข่ายมั่นคง"
      required
      class="w-full rounded-xl border border-input bg-muted/50 px-3 py-2 text-xs text-foreground focus:border-ring focus:bg-card focus:outline-hidden"
    />
  </div>

  <div>
    <label for="member-role" class="block text-xs font-semibold text-foreground mb-1">
      ตำแหน่งงาน (Role) <span class="text-destructive">*</span>
    </label>
    <input
      id="member-role"
      type="text"
      bind:value={role}
      placeholder="เช่น Network Operations Lead"
      required
      class="w-full rounded-xl border border-input bg-muted/50 px-3 py-2 text-xs text-foreground focus:border-ring focus:bg-card focus:outline-hidden"
    />
  </div>
</div>

<!-- Department & Category -->
<div class="grid gap-3 sm:grid-cols-2">
  <div>
    <label for="member-dept" class="block text-xs font-semibold text-foreground mb-1">
      ฝ่าย / สังกัด (Department)
    </label>
    <input
      id="member-dept"
      type="text"
      bind:value={department}
      placeholder="เช่น Network & Security Division"
      class="w-full rounded-xl border border-input bg-muted/50 px-3 py-2 text-xs text-foreground focus:border-ring focus:bg-card focus:outline-hidden"
    />
  </div>

  {#if !isRetired}
    <div>
      <label for="member-category" class="block text-xs font-semibold text-foreground mb-1">
        หมวดหมู่สายงาน (Category)
      </label>
      <select
        id="member-category"
        bind:value={category}
        class="w-full rounded-xl border border-input bg-muted/50 px-3 py-2 text-xs text-foreground focus:border-ring focus:bg-card focus:outline-hidden"
      >
        <option value="executive">Executive Board (ฝ่ายบริหาร)</option>
        <option value="network">Network & Security (เครือข่าย & ความปลอดภัย)</option>
        <option value="systems">Systems & Virtualization (ระบบแม่ข่าย & คลาวด์)</option>
        <option value="services">Digital Services (บริการ & แอปพลิเคชัน)</option>
      </select>
    </div>
  {/if}
</div>

<!-- Parent selector when adding new active node -->
{#if !node && !isRetired && availableParents.length > 0}
  <div>
    <label for="parent-select" class="block text-xs font-semibold text-foreground mb-1">
      สังกัดภายใต้ตำแหน่ง (Parent in Tree Map)
    </label>
    <select
      id="parent-select"
      bind:value={selectedParentId}
      class="w-full rounded-xl border border-input bg-muted/50 px-3 py-2 text-xs text-foreground focus:border-ring focus:bg-card focus:outline-hidden"
    >
      {#each availableParents as parent}
        <option value={parent.id}>{parent.name} ({parent.role})</option>
      {/each}
    </select>
  </div>
{/if}

<!-- Badge & Room -->
<div class="grid gap-3 sm:grid-cols-2">
  <div>
    <label for="member-badge" class="block text-xs font-semibold text-foreground mb-1">
      ป้ายกำกับ / Badge Tag
    </label>
    <input
      id="member-badge"
      type="text"
      bind:value={badge}
      placeholder="เช่น Core Network, Cloud & VM, Staff"
      class="w-full rounded-xl border border-input bg-muted/50 px-3 py-2 text-xs text-foreground focus:border-ring focus:bg-card focus:outline-hidden"
    />
  </div>

  <div>
    <label for="member-room" class="block text-xs font-semibold text-foreground mb-1">
      สถานที่ปฏิบัติงาน (Office / Room)
    </label>
    <input
      id="member-room"
      type="text"
      bind:value={room}
      placeholder="เช่น พระจอมเกล้า 713"
      class="w-full rounded-xl border border-input bg-muted/50 px-3 py-2 text-xs text-foreground focus:border-ring focus:bg-card focus:outline-hidden"
    />
  </div>
</div>

<!-- Email -->
<div>
  <label for="member-email" class="block text-xs font-semibold text-foreground mb-1">
    อีเมลติดต่อ (Email)
  </label>
  <input
    id="member-email"
    type="email"
    bind:value={email}
    placeholder="เช่น contact@cskmitl.com"
    class="w-full rounded-xl border border-input bg-muted/50 px-3 py-2 text-xs text-foreground focus:border-ring focus:bg-card focus:outline-hidden"
  />
</div>

<!-- Responsibilities -->
<div>
  <label for="member-resp" class="block text-xs font-semibold text-foreground mb-1">
    หน้าที่และความรับผิดชอบหลัก (1 บรรทัด = 1 ข้อย่อย)
  </label>
  <textarea
    id="member-resp"
    rows="3"
    bind:value={responsibilitiesText}
    placeholder="ดูแลระบบเซิร์ฟเวอร์หลักของภาควิชา&#10;ควบคุมนโยบายการสำรองข้อมูล (Backup)&#10;ตรวจสอบความปลอดภัยของเครือข่าย"
    class="w-full rounded-xl border border-input bg-muted/50 px-3 py-2 text-xs text-foreground focus:border-ring focus:bg-card focus:outline-hidden"
  ></textarea>
</div>

<!-- Skills -->
<div>
  <label for="member-skills" class="block text-xs font-semibold text-foreground mb-1">
    ทักษะ / เทคโนโลยีที่เกี่ยวข้อง (คั่นด้วยเครื่องหมายจุลภาค ,)
  </label>
  <input
    id="member-skills"
    type="text"
    bind:value={skillsText}
    placeholder="เช่น Proxmox, Linux, WireGuard, VLAN, OPNsense"
    class="w-full rounded-xl border border-input bg-muted/50 px-3 py-2 text-xs text-foreground focus:border-ring focus:bg-card focus:outline-hidden"
  />
</div>
