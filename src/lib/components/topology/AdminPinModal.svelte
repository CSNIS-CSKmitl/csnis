<script lang="ts">
  import { Lock, Unlock, X, KeyRound, AlertCircle } from 'lucide-svelte';
  import { extractErrorMessage } from '#lib/error';

  let { open = $bindable(false), onsuccess }: { open: boolean; onsuccess: () => void } = $props();

  let pin = $state('');
  let error = $state('');
  let loading = $state(false);

  async function handleAuthenticate(e: Event) {
    e.preventDefault();
    if (!pin.trim()) {
      error = 'กรุณากรอก Admin PIN';
      return;
    }

    loading = true;
    error = '';

    try {
      const res = await fetch('/api/monitoring/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pin.trim() })
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data?.success) {
        onsuccess();
        open = false;
        pin = '';
      } else {
        error = extractErrorMessage(data, 'Admin PIN ไม่ถูกต้อง');
      }
    } catch {
      error = 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์เพื่อตรวจสอบ PIN ได้';
    } finally {
      loading = false;
    }
  }

  function close() {
    open = false;
    pin = '';
    error = '';
  }
</script>

{#if open}
  <div class="modal-backdrop" data-no-press onclick={close} onkeydown={(e) => e.key === 'Escape' && close()} role="button" tabindex="-1" aria-label="Close modal background">
    <div class="modal-card" onclick={(e) => e.stopPropagation()} onkeydown={(e) => e.stopPropagation()} role="dialog" aria-modal="true" tabindex="0">

      <div class="modal-header">
        <div class="flex items-center gap-2 font-semibold text-card-foreground text-base">
          <div class="rounded-full bg-accent p-2 text-accent-foreground">
            <KeyRound size={20} />
          </div>
          <span>ปลดล็อก Admin Edit Mode</span>
        </div>
        <button class="close-btn" onclick={close} aria-label="Close dialog">
          <X size={18} />
        </button>
      </div>

      <form onsubmit={handleAuthenticate} class="modal-body">
        <p class="text-xs text-muted-foreground mb-4">
          กรอก Admin PIN เพื่อปลดล็อกโหมดแก้ไขแผนผังเครือข่าย (ลากวาง Node, เพิ่ม/แก้ไข IP อุปกรณ์)
        </p>

        {#if error}
          <div class="error-box">
            <AlertCircle size={16} class="shrink-0" />
            <span>{error}</span>
          </div>
        {/if}

        <div class="form-group">
          <label for="admin-pin-input" class="text-xs font-medium text-foreground mb-1 block">Admin PIN</label>
          <input
            id="admin-pin-input"
            type="password"
            bind:value={pin}
            placeholder="ป้อนรหัส PIN (เริ่มต้น: 1234)"
            class="input-field"
            autocomplete="current-password"
            required
          />
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-cancel" onclick={close}>ยกเลิก</button>
          <button type="submit" class="btn-submit" disabled={loading}>
            {#if loading}
              กำลังตรวจสอบ…
            {:else}
              <Unlock size={16} />
              ปลดล็อก Edit Mode
            {/if}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 999;
    background: color-mix(in oklch, var(--foreground) 55%, transparent);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }

  .modal-card {
    background: var(--card);
    color: var(--card-foreground);
    border: 1px solid var(--border);
    border-radius: 12px;
    box-shadow: 0 20px 25px -5px color-mix(in oklch, var(--foreground) 15%, transparent);
    width: 100%;
    max-width: 420px;
    overflow: hidden;
    animation: popIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes popIn {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid var(--border);
  }

  .close-btn {
    background: none;
    border: none;
    color: var(--muted-foreground);
    cursor: pointer;
    padding: 4px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;
  }
  .close-btn:hover {
    background: var(--muted);
    color: var(--foreground);
  }

  .modal-body {
    padding: 20px;
  }

  .error-box {
    display: flex;
    align-items: center;
    gap: 8px;
    background: color-mix(in oklch, var(--destructive) 10%, transparent);
    border: 1px solid color-mix(in oklch, var(--destructive) 30%, transparent);
    color: var(--destructive);
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 13px;
    margin-bottom: 14px;
  }

  .form-group {
    margin-bottom: 20px;
  }

  .input-field {
    width: 100%;
    padding: 10px 14px;
    background: var(--background);
    color: var(--foreground);
    border: 1px solid var(--input);
    border-radius: 8px;
    font-size: 14px;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .input-field:focus {
    border-color: var(--ring);
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--ring) 20%, transparent);
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }

  .btn-cancel {
    background: var(--secondary);
    color: var(--secondary-foreground);
    border: none;
    padding: 9px 16px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.15s;
  }
  .btn-cancel:hover {
    background: var(--muted);
  }

  .btn-submit {
    background: var(--primary);
    color: var(--primary-foreground);
    border: none;
    padding: 9px 18px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: background 0.15s;
  }
  .btn-submit:hover {
    background: var(--accent-ink);
  }
  .btn-submit:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
</style>
