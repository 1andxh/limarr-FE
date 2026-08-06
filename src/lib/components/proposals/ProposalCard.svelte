<script lang="ts">
  import { enhance } from '$app/forms';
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
  let deciding = $state(false);

  function withPending() {
    deciding = true;
    return async ({ update }: { update: () => Promise<void> }) => {
      await update();
      deciding = false;
    };
  }

  const isOwnerReview = $derived(proposal.status === 'open' && currentUserId === ownerId);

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
        name="edit"
        size={16}
      />{:else if proposal.status === 'merged'}<Icon name="git-merge" size={16} />{:else}<Icon
        name="minus"
        size={16}
      />{/if}
  </div>
  <div class="proposal-body">
    <div class="proposal-title">{proposal.title}</div>
    <div class="proposal-desc">{proposal.description}</div>
    <div class="proposal-footer">
      <span class="proposal-by">by {proposal.authorName} · {proposal.age}</span>
      <button class="proposal-diff" type="button" onclick={() => (diffExpanded = !diffExpanded)}>
        <span class="diff-add">+{proposal.additions}</span>
        <span class="diff-sep">/</span>
        <span class="diff-del">-{proposal.deletions}</span>
      </button>
      {#if isOwnerReview}
        <button class="proposal-comment-toggle" type="button" onclick={expandComments}>
          <Icon name="message" size={13} />
          {proposal.commentCount}
          {#if proposal.resolvedCount}
            · {proposal.resolvedCount} resolved{/if}
        </button>
      {/if}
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
    {#if isOwnerReview}
      <form method="POST" action="?/accept" use:enhance={withPending}>
        <input type="hidden" name="proposalId" value={proposal.id} />
        <button class="btn-proposal btn-proposal-accept" type="submit" disabled={deciding}>
          {deciding ? 'Working…' : 'Accept'}
        </button>
      </form>
      <form method="POST" action="?/reject" use:enhance={withPending}>
        <input type="hidden" name="proposalId" value={proposal.id} />
        <button class="btn-proposal btn-proposal-reject" type="submit" disabled={deciding}>
          {deciding ? 'Working…' : 'Reject'}
        </button>
      </form>
    {:else}
      <span class={`pill pill-${proposal.status}`}>{proposal.status}</span>
      <button class="proposal-comment-toggle" type="button" onclick={expandComments}>
        <Icon name="message" size={13} />
        {proposal.commentCount}
        {#if proposal.resolvedCount}
          · {proposal.resolvedCount} resolved{/if}
      </button>
    {/if}
  </div>
</article>
