<script lang="ts">
  import ThemeToggle from '$components/ui/ThemeToggle.svelte';
</script>

<nav class="rd-nav">
  <a class="rd-brand shell-link" href="/">Limarr</a>
  <div class="rd-nav-links">
    <a class="shell-link" href="/read">Discover</a>
    <a class="shell-link" href="/app">Workspace</a>
    <ThemeToggle />
  </div>
</nav>
