<script lang="ts">
  import EditorArea from '$components/editor/EditorArea.svelte';
  import EditorSidebar from '$components/editor/EditorSidebar.svelte';

  let { data } = $props();
</script>

<div class="panel editor-panel">
  <div class="editor-layout">
    {#key data.document.id}
      <EditorArea document={data.document} />
    {/key}
    <EditorSidebar
      document={data.document}
      versions={data.versions}
      contributors={data.contributors}
      openProposalCount={data.openProposalCount}
      docId={data.document.id}
    />
  </div>
</div>
