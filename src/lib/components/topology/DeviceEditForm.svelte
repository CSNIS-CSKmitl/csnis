<script lang="ts">
  import { Check, Trash2 } from "lucide-svelte";
  import type { DeviceKind } from "#lib/monitoring/types";

  let {
    editName = $bindable(""),
    editIp = $bindable(""),
    editLocation = $bindable(""),
    editKind = $bindable<DeviceKind>("switch"),
    editWidth = $bindable(158),
    editHeight = $bindable(100),
    onsave,
    oncancel,
    ondelete,
  }: {
    editName: string;
    editIp: string;
    editLocation: string;
    editKind: DeviceKind;
    editWidth: number;
    editHeight: number;
    onsave: () => void;
    oncancel: () => void;
    ondelete: () => void;
  } = $props();
</script>

<form
  onsubmit={(e) => {
    e.preventDefault();
    onsave();
  }}
  class="space-y-3 mt-2"
>
  <div>
    <label
      for="edit-dev-name"
      class="text-[11px] font-medium text-muted-foreground block mb-0.5"
    >
      Device Name
    </label>
    <input
      id="edit-dev-name"
      type="text"
      bind:value={editName}
      class="w-full px-2.5 py-1.5 border border-input bg-background text-foreground rounded text-xs outline-none focus:border-ring"
      required
    />
  </div>

  <div>
    <label
      for="edit-dev-ip"
      class="text-[11px] font-medium text-muted-foreground block mb-0.5"
    >
      IP Address / Host (Optional for L2 Bridges)
    </label>
    <input
      id="edit-dev-ip"
      type="text"
      bind:value={editIp}
      placeholder="e.g. 192.168.1.1 or leave blank for L2 Bridge"
      class="w-full px-2.5 py-1.5 border border-input bg-background text-foreground rounded text-xs font-mono outline-none focus:border-ring"
    />
  </div>

  <div>
    <label
      for="edit-dev-loc"
      class="text-[11px] font-medium text-muted-foreground block mb-0.5"
    >
      Location / Notes
    </label>
    <input
      id="edit-dev-loc"
      type="text"
      bind:value={editLocation}
      class="w-full px-2.5 py-1.5 border border-input bg-background text-foreground rounded text-xs outline-none focus:border-ring"
    />
  </div>

  <div>
    <label
      for="edit-dev-kind"
      class="text-[11px] font-medium text-muted-foreground block mb-0.5"
    >
      Device Type (Kind)
    </label>
    <select
      id="edit-dev-kind"
      bind:value={editKind}
      class="w-full px-2.5 py-1.5 border border-input bg-background text-foreground rounded text-xs outline-none focus:border-ring"
    >
      <option value="firewall">Firewall (e.g. OPNsense)</option>
      <option value="switch">Switch (e.g. D-Link)</option>
      <option value="core">Core / Bridge (e.g. vmbr0/vmbr1)</option>
      <option value="wireless">Wireless (Access Point)</option>
      <option value="router">Router / Gateway</option>
      <option value="server">Server / VM Host</option>
    </select>
  </div>

  <div class="grid grid-cols-2 gap-2">
    <div>
      <label
        for="edit-dev-w"
        class="text-[11px] font-medium text-muted-foreground block mb-0.5"
      >
        Width (px)
      </label>
      <input
        id="edit-dev-w"
        type="number"
        min="120"
        max="320"
        bind:value={editWidth}
        class="w-full px-2.5 py-1.5 border border-input bg-background text-foreground rounded text-xs outline-none focus:border-ring"
      />
    </div>
    <div>
      <label
        for="edit-dev-h"
        class="text-[11px] font-medium text-muted-foreground block mb-0.5"
      >
        Height (px)
      </label>
      <input
        id="edit-dev-h"
        type="number"
        min="40"
        max="260"
        bind:value={editHeight}
        class="w-full px-2.5 py-1.5 border border-input bg-background text-foreground rounded text-xs outline-none focus:border-ring"
      />
    </div>
  </div>

  <div class="flex items-center justify-between pt-2">
    <button
      type="button"
      onclick={ondelete}
      class="text-xs text-destructive hover:text-destructive/80 flex items-center gap-1 font-medium"
    >
      <Trash2 size={13} />
      Delete
    </button>
    <div class="flex items-center gap-2">
      <button
        type="button"
        onclick={oncancel}
        class="px-2.5 py-1 bg-secondary text-secondary-foreground rounded text-xs hover:bg-muted"
      >
        Cancel
      </button>
      <button
        type="submit"
        class="px-3 py-1 bg-primary text-primary-foreground rounded text-xs font-medium hover:bg-primary/90 flex items-center gap-1"
      >
        <Check size={13} />
        Save
      </button>
    </div>
  </div>
</form>
