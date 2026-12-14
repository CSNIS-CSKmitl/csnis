<script lang="ts">
  let {
    error,
    hasSnapshot = false,
    providerMode = "api",
    onrefresh,
    onswitchmock,
  }: {
    error: string;
    hasSnapshot: boolean;
    providerMode: "mock" | "api";
    onrefresh: () => void;
    onswitchmock: () => void;
  } = $props();
</script>

<div
  role="alert"
  class="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
>
  <div>
    <strong>โหลดข้อมูลไม่ได้ (Unable to refresh):</strong>
    {hasSnapshot ? "กำลังแสดงข้อมูลล่าสุดที่โหลดสำเร็จ · " : ""}
    {error}
  </div>
  <div class="flex items-center gap-2">
    <button
      type="button"
      onclick={onrefresh}
      class="rounded-md border border-red-300 bg-card px-3 py-1 text-xs font-semibold text-red-800 hover:bg-red-100 dark:border-red-800 dark:text-red-200 dark:hover:bg-red-900/60"
    >
      ลองใหม่ (Refresh)
    </button>
    {#if providerMode === "api"}
      <button
        type="button"
        onclick={onswitchmock}
        class="rounded-md bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
      >
        สลับโหมดจำลอง (Demo Snapshot)
      </button>
    {/if}
  </div>
</div>
