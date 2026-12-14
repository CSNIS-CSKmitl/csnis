<div
  class="rounded-2xl border border-border bg-muted/60 p-6 sm:p-8"
  aria-busy="true"
  aria-label="กำลังโหลดผังโครงสร้างการบริหาร"
>
  <div class="flex flex-col items-center gap-6 animate-pulse">
    <!-- Root Node Skeleton -->
    <div class="w-full max-w-[360px] rounded-2xl border border-border bg-card p-5 space-y-3">
      <div class="flex justify-between">
        <div class="h-4 w-28 rounded-full bg-muted"></div>
        <div class="h-4 w-16 rounded-full bg-muted"></div>
      </div>
      <div class="flex items-center gap-3 pt-1">
        <div class="size-11 rounded-xl bg-muted shrink-0"></div>
        <div class="flex-1 space-y-2">
          <div class="h-4 w-3/4 rounded bg-muted"></div>
          <div class="h-3 w-1/2 rounded bg-muted"></div>
        </div>
      </div>
      <div class="h-3 w-full rounded bg-muted/70 pt-2"></div>
    </div>

    <div class="h-6 w-0.5 bg-border"></div>

    <!-- 3 Division Skeletons -->
    <div class="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {#each [1, 2, 3] as _}
        <div class="rounded-2xl border border-border bg-card p-4 space-y-3">
          <div class="flex justify-between">
            <div class="h-4 w-20 rounded-full bg-muted"></div>
            <div class="h-3 w-14 rounded bg-muted"></div>
          </div>
          <div class="flex items-center gap-2.5">
            <div class="size-9 rounded-lg bg-muted shrink-0"></div>
            <div class="flex-1 space-y-1.5">
              <div class="h-3.5 w-3/4 rounded bg-muted"></div>
              <div class="h-3 w-1/2 rounded bg-muted"></div>
            </div>
          </div>
          <div class="flex gap-1.5 pt-2 border-t border-border">
            <div class="h-4 w-14 rounded bg-muted/70"></div>
            <div class="h-4 w-16 rounded bg-muted/70"></div>
          </div>
        </div>
      {/each}
    </div>
  </div>
</div>
