<script lang="ts">
  import type { Document } from '$lib/types';
  import Icon from '$components/ui/Icon.svelte';
  import ConfirmDialog from '$components/ui/ConfirmDialog.svelte';

  let {
    documents,
    archivedDocuments = [],
    activeDocId
  } = $props<{
    documents: Document[];
    archivedDocuments?: Document[];
    activeDocId: string;
  }>();

  let createOpen = $state(false);

  const activeDocuments = $derived(documents.filter((doc: Document) => !doc.locked));
  const lockedDocuments = $derived(documents.filter((doc: Document) => doc.locked));

  function ordinal(n: number): string {
    return String(n).padStart(2, '0');
  }
</script>

{#snippet docList(list: Document[], startIndex: number)}
  {#each list as doc, i (doc.id)}
    <a class:active={doc.id === activeDocId} class="sidebar-doc shell-link" href={`/app/${doc.id}`}>
      <span class="sidebar-doc-num">{ordinal(startIndex + i + 1)}</span>
      <span class="sidebar-doc-info">
        <span class="sidebar-doc-title">{doc.title}</span>
        <small class="sidebar-doc-meta">{doc.wordCount.toLocaleString()} words</small>
      </span>
    </a>
  {/each}
{/snippet}

<aside class="app-sidebar">
  <div class="sidebar-section">
    <div class="sidebar-label-row">
      <div class="sidebar-label">Documents</div>
      <button
        class="sidebar-add-btn"
        type="button"
        aria-label="New document"
        title="New document"
        onclick={() => (createOpen = true)}
      >
        <Icon name="plus" size={12} />
      </button>
    </div>
    {@render docList(activeDocuments, 0)}
  </div>
  {#if lockedDocuments.length > 0}
    <div class="sidebar-section">
      <div class="sidebar-label">Locked</div>
      {@render docList(lockedDocuments, activeDocuments.length)}
    </div>
  {/if}
  {#if archivedDocuments.length > 0}
    <div class="sidebar-section">
      <div class="sidebar-label">Archived</div>
      {@render docList(archivedDocuments, activeDocuments.length + lockedDocuments.length)}
    </div>
  {/if}
</aside>

<ConfirmDialog bind:open={createOpen} title="New document">
  {#snippet body()}
    <form id="new-document-form" class="form-stack" method="POST" action="/app?/create">
      <div class="field">
        <label for="new-doc-title">Title</label>
        <input id="new-doc-title" name="title" placeholder="Untitled document" required />
      </div>
      <div class="field">
        <label for="new-doc-category">Category</label>
        <select id="new-doc-category" name="category">
          <option value="Essay">Essay</option>
          <option value="Fiction">Fiction</option>
          <option value="Ideas">Ideas</option>
          <option value="Culture">Culture</option>
          <option value="Urbanism">Urbanism</option>
        </select>
      </div>
    </form>
  {/snippet}
  <button type="submit" form="new-document-form" class="btn primary">Create document</button>
</ConfirmDialog>
