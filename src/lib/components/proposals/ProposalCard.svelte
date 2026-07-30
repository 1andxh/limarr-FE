<script lang="ts">
  import type { Comment, Proposal } from '$lib/types';
  import Icon from '$components/ui/Icon.svelte';
  import InlineDiff from './InlineDiff.svelte';
  import CommentThread from './CommentThread.svelte';

  let { proposal, docId, ownerId, currentUserId } = $props<{
    proposal: Proposal;
    docId: string;
    ownerId: string;
    currentUserId: string;
  }>();

  let diffExpanded = $state(false);
  let commentsExpanded = $state(false);
  let loading = $state(false);
  let comments = $state<Comment[] | null>(null);

  async function expandComments() {
    commentsExpanded = !commentsExpanded;
    if (commentsExpanded && comments === null) {
      loading = true;
      const res = await fetch(`/app/${docId}/proposals/${proposal.id}/comments`);
      const data = await res.json();
      comments = data.comments;
      loading = false;
    }
  }
</script>

<article class="proposal-card" id={proposal.id}>
  <div class={`proposal-icon ${proposal.status}`}>
    {#if proposal.status === 'open'}<Icon
        name="message"
        size={16}
      />{:else if proposal.status === 'merged'}<Icon name="check" size={16} />{:else}<Icon
        name="x"
        size={16}
      />{/if}
  </div>
  <div class="proposal-body">
    <div class="proposal-title">{proposal.title}</div>
    <div class="proposal-desc">{proposal.description}</div>
    <div class="proposal-footer">
      <span class="proposal-by">by {proposal.authorName} · {proposal.age}</span>
      <button class="link-button" type="button" onclick={() => (diffExpanded = !diffExpanded)}>
        +{proposal.additions} / -{proposal.deletions}
      </button>
      <button class="proposal-comment-toggle" type="button" onclick={expandComments}>
        <Icon name="message" size={13} />
        {proposal.commentCount}
        {#if proposal.resolvedCount}
          · {proposal.resolvedCount} resolved{/if}
      </button>
    </div>
    {#if diffExpanded}
      <InlineDiff lines={proposal.diff} />
    {/if}
    {#if commentsExpanded}
      {#if loading}
        <p>Loading discussion...</p>
      {:else if comments}
        <CommentThread bind:comments proposalId={proposal.id} {ownerId} {currentUserId} />
      {/if}
    {/if}
  </div>
  <div class="proposal-actions">
    {#if proposal.status === 'open' && currentUserId === ownerId}
      <form method="POST" action="?/accept">
        <input type="hidden" name="proposalId" value={proposal.id} />
        <button class="btn btn-accent" type="submit">Accept</button>
      </form>
      <form method="POST" action="?/reject">
        <input type="hidden" name="proposalId" value={proposal.id} />
        <button class="btn secondary btn-quiet" type="submit">Reject</button>
      </form>
    {:else}
      <span class="pill">{proposal.status}</span>
    {/if}
  </div>
</article>
