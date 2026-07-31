<script lang="ts">
  import { enhance } from '$app/forms';
  import type { Comment } from '$lib/types';
  import Avatar from '$components/ui/Avatar.svelte';
  import Icon from '$components/ui/Icon.svelte';

  let {
    proposalId,
    comments = $bindable(),
    ownerId,
    currentUserId
  } = $props<{
    proposalId: string;
    comments: Comment[];
    ownerId: string;
    currentUserId: string;
  }>();

  const resolvedCount = $derived.by(
    () => comments.filter((comment: Comment) => comment.resolved).length
  );

  let commentText = $state('');
</script>

<div class="comment-thread">
  <div class="comment-thread-header">
    <span class="comment-thread-label">Discussion</span>
    <span class="comment-thread-count">
      {comments.length} comment{comments.length === 1 ? '' : 's'}
      {#if resolvedCount}
        · {resolvedCount} resolved{/if}
    </span>
  </div>
  <div class="comment-list">
    {#each comments as comment (comment.id)}
      <article class:comment-resolved={comment.resolved} class="comment-item">
        <Avatar
          initials={comment.authorInitials}
          color={comment.authorColor}
          label={comment.authorName}
        />
        <div class="comment-content">
          <div class="comment-header">
            <span class="comment-author">{comment.authorName}</span>
            <span class="comment-age">{comment.age}</span>
            {#if comment.resolved}<span class="comment-resolved-badge">resolved</span>{/if}
          </div>
          <div class="comment-text">{comment.text}</div>
          <div class="comment-actions">
            {#if currentUserId === ownerId}
              <form
                method="POST"
                action="?/resolveComment"
                use:enhance={() => {
                  return async ({ result }) => {
                    if (result.type === 'success' && result.data?.comment) {
                      const updated = result.data.comment as Comment;
                      comments = comments.map((c: Comment) => (c.id === updated.id ? updated : c));
                    }
                  };
                }}
              >
                <input type="hidden" name="proposalId" value={proposalId} />
                <input type="hidden" name="commentId" value={comment.id} />
                <input type="hidden" name="resolved" value={String(!comment.resolved)} />
                <button class="comment-resolve" type="submit"
                  >{comment.resolved ? 'Unresolve' : 'Resolve'}</button
                >
              </form>
            {/if}
          </div>
        </div>
      </article>
    {/each}
  </div>
  <form
    class="comment-input-area"
    method="POST"
    action="?/addComment"
    use:enhance={({ formElement }) => {
      return async ({ result }) => {
        if (result.type === 'success' && result.data?.comment) {
          comments = [...comments, result.data.comment as Comment];
          formElement.reset();
          commentText = '';
        }
      };
    }}
  >
    <input type="hidden" name="proposalId" value={proposalId} />
    <input
      class="comment-input"
      name="text"
      maxlength="2000"
      placeholder="Add a comment..."
      bind:value={commentText}
    />
    <button
      class="comment-send"
      type="submit"
      aria-label="Post comment"
      disabled={!commentText.trim()}
    >
      <Icon name="arrow" size={14} />
    </button>
  </form>
</div>
