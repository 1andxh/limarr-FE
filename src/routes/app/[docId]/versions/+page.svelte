<script lang="ts">
  import { enhance } from '$app/forms';
  import VersionTable from '$components/versions/VersionTable.svelte';
  import DiffViewer from '$components/versions/DiffViewer.svelte';
  import type { VersionDiff } from '$lib/types';

  let { data } = $props();
  let selectedDiff = $state<VersionDiff | null>(null);
  let snapshotting = $state(false);

  async function selectDiff(versionId: string) {
    const res = await fetch(`/app/${data.docId}/versions/${versionId}/diff`);
    selectedDiff = await res.json();
  }
</script>

<div class="panel">
  <div class="panel-heading">
    <h1>Versions</h1>
    <form
      method="POST"
      action="?/snapshot"
      use:enhance={() => {
        snapshotting = true;
        return async ({ update }) => {
          await update();
          snapshotting = false;
        };
      }}
    >
      <button class="btn primary" type="submit" disabled={snapshotting}>
        {snapshotting ? 'Creating…' : 'Create snapshot'}
      </button>
    </form>
  </div>
  <VersionTable versions={data.versions} onSelectDiff={selectDiff} />
  {#if selectedDiff}
    <div style="margin-top: 18px">
      <DiffViewer diff={selectedDiff} onClose={() => (selectedDiff = null)} />
    </div>
  {/if}
</div>
