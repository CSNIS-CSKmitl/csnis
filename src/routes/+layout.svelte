<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';
  import { onNavigate } from '$app/navigation';
  import { fly } from 'svelte/transition';
  import { CheckCircle2, AlertCircle, Info, X } from 'lucide-svelte';
  import { AnnouncementCenter, SiteFooter, SiteHeader } from '#lib/components/layout';
  import { toasts, toast } from '#lib/toast';
  import { initGlobalUiFeedback } from '#lib/ui-feedback';
  import { LegalConsent } from '#lib/components/legal';
  let { children } = $props();

  $effect(() => initGlobalUiFeedback((msg) => toast.error(msg)));

  onNavigate((navigation) => {
    if (!document.startViewTransition) return;
    if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });
</script>

<SiteHeader />
<AnnouncementCenter />

<svelte:head>
  <meta name="author" content="เตชสิทธิ์ วาณิชภัทรกุล" />
  <meta name="creator" content="เตชสิทธิ์ วาณิชภัทรกุล" />
  <script type="application/ld+json">
    {`{"@context":"https://schema.org","@type":"Person","@id":"https://csnis.cskmitl.com/#techasit-vanitpattarakul","name":"เตชสิทธิ์ วาณิชภัทรกุล","alternateName":"Techasit Vanitpattarakul","url":"https://csnis.cskmitl.com/","sameAs":["https://github.com/techasit5415"],"worksFor":{"@type":"Organization","name":"CSNIS · CS KMITL"}}`}
  </script>
</svelte:head>

<!-- Top-Center Animated Toast Notifications -->
<div
  class="fixed top-4 left-1/2 -translate-x-1/2 z-[120] flex flex-col items-center gap-2 pointer-events-none w-[calc(100%-2rem)] max-w-md"
  aria-live="polite"
  aria-atomic="true"
>
  {#each $toasts as item (item.id)}
    <div
      transition:fly={{ y: -24, duration: 220 }}
      role={item.type === 'error' ? 'alert' : 'status'}
      class="pointer-events-auto flex items-center gap-2.5 w-full rounded-xl border px-4 py-3 text-xs font-medium shadow-lg backdrop-blur-md {item.type === 'success'
        ? 'border-emerald-200 bg-card/95 text-emerald-900 dark:border-emerald-900 dark:text-emerald-200'
        : item.type === 'error'
          ? 'border-red-200 bg-card/95 text-red-900 dark:border-red-900 dark:text-red-200'
          : 'border-border bg-card/95 text-card-foreground'}"
    >
      {#if item.type === 'success'}
        <CheckCircle2 size={16} class="shrink-0 text-emerald-600" />
      {:else if item.type === 'error'}
        <AlertCircle size={16} class="shrink-0 text-red-600" />
      {:else}
        <Info size={16} class="shrink-0 text-blue-600" />
      {/if}

      <span class="flex-1 leading-snug">{item.message}</span>

      <button
        type="button"
        onclick={() => toast.dismiss(item.id)}
        class="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </div>
  {/each}
</div>

<main id="main" tabindex="-1" class="min-h-[calc(100vh-240px)]">
  {#key page.url.pathname}
    <div class="animate-page-enter">
      {@render children()}
    </div>
  {/key}
</main>

<SiteFooter />
<LegalConsent enabled={false} />
