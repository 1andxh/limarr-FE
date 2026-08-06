<script lang="ts">
  import { enhance } from '$app/forms';
  import type { Contributor } from '$lib/types';
  import Avatar from '$components/ui/Avatar.svelte';

  let { contributor } = $props<{
    contributor: Contributor & { proposalCounts: { open: number; merged: number } };
  }>();

  let revoked = $state(false);
  let revoking = $state(false);

  function confirmRevoke(event: SubmitEvent) {
    if (!confirm(`Revoke access for ${contributor.name}?`)) {
      event.preventDefault();
      return;
    }
    revoking = true;
  }
</script>

<div class="ct-row" role="row" style:opacity={revoked ? 0.35 : 1}>
  <div style="width: 32px" role="cell">
    <Avatar initials={contributor.initials} color={contributor.color} label={contributor.name} />
  </div>
  <div class="ct-name" role="cell">{contributor.name}</div>
  <div class="ct-email" role="cell">{contributor.email}</div>
  <div
    role="cell"
    style="width: 140px; font-family: var(--font-mono); font-size: 11px; color: var(--ink-muted)"
  >
    {contributor.proposalCounts.open} open · {contributor.proposalCounts.merged} merged
  </div>
  <div class="ct-status" role="cell" style="width: 80px">
    <span class={`pill ${contributor.role === 'owner' ? 'pill-owner' : 'pill-active'}`}>
      {contributor.role === 'owner' ? 'Owner' : 'Active'}
    </span>
  </div>
  <div role="cell" style="width: 80px">
    {#if contributor.role !== 'owner'}
      <form
        method="POST"
        action="?/revoke"
        onsubmit={confirmRevoke}
        use:enhance={() => {
          return async ({ result, update }) => {
            revoking = false;
            if (result.type === 'success' || result.type === 'redirect') {
              revoked = true;
            }
            await update();
          };
        }}
      >
        <input type="hidden" name="id" value={contributor.id} />
        <button class="link-button" type="submit" disabled={revoking || revoked}>
          {revoking ? 'Revoking…' : 'Revoke'}
        </button>
      </form>
    {/if}
  </div>
</div>
