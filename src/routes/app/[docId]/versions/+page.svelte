<script lang="ts">
  import VersionTable from '$components/versions/VersionTable.svelte';
  import DiffViewer from '$components/versions/DiffViewer.svelte';
  import type { VersionDiff } from '$lib/types';

  let { data } = $props();
  let selectedDiff = $state<VersionDiff | null>(null);
  let diffWrapperEl = $state<HTMLDivElement | null>(null);

  async function selectDiff(versionId: string) {
    const res = await fetch(`/app/${data.docId}/versions/${versionId}/diff`);
    selectedDiff = await res.json();
  }

  $effect(() => {
    if (selectedDiff && diffWrapperEl) {
      diffWrapperEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
</script>

<div class="panel">
  <VersionTable versions={data.versions} onSelectDiff={selectDiff} />
  {#if selectedDiff}
    <div style="margin-top: 18px" bind:this={diffWrapperEl}>
      <DiffViewer diff={selectedDiff} onClose={() => (selectedDiff = null)} />
    </div>
  {/if}
</div>
