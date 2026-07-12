<script lang="ts">
  let { form } = $props();
</script>

<main class="auth-page">
  <section class="auth-panel">
    <h1>Log in</h1>
    <p>Return to your writing workspace.</p>
    <form class="form-stack" method="POST" action="?/login">
      <div class="field">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" autocomplete="email" required />
      </div>
      <div class="field">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" minlength="8" required />
      </div>
      {#if form?.error}<p class="form-error">{form.error}</p>{/if}
      <button class="btn primary" type="submit">Log in</button>
    </form>
    <p><a href="/register">Create an account</a></p>
  </section>
</main>
