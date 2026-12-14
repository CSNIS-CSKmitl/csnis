<script lang="ts">
  import { MapPin, Network } from "lucide-svelte";
  import { contact } from "$lib/data/contact";
</script>

<section class="overflow-hidden rounded-2xl border border-border bg-card">
  <div class="grid md:grid-cols-[1fr_1.2fr]">
    <div class="bg-foreground p-8 text-background md:p-12">
      <div class="mb-7 grid size-14 place-items-center rounded-xl bg-background/10">
        <Network size={28} />
      </div>

      <h2>
        CSNIS
        <br />
        Network Infrastructure
      </h2>

      <p class="mt-5 text-background/75">ทีมดูแลระบบเครือข่ายและโครงสร้างพื้นฐาน</p>
    </div>

    <div class="flex flex-col justify-center p-8 md:p-12">
      <div class="eyebrow">Visit our team</div>

      <div class="mb-5 icon-box">
        <MapPin size={26} />
      </div>

      <p class="mb-3 text-sm text-muted-foreground">ติดต่อได้ที่</p>

      <h2>{contact.location}</h2>
    </div>
  </div>
</section>
