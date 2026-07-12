<script lang="ts">
  import { page } from '$app/stores';

  let { docId, proposalCount = 0 } = $props<{ docId: string; proposalCount?: number }>();

  const tabs = $derived([
    { label: 'Editor', href: `/app/${docId}` },
    { label: 'Proposals', href: `/app/${docId}/proposals`, count: proposalCount },
    { label: 'Versions', href: `/app/${docId}/versions` },
    { label: 'Contributors', href: `/app/${docId}/contributors` }
  ]);
</script>

<nav class="app-tabs" aria-label="Document sections">
  {#each tabs as tab (tab.href)}
    <a class:active={$page.url.pathname === tab.href} class="app-tab shell-link" href={tab.href}>
      {tab.label}
      {#if tab.count}<span class="tab-count">{tab.count}</span>{/if}
    </a>
  {/each}
</nav>
