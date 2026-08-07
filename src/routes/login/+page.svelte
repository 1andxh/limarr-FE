<script lang="ts">
  let { data, form } = $props();
</script>

<main class="auth-page">
  <div class="auth-brand-panel">
    <a class="auth-brand-logo" href="/">Limarr</a>
    <div class="auth-brand-copy">
      <p class="auth-brand-kicker">Collaborative publishing for careful writers</p>
      <p class="auth-brand-quote">"Every dream has a room that changes when you look away."</p>
    </div>
  </div>
  <section class="auth-panel">
    <h1>Log in</h1>
    <p>Return to your writing workspace.</p>
    <form class="form-stack" method="POST" action="?/login">
      <input type="hidden" name="redirectTo" value={data.redirectTo ?? ''} />
      <div class="field">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" autocomplete="email" required />
      </div>
      <div class="field">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" minlength="8" required />
      </div>
      {#if form?.error}<p class="form-error" role="alert">{form.error}</p>{/if}
      <button class="btn primary" type="submit">Log in</button>
    </form>
    <div class="auth-divider">or</div>
    <a class="btn secondary auth-google-btn" href={data.googleLoginUrl}>Sign in with Google</a>
    <p class="auth-alt-link"><a href="/register">Create an account →</a></p>
  </section>
</main>
