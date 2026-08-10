<script lang="ts">
  import { page } from '$app/stores';
  import Icon from '$components/ui/Icon.svelte';

  let { docId, proposalCount = 0 } = $props<{ docId: string; proposalCount?: number }>();

  const tabs = $derived([
    { label: 'Editor', href: `/app/${docId}`, icon: 'edit' },
    { label: 'Proposals', href: `/app/${docId}/proposals`, icon: 'swap', count: proposalCount },
    { label: 'Versions', href: `/app/${docId}/versions`, icon: 'layers' },
    { label: 'Contributors', href: `/app/${docId}/contributors`, icon: 'users' }
  ]);
</script>

<nav class="app-tabs" aria-label="Document sections">
  {#each tabs as tab (tab.href)}
    <a class:active={$page.url.pathname === tab.href} class="app-tab shell-link" href={tab.href}>
      <Icon name={tab.icon} size={14} />
      {tab.label}
      {#if tab.count}<span class="tab-count">{tab.count}</span>{/if}
    </a>
  {/each}
</nav>
