<script lang="ts">
  import AuthShell from '$components/home/AuthShell.svelte';
  let { data, form } = $props();
</script>

<svelte:head><title>Reset your password · Limarr</title></svelte:head>

<AuthShell signedIn={!!data.user}>
  {#if form?.success}
    <h1>Password updated</h1>
    <p>Your password has been reset. You can log in with it now.</p>
    <a class="pp-btn is-dark is-wide" href="/login">Go to log in</a>
  {:else if form?.token ?? data.token}
    <h1>Reset your password</h1>
    <p>Choose a new password for your account.</p>
    <form class="pp-form" method="POST">
      <input type="hidden" name="token" value={form?.token ?? data.token} />
      <div class="pp-field">
        <label for="password">New password</label>
        <input
          id="password"
          name="password"
          type="password"
          autocomplete="new-password"
          minlength="8"
          required
        />
      </div>
      <div class="pp-field">
        <label for="confirmPassword">Confirm password</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autocomplete="new-password"
          minlength="8"
          required
        />
      </div>
      {#if form?.error}<p class="pp-error" role="alert">{form.error}</p>{/if}
      <button class="pp-btn is-dark" type="submit">Reset password</button>
    </form>
  {:else}
    <h1>Reset link unavailable</h1>
    <p class="pp-error" role="alert">{form?.error ?? data.error}</p>
    <p class="pp-alt"><a href="/login">Back to log in</a></p>
  {/if}
</AuthShell>
