<script lang="ts">
  import { onMount } from 'svelte';
  import ThemeToggle from '$components/ui/ThemeToggle.svelte';

  let { signedIn = false }: { signedIn?: boolean } = $props();
  let scrolled = $state(false);

  onMount(() => {
    const onScroll = () => (scrolled = window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  });
</script>

<header class="pp-nav" class:is-scrolled={scrolled}>
  <div class="pp-wrap pp-nav-in">
    <a class="pp-brand" href="/">Limarr</a>
    <nav class="pp-nav-links" aria-label="Main">
      <a href="/read">Read</a>
      {#if signedIn}
        <a class="pp-btn is-dark is-small" href="/app">Workspace</a>
      {:else}
        <a href="/login">Log in</a>
        <a class="pp-btn is-dark is-small" href="/register">Start writing</a>
      {/if}
      <ThemeToggle />
    </nav>
  </div>
</header>
