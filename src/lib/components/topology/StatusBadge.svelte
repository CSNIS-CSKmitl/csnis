<script lang="ts">
  import type { DeviceStatus } from '$lib/monitoring/types';
  let { status }: {
      status: DeviceStatus;
  } = $props();
</script>

<span class="status" class:offline={status==='offline'}>
  <span class="dot"></span>
  {status==='online'?'Online':'Offline'}</span>

<style>
  .status {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--success);
    background: color-mix(in oklch, var(--success) 12%, transparent);
    border: 1px solid color-mix(in oklch, var(--success) 28%, transparent);
    padding: 3px 9px;
    border-radius: 6px;
    font-size: .75rem;
    font-weight: 500;
    white-space: nowrap;
  }
  .dot {
    width: 6px;
    height: 6px;
    background: currentColor;
    border-radius: 50%;
  }
  .offline {
    color: var(--destructive);
    background: color-mix(in oklch, var(--destructive) 12%, transparent);
    border-color: color-mix(in oklch, var(--destructive) 28%, transparent);
  }
</style>
