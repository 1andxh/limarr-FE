<script lang="ts">
  import EditorArea from '$components/editor/EditorArea.svelte';
  import EditorSidebar from '$components/editor/EditorSidebar.svelte';

  let { data, form } = $props();
</script>

<div class="panel editor-panel">
  <div class="editor-layout">
    <EditorArea document={data.document} saved={Boolean(form?.saved)} />
    <EditorSidebar
      document={data.document}
      versions={data.versions}
      contributors={data.contributors}
      openProposalCount={data.openProposalCount}
      docId={data.document.id}
    />
  </div>
</div>
