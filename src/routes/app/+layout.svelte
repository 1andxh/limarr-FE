<script lang="ts">
  import AppHeader from '$components/layout/AppHeader.svelte';
  import AppSidebar from '$components/layout/AppSidebar.svelte';
  import AppTabs from '$components/layout/AppTabs.svelte';

  let { data, children } = $props();
</script>

<div class="app-layout">
  <AppHeader user={data.user} />
  <div class="app-main">
    <AppSidebar
      documents={data.documents}
      activeDocId={data.activeDocId}
      proposals={data.proposals}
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
