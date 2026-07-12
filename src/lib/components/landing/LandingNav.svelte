<script lang="ts">
  import ThemeToggle from '$components/ui/ThemeToggle.svelte';
</script>

<nav class="lp-nav">
  <a class="lp-brand shell-link" href="/">Limarr</a>
  <div class="lp-nav-links">
    <a class="shell-link" href="/read">Read</a>
    <a class="shell-link" href="/login">Log in</a>
    <ThemeToggle />
  </div>
</nav>
