<script lang="ts">
  import { page } from '$app/stores';
</script>

<main class="error-page">
  <div>
    <p>{$page.status}</p>
    <h1>{$page.error?.message ?? 'Something went wrong'}</h1>
    <a class="btn primary shell-link" href="/">Go home</a>
  </div>
</main>
