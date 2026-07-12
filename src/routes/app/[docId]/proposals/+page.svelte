<script lang="ts">
  import ProposalCard from '$components/proposals/ProposalCard.svelte';

  let { data } = $props();
</script>

<div class="panel">
  <div class="panel-heading">
    <h1>Proposals</h1>
    <span>{data.proposals.filter((proposal) => proposal.status === 'open').length} open</span>
  </div>
  <div class="proposals-list">
    {#each data.proposals as proposal (proposal.id)}
      <ProposalCard
        {proposal}
        ownerId={data.document.ownerId}
        currentUserId={data.user?.id ?? data.document.ownerId}
      />
    {/each}
  </div>
</div>
