<script lang="ts">
  import { page } from "$app/state";
  import { afterNavigate } from "$app/navigation";
  import { Menu, X } from "lucide-svelte";
  import { Button } from "$lib/components/ui/button";

  let menuOpen = $state(false);
  const links = [
    { href: "/", label: "Home" },
    { href: "/services/", label: "Services" },
    { href: "/infrastructure/", label: "Infrastructure" },
    { href: "/topology/", label: "Live Topology" },
    { href: "/contact/", label: "Contact" },
  ];

  function isActivePath(currentPath: string, href: string): boolean {
    const normCurrent = currentPath === "/" ? "/" : currentPath.replace(/\/+$/, "");
    const normHref = href === "/" ? "/" : href.replace(/\/+$/, "");
    return normCurrent === normHref;
  }

  afterNavigate(() => {
    menuOpen = false;
  });
</script>

<a class="skip-link" href="#main">Skip to content</a>

<header class="sticky top-0 z-40">
  <div class="container nav-inner">
    <a href="/" class="brand" aria-label="CSNIS Home">
      <img
        src="/logocs.png"
        alt="CS KMITL Logo"
        loading="lazy"
        decoding="async"
        class="brand-logo"
      />

      <span>
        <strong
          >CSNIS
          <span class="brand-dot">.</span>
        </strong>

        <small>Network Infrastructure</small>
      </span>
    </a>

    <nav class:open={menuOpen} id="main-nav" aria-label="Main navigation">
      {#each links as link (link.href)}
        <a
          href={link.href}
          aria-current={isActivePath(page.url.pathname, link.href) ? "page" : undefined}
        >
          {link.label}
        </a>
      {/each}
    </nav>

    <Button
      variant="ghost"
      class="mobile-menu"
      aria-label={menuOpen ? "Close navigation" : "Open navigation"}
      aria-expanded={menuOpen}
      aria-controls="main-nav"
      onclick={() => (menuOpen = !menuOpen)}
    >
      {#if menuOpen}
        <X />
      {:else}
        <Menu />
      {/if}
    </Button>
  </div>
</header>

<style>
  header {
    background: var(--card);
    border-bottom: 1px solid var(--border);
    position: sticky;
    top: 0;
    z-index: 40;
  }
  .nav-inner {
    min-height: 86px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 11px;
    flex-shrink: 0;
  }
  .brand-logo {
    width: 43px;
    height: 43px;
    object-fit: contain;
    flex-shrink: 0;
  }
  .brand strong {
    font-size: 1.3rem;
    letter-spacing: -0.04em;
  }
  .brand-dot {
    color: var(--accent-ink);
  }
  .brand small {
    display: block;
    font-size: 0.7rem;
    color: var(--muted-foreground);
    line-height: 1.5;
  }
  nav {
    display: flex;
    align-items: center;
    gap: 26px;
  }
  nav a {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--muted-foreground);
    padding-block: 31px;
    border-bottom: 2px solid transparent;
    transition: color 150ms ease, border-color 150ms ease;
    white-space: nowrap;
  }
  nav a:hover,
  nav a[aria-current] {
    color: var(--accent-ink);
  }
  nav a[aria-current] {
    border-bottom-color: var(--accent-ink);
  }
  :global(.mobile-menu) {
    display: none;
  }
  .skip-link {
    position: fixed;
    top: -100px;
    left: 20px;
    z-index: 100;
    padding: 12px;
    background: var(--card);
    color: var(--card-foreground);
  }
  .skip-link:focus {
    top: 12px;
  }
  @media (max-width: 1050px) {
    nav {
      gap: 17px;
    }
  }
  @media (max-width: 760px) {
    .nav-inner {
      min-height: 74px;
    }
    :global(.mobile-menu) {
      display: inline-flex;
    }
    nav {
      display: none;
      position: absolute;
      top: 74px;
      left: 0;
      right: 0;
      background: var(--card);
      padding: 16px 24px;
      border-bottom: 1px solid var(--border);
      box-shadow: 0 10px 25px -10px color-mix(in oklch, var(--foreground) 12%, transparent);
    }
    nav.open {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 4px;
    }
    nav a {
      padding: 12px;
      border: 0;
    }
    nav a[aria-current] {
      background: var(--accent-surface);
      border-radius: 8px;
    }
  }
</style>
