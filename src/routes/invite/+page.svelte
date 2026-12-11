<script lang="ts">
  import AuthShell from '$components/home/AuthShell.svelte';
  let { data, form } = $props();
</script>

<svelte:head><title>Invitation · Limarr</title></svelte:head>

<AuthShell signedIn={!!data.user}>
  {#if form?.accepted}
    <h1>You're in</h1>
    <p>You're now a contributor on this document.</p>
    <a class="pp-btn is-dark is-wide" href={`/app/${form.documentId}`}>Go to the document</a>
  {:else if data.error}
    <h1>Invitation unavailable</h1>
    <p class="pp-error" role="alert">{data.error}</p>
    <p class="pp-alt"><a href="/app">Back to your workspace</a></p>
  {:else if data.invite}
    <h1>You've been invited</h1>
    <p>
      <strong>{data.invite.inviterName}</strong> invited you to contribute to
      <strong>&ldquo;{data.invite.documentTitle}&rdquo;</strong>. You'll be able to read the draft
      and propose changes.
    </p>
    <form class="pp-form" method="POST" action="?/accept">
      <input type="hidden" name="token" value={data.token} />
      <input type="hidden" name="documentId" value={data.invite.documentId} />
      {#if form?.error}<p class="pp-error" role="alert">{form.error}</p>{/if}
      <button class="pp-btn is-dark" type="submit">Accept invitation</button>
    </form>
  {/if}
</AuthShell>
