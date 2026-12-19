<script lang="ts">
  import { AlertCircle, KeyRound, Unlock, X } from "lucide-svelte";
  import { toast } from "#lib/toast";
  import { extractErrorMessage } from "#lib/error";

  let {
    open = $bindable(false),
    onsuccess,
  }: {
    open: boolean;
    onsuccess: () => void;
  } = $props();

  let pin = $state("");
  let pinError = $state("");
  let pinLoading = $state(false);

  function closeModal() {
    open = false;
    pin = "";
    pinError = "";
  }

  async function handleAuthenticate(e: SubmitEvent) {
    e.preventDefault();
    if (!pin.trim()) {
      pinError = "กรุณากรอก Admin PIN";
      return;
    }

    pinLoading = true;
    pinError = "";

    try {
      const res = await fetch("/api/monitoring/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pin.trim() }),
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        closeModal();
        onsuccess();
        toast.success("ปลดล็อกโหมดแก้ไขผังบริหารแล้ว");
      } else {
        pinError = extractErrorMessage(
          data,
          "Admin PIN ไม่ถูกต้อง (รหัสเริ่มต้นคือ 1234)",
        );
      }
    } catch {
      pinError = "ไม่สามารถเชื่อมต่อเพื่อตรวจสอบ PIN ได้";
    } finally {
      pinLoading = false;
    }
  }
</script>

{#if open}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/60 backdrop-blur-xs animate-in fade-in duration-200"
    role="dialog"
    aria-modal="true"
    aria-labelledby="pin-modal-title"
    tabindex="-1"
    onclick={(e) => {
      if (e.target === e.currentTarget) closeModal();
    }}
    onkeydown={(e) => {
      if (e.key === "Escape") closeModal();
    }}
  >
    <div
      class="relative w-full max-w-md rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl animate-in zoom-in-95 duration-200"
    >
      <div
        class="flex items-center justify-between border-b border-border pb-3"
      >
        <div class="flex items-center gap-2">
          <div
            class="grid size-8 place-items-center rounded-lg bg-muted text-foreground"
          >
            <KeyRound size={18} />
          </div>
          <h3 id="pin-modal-title" class="text-sm font-bold text-card-foreground">
            ปลดล็อกโหมดแก้ไขผังบริหาร (Admin Mode)
          </h3>
        </div>

        <button
          type="button"
          class="text-muted-foreground hover:text-foreground cursor-pointer"
          onclick={closeModal}
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>

      <form onsubmit={handleAuthenticate} class="mt-4 space-y-4">
        <p class="text-xs text-muted-foreground leading-relaxed">
          ป้อน Admin PIN เพื่อแก้ไขตำแหน่ง สมาชิก และทำเนียบผู้เกษียณอายุ
          (ใช้รหัสผ่านชุดเดียวกับระบบ Topology)
        </p>

        {#if pinError}
          <div
            class="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          >
            <AlertCircle size={15} class="shrink-0" />
            <span>{pinError}</span>
          </div>
        {/if}

        <div>
          <label
            for="admin-pin-org"
            class="block text-xs font-semibold text-foreground mb-1"
          >
            Admin PIN
          </label>
          <input
            id="admin-pin-org"
            type="password"
            bind:value={pin}
            placeholder="ป้อนรหัส PIN (เริ่มต้น: 1234)"
            autocomplete="current-password"
            required
            class="w-full rounded-xl border border-input bg-muted/50 px-3.5 py-2 text-xs text-foreground focus:border-ring focus:bg-card focus:outline-hidden"
          />
        </div>

        <div class="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            class="rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
            onclick={closeModal}
          >
            ยกเลิก
          </button>

          <button
            type="submit"
            disabled={pinLoading}
            class="inline-flex items-center gap-1.5 rounded-xl bg-foreground px-5 py-2 text-xs font-semibold text-background shadow-xs hover:bg-foreground/90 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Unlock size={14} />
            <span>{pinLoading ? "กำลังตรวจสอบ..." : "ปลดล็อก"}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}
