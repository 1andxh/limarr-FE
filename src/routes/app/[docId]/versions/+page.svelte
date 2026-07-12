<script lang="ts">
  import VersionTable from '$components/versions/VersionTable.svelte';
  import DiffViewer from '$components/versions/DiffViewer.svelte';

  let { data } = $props();
  let selectedVersionId = $state<string | null>(null);
</script>

<div class="panel">
  <div class="panel-heading">
    <h1>Versions</h1>
    <form method="POST" action="?/snapshot">
      <button class="btn primary" type="submit">Create snapshot</button>
    </form>
  </div>
  <VersionTable versions={data.versions} onSelectDiff={(id) => (selectedVersionId = id)} />
  {#if selectedVersionId}
    <div style="margin-top: 18px">
      <DiffViewer diff={data.diff} onClose={() => (selectedVersionId = null)} />
    </div>
  {/if}
</div>
