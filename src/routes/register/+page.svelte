<script lang="ts">
  import AuthShell from '$components/home/AuthShell.svelte';
  let { data, form } = $props();
</script>

<svelte:head><title>Create an account · Limarr</title></svelte:head>

<AuthShell signedIn={!!data.user}>
  {#if form?.needsVerification}
    <h1>Check your email</h1>
    <p>
      We sent a verification link to <strong>{form.email}</strong>. Confirm it to activate your
      account, then log in.
    </p>
    <a class="pp-btn is-dark is-wide" href="/login">Go to log in</a>
  {:else}
    <h1>Create an account</h1>
    <p>Start your Limarr workspace. It's free.</p>
    <form class="pp-form" method="POST">
      <div class="pp-field">
        <label for="name">Name</label><input id="name" name="name" autocomplete="name" required />
      </div>
      <div class="pp-field">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" autocomplete="email" required />
      </div>
      <div class="pp-field">
        <label for="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autocomplete="new-password"
          minlength="8"
          required
        />
      </div>
      {#if form?.error}<p class="pp-error" role="alert">{form.error}</p>{/if}
      <button class="pp-btn is-dark" type="submit">Create account</button>
    </form>
    <div class="pp-or">or</div>
    <a class="pp-btn is-wide" href={data.googleLoginUrl}
      ><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"
        ><path
          fill="#4285F4"
          d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"
        /><path
          fill="#34A853"
          d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"
        /><path
          fill="#FBBC05"
          d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z"
        /><path
          fill="#EA4335"
          d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"
        /></svg
      > Continue with Google</a
    >
    <p class="pp-alt">Already have an account? <a href="/login">Log in</a></p>
  {/if}
</AuthShell>
