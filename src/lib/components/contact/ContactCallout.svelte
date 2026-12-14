<script lang="ts">
  import { ArrowRight, MapPin } from 'lucide-svelte';
  import { Button } from '$lib/components/ui/button';
  import { contact } from '$lib/data/contact';
</script>

<div class="navy-callout">

  <div>

    <div class="eyebrow" style="color: var(--accent-ink)">Contact CSNIS</div>

    <h2>Let’s keep your team connected.</h2>

    <p class="flex items-center gap-2">

      <MapPin size={18} />
      ติดต่อได้ที่ {contact.location}
    </p>
  </div>

  <Button href="/contact/" class="h-12 bg-card px-5 text-card-foreground hover:bg-muted">
    Contact the team
    <ArrowRight size={16} />
  </Button>
</div>
