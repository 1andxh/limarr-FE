<script lang="ts">
  import AuthShell from '$components/home/AuthShell.svelte';
  let { data } = $props();
</script>

<svelte:head><title>Verify your email · Limarr</title></svelte:head>

<AuthShell signedIn={!!data.user}>
  {#if data.verified}
    <h1>Email verified</h1>
    <p>Your account is active. You can log in now.</p>
    <a class="pp-btn is-dark is-wide" href="/login">Go to log in</a>
  {:else}
    <h1>Verification unavailable</h1>
    <p class="pp-error" role="alert">{data.error}</p>
    <p class="pp-alt"><a href="/login">Back to log in</a></p>
  {/if}
</AuthShell>
