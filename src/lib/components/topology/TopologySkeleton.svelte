<div class="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading network topology">
  <div class="metric-grid">
    {#each [1, 2, 3, 4] as _}
      <div class="metric panel space-y-3">
        <div class="h-3.5 w-24 rounded bg-muted"></div>
        <div class="h-8 w-16 rounded bg-muted"></div>
        <div class="h-3 w-32 rounded bg-muted/70"></div>
      </div>
    {/each}
  </div>

  <div class="grid gap-[22px] lg:grid-cols-[minmax(0,1fr)_330px]">
    <div class="panel p-6 space-y-4">
      <div class="flex items-center justify-between border-b border-border pb-4">
        <div class="space-y-2">
          <div class="h-4 w-32 rounded bg-muted"></div>
          <div class="h-3 w-52 rounded bg-muted/70"></div>
        </div>
        <div class="h-7 w-28 rounded bg-muted"></div>
      </div>
      <div class="h-[420px] w-full rounded-xl bg-muted/70"></div>
    </div>

    <aside class="space-y-5">
      <div class="panel p-6 space-y-3">
        <div class="h-3.5 w-32 rounded bg-muted"></div>
        <div class="h-5 w-40 rounded bg-muted"></div>
        <div class="h-3 w-full rounded bg-muted/70"></div>
        <div class="h-3 w-3/4 rounded bg-muted/70"></div>
        <div class="h-9 w-full rounded-lg bg-muted mt-4"></div>
      </div>
      <div class="panel p-6 space-y-3">
        <div class="h-3.5 w-28 rounded bg-muted"></div>
        <div class="h-3 w-full rounded bg-muted/70"></div>
        <div class="h-3 w-5/6 rounded bg-muted/70"></div>
      </div>
    </aside>
  </div>
</div>
