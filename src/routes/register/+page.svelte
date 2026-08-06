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
    {#if form?.needsVerification}
      <h1>Check your email</h1>
      <p>
        We sent a verification link to <strong>{form.email}</strong>. Confirm it to activate your
        account, then log in.
      </p>
      <p class="auth-alt-link"><a href="/login">Go to log in →</a></p>
    {:else}
      <h1>Create account</h1>
      <p>Start your Limarr workspace.</p>
      <form class="form-stack" method="POST">
        <div class="field">
          <label for="name">Name</label><input id="name" name="name" required />
        </div>
        <div class="field">
          <label for="email">Email</label>
          <input id="email" name="email" type="email" required />
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input id="password" name="password" type="password" minlength="8" required />
        </div>
        {#if form?.error}<p class="form-error" role="alert">{form.error}</p>{/if}
        <button class="btn primary" type="submit">Register</button>
      </form>
      <div class="auth-divider">or</div>
      <a class="btn secondary auth-google-btn" href={data.googleLoginUrl}>Sign in with Google</a>
      <p class="auth-alt-link"><a href="/login">Log in instead →</a></p>
    {/if}
  </section>
</main>
