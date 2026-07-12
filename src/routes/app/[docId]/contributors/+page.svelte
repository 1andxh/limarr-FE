<script lang="ts">
  import ContributorRow from '$components/contributors/ContributorRow.svelte';

  let { data, form } = $props();
</script>

<div class="panel">
  <div class="panel-heading">
    <h1>Contributors</h1>
    <form class="invite-form" method="POST" action="?/invite">
      <input name="email" type="email" placeholder="name@example.com" required />
      <button class="btn primary" type="submit">Invite</button>
    </form>
  </div>
  {#if form?.error}<p class="form-error">{form.error}</p>{/if}
  <div class="contrib-table">
    <div class="ct-row head">
      <div style="width: 32px"></div>
      <div class="ct-name">Name</div>
      <div class="ct-email">Email</div>
      <div style="width: 140px; font-size: 10px">Proposals</div>
      <div style="width: 80px; font-size: 10px">Status</div>
      <div style="width: 80px"></div>
    </div>
    {#each data.contributors as contributor (contributor.id)}
      <ContributorRow {contributor} />
    {/each}
  </div>
  <div
    style="margin-top: 20px; background: var(--bg-elevated); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 16px 20px"
  >
    <div
      style="font-family: var(--font-sans); font-size: 13px; font-weight: 700; margin-bottom: 4px; color: var(--ink)"
    >
      Contributor permissions
    </div>
    <div style="font-size: 13px; color: var(--ink-muted); line-height: 1.6">
      Contributors can <strong>propose changes</strong> but cannot publish versions directly. All proposals
      require your explicit acceptance before they are merged into the draft. You can revoke access at
      any time.
    </div>
  </div>
</div>
