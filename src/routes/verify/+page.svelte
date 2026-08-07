<script lang="ts">
  let { data } = $props();
</script>

<main class="auth-page">
  <div class="auth-brand-panel">
    <a class="auth-brand-logo" href="/">Limarr</a>
    <div class="auth-brand-copy">
      <p class="auth-brand-kicker">Collaborative publishing for careful writers</p>
      <p class="auth-brand-quote">"A draft is not unlike a dream. It keeps arranging itself."</p>
    </div>
  </div>
  <section class="auth-panel">
    {#if data.verified}
      <h1>Email verified</h1>
      <p>Your account is active. You can log in now.</p>
      <a class="btn primary" href="/login">Go to log in →</a>
    {:else}
      <h1>Verification unavailable</h1>
      <p>{data.error}</p>
      <p class="auth-alt-link"><a href="/login">Back to log in →</a></p>
    {/if}
  </section>
</main>
