<script lang="ts">
  import { page } from "$app/stores";
  import { AlertTriangle, ArrowLeft, Home, RefreshCw } from "lucide-svelte";

  const statusCode = $derived($page.status || 500);
  const errorCode = $derived(
    $page.error?.code || (statusCode === 404 ? "NOT_FOUND" : "INTERNAL_ERROR"),
  );
  const errorMessage = $derived(
    $page.error?.message ||
      (statusCode === 404
        ? "ไม่พบหน้าที่คุณต้องการ หรือหน้าอาจถูกย้ายแล้ว"
        : "เกิดข้อผิดพลาดที่ไม่คาดคิดในการประมวลผลคำขอ"),
  );
  const requestId = $derived($page.error?.requestId);

  function goBack() {
    if (typeof window !== "undefined") {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = "/";
      }
    }
  }

  function retry() {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  }
</script>

<svelte:head>
  <title>{statusCode} — CSNIS</title>
</svelte:head>

<section class="container py-16 sm:py-24">
  <div class="mx-auto max-w-xl panel p-6 sm:p-10 shadow-xs">
    <div class="flex items-start gap-4">
      <div
        class="flex size-12 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-400"
      >
        <AlertTriangle size={24} />
      </div>

      <div class="min-w-0 flex-1">
        <p class="eyebrow mb-2!">HTTP {statusCode}</p>
        <h1 class="text-2xl sm:text-3xl font-semibold tracking-tight">
          {statusCode === 404
            ? "ไม่พบหน้าที่ต้องการ"
            : "ไม่สามารถแสดงหน้านี้ได้"}
        </h1>
        <p class="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {errorMessage}
        </p>
      </div>
    </div>

    <div
      class="mt-6 rounded-xl border border-[var(--border)] bg-[var(--raised)] p-4 text-xs"
    >
      <dl class="space-y-2">
        <div class="flex items-center justify-between gap-4">
          <dt class="muted">HTTP Status</dt>
          <dd class="font-mono font-medium">{statusCode}</dd>
        </div>
        <div class="flex items-center justify-between gap-4">
          <dt class="muted">Error Code</dt>
          <dd class="font-mono font-medium">{errorCode}</dd>
        </div>
        {#if requestId}
          <div class="flex items-center justify-between gap-4">
            <dt class="muted">Request ID</dt>
            <dd class="font-mono font-medium break-all text-right">
              {requestId}
            </dd>
          </div>
        {/if}
      </dl>
    </div>

    <div class="mt-7 flex flex-wrap items-center gap-3">
      <a
        href="/"
        class="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-ink)] transition-colors"
      >
        <Home size={14} />
        กลับหน้าหลัก
      </a>

      <button
        type="button"
        onclick={goBack}
        class="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold hover:bg-[var(--raised)] transition-colors"
      >
        <ArrowLeft size={14} />
        ย้อนกลับ
      </button>

      <button
        type="button"
        onclick={retry}
        class="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold hover:bg-[var(--raised)] transition-colors"
      >
        <RefreshCw size={14} />
        ลองใหม่อีกครั้ง
      </button>
    </div>
  </div>
</section>
