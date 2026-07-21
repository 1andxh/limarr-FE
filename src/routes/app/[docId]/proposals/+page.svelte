<script lang="ts">
  import ProposalCard from '$components/proposals/ProposalCard.svelte';

  let { data, form } = $props();

  const currentUserId = $derived(data.user?.id ?? data.document.ownerId);
</script>

<div class="panel">
  <div class="panel-heading">
    <h1>Proposals</h1>
    <span>{data.proposals.filter((proposal) => proposal.status === 'open').length} open</span>
  </div>
  {#if currentUserId !== data.document.ownerId}
    <form method="POST" action="?/create" class="form-stack" style="margin-bottom: 24px">
      <div class="field">
        <label for="title">Title</label>
        <input id="title" name="title" required />
      </div>
      <div class="field">
        <label for="description">Description</label>
        <input id="description" name="description" placeholder="Optional summary" />
      </div>
      <div class="field">
        <label for="content">Proposed content</label>
        <textarea id="content" name="content" rows="6" required></textarea>
      </div>
      {#if form?.error}<p class="form-error">{form.error}</p>{/if}
      <button class="btn primary" type="submit">Submit proposal</button>
    </form>
  {/if}
  <div class="proposals-list">
    {#each data.proposals as proposal (proposal.id)}
      <ProposalCard
        {proposal}
        docId={data.document.id}
        ownerId={data.document.ownerId}
        {currentUserId}
      />
    {/each}
  </div>
</div>
