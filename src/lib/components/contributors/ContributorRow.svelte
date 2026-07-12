<script lang="ts">
  import type { Contributor } from '$lib/types';
  import Avatar from '$components/ui/Avatar.svelte';

  let { contributor } = $props<{
    contributor: Contributor & { proposalCounts: { open: number; merged: number } };
  }>();

  let revoked = $state(false);

  function confirmRevoke(event: SubmitEvent) {
    if (!confirm(`Revoke access for ${contributor.name}?`)) {
      event.preventDefault();
      return;
    }
    revoked = true;
  }
</script>

<div class="ct-row" style:opacity={revoked ? 0.35 : 1}>
  <div style="width: 32px">
    <Avatar initials={contributor.initials} color={contributor.color} label={contributor.name} />
  </div>
  <div class="ct-name">{contributor.name}</div>
  <div class="ct-email">{contributor.email}</div>
  <div
    style="width: 140px; font-family: var(--font-mono); font-size: 11px; color: var(--ink-muted)"
  >
    {contributor.proposalCounts.open} open · {contributor.proposalCounts.merged} merged
  </div>
  <div class="ct-status" style="width: 80px">
    {contributor.role === 'owner' ? 'Owner' : 'Active'}
  </div>
  <div style="width: 80px">
    {#if contributor.role !== 'owner'}
      <form method="POST" action="?/revoke" onsubmit={confirmRevoke}>
        <input type="hidden" name="id" value={contributor.id} />
        <button class="link-button" type="submit" disabled={revoked}>Revoke</button>
      </form>
    {/if}
  </div>
</div>
