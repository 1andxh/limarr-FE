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
    {#if form?.accepted}
      <h1>You're in</h1>
      <p>You're now a contributor on this document.</p>
      <a class="btn primary" href={`/app/${form.documentId}`}>Go to document →</a>
    {:else if data.error}
      <h1>Invitation unavailable</h1>
      <p>{data.error}</p>
      <p class="auth-alt-link"><a href="/app">Back to workspace →</a></p>
    {:else if data.invite}
      <h1>You've been invited</h1>
      <p>
        <strong>{data.invite.inviterName}</strong> invited you to contribute to
        <strong>&ldquo;{data.invite.documentTitle}&rdquo;</strong>.
      </p>
      <form class="form-stack" method="POST" action="?/accept">
        <input type="hidden" name="token" value={data.token} />
        <input type="hidden" name="documentId" value={data.invite.documentId} />
        {#if form?.error}<p class="form-error" role="alert">{form.error}</p>{/if}
        <button class="btn primary" type="submit">Accept invitation</button>
      </form>
    {/if}
  </section>
</main>
