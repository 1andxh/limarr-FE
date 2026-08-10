<script lang="ts">
  import { enhance } from '$app/forms';
  import ProposalCard from '$components/proposals/ProposalCard.svelte';

  let { data, form } = $props();

  const currentUserId = $derived(data.user?.id ?? data.document.ownerId);
  let submitting = $state(false);
</script>

<div class="panel">
  <div class="panel-heading">
    <span style="margin-left: auto"
      >{data.proposals.filter((proposal) => proposal.status === 'open').length} open</span
    >
  </div>
  {#if currentUserId !== data.document.ownerId}
    <form
      method="POST"
      action="?/create"
      class="form-stack"
      style="margin-bottom: 24px"
      use:enhance={() => {
        submitting = true;
        return async ({ update }) => {
          submitting = false;
          await update();
        };
      }}
    >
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
      {#if form?.error}<p class="form-error" role="alert">{form.error}</p>{/if}
      <button class="btn primary" type="submit" disabled={submitting}>
        {submitting ? 'Submitting…' : 'Submit proposal'}
      </button>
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
    {:else}
      <p class="proposals-empty">
        No proposals yet — changes contributors propose will show up here.
      </p>
    {/each}
  </div>
</div>
