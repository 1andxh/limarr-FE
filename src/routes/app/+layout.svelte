<script lang="ts">
  import '$lib/styles/paper.css';
  import '$lib/styles/workspace.css';
  import AppHeader from '$components/layout/AppHeader.svelte';
  import AppSidebar from '$components/layout/AppSidebar.svelte';
  import AppTabs from '$components/layout/AppTabs.svelte';

  let { data, children } = $props();
</script>

<div class="pp app-layout">
  <AppHeader user={data.user} />
  <div class="app-main">
    <AppSidebar
      documents={data.documents}
      archivedDocuments={data.archivedDocuments}
      activeDocId={data.activeDocId}
    />
    <section class="app-content">
      {#if data.activeDocId}
        <AppTabs
          docId={data.activeDocId}
          proposalCount={data.proposals.filter((p) => p.status === 'open').length}
        />
      {/if}
      {@render children()}
    </section>
  </div>
</div>
