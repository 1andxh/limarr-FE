<script lang="ts">
  let { data, form } = $props();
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
    {#if form?.success}
      <h1>Password updated</h1>
      <p>Your password has been reset. You can log in with it now.</p>
      <a class="btn primary" href="/login">Go to log in →</a>
    {:else if form?.token ?? data.token}
      <h1>Reset your password</h1>
      <p>Choose a new password for your account.</p>
      <form class="form-stack" method="POST">
        <input type="hidden" name="token" value={form?.token ?? data.token} />
        <div class="field">
          <label for="password">New password</label>
          <input id="password" name="password" type="password" minlength="8" required />
        </div>
        <div class="field">
          <label for="confirmPassword">Confirm password</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            minlength="8"
            required
          />
        </div>
        {#if form?.error}<p class="form-error" role="alert">{form.error}</p>{/if}
        <button class="btn primary" type="submit">Reset password</button>
      </form>
    {:else}
      <h1>Reset link unavailable</h1>
      <p>{form?.error ?? data.error}</p>
      <p class="auth-alt-link"><a href="/login">Back to log in →</a></p>
    {/if}
  </section>
</main>
