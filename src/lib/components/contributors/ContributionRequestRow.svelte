<script lang="ts">
  import { enhance } from '$app/forms';
  import type { ContributionRequest } from '$lib/types';
  import { relativeTime } from '$lib/utils/time';
  import { toasts } from '$stores/toast';
  import Avatar from '$components/ui/Avatar.svelte';

  let { request } = $props<{ request: ContributionRequest }>();

  let decided = $state(false);
  let deciding = $state<'approve' | 'decline' | null>(null);

  function submitDecision(action: 'approve' | 'decline', successMessage: string) {
    return () => {
      deciding = action;
      return async ({
        result,
        update
      }: {
        result: { type: string };
        update: () => Promise<void>;
      }) => {
        deciding = null;
        if (result.type === 'success' || result.type === 'redirect') {
          decided = true;
          toasts.push(successMessage, 'success');
        }
        await update();
      };
    };
  }
</script>

{#if !decided}
  <div class="ct-row" role="row">
    <div style="width: 32px" role="cell">
      <Avatar seed={request.requesterId} label={request.name} />
    </div>
    <div class="ct-name" role="cell">{request.name}</div>
    <div class="ct-email" role="cell">{request.email}</div>
    <div role="cell" style="width: 200px; font-size: 12px; color: var(--ink-muted)">
      {request.message ?? '—'}
    </div>
    <div
      role="cell"
      style="width: 90px; font-family: var(--font-mono); font-size: 11px; color: var(--ink-muted)"
    >
      {relativeTime(request.createdAt)}
    </div>
    <div role="cell" style="width: 150px; display: flex; gap: 6px">
      <form
        method="POST"
        action="?/approveRequest"
        use:enhance={submitDecision('approve', 'Request approved')}
      >
        <input type="hidden" name="id" value={request.id} />
        <button class="btn-sm btn-sm-ghost" type="submit" disabled={deciding !== null}>
          {deciding === 'approve' ? 'Approving…' : 'Approve'}
        </button>
      </form>
      <form
        method="POST"
        action="?/declineRequest"
        use:enhance={submitDecision('decline', 'Request declined')}
      >
        <input type="hidden" name="id" value={request.id} />
        <button class="btn-sm btn-sm-danger" type="submit" disabled={deciding !== null}>
          {deciding === 'decline' ? 'Declining…' : 'Decline'}
        </button>
      </form>
    </div>
  </div>
{/if}
