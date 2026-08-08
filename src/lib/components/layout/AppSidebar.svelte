<script lang="ts">
  import type { Document } from '$lib/types';

  let {
    documents,
    archivedDocuments = [],
    activeDocId
  } = $props<{
    documents: Document[];
    archivedDocuments?: Document[];
    activeDocId: string;
  }>();

  const activeDocuments = $derived(documents.filter((doc: Document) => !doc.locked));
  const lockedDocuments = $derived(documents.filter((doc: Document) => doc.locked));

  function statusDot(doc: Document): string {
    if (doc.locked) return 'dot-locked';
    if (doc.visibility === 'public') return 'dot-published';
    if (doc.visibility === 'private') return 'dot-private';
    return 'dot-draft';
  }
</script>

{#snippet docList(list: Document[])}
  {#each list as doc (doc.id)}
    <a class:active={doc.id === activeDocId} class="sidebar-doc shell-link" href={`/app/${doc.id}`}>
      <span class="sidebar-doc-row">
        <span class={`dot ${statusDot(doc)}`}></span>
        <span class="sidebar-doc-title">{doc.title}</span>
      </span>
      <small class="sidebar-doc-meta">{doc.wordCount.toLocaleString()} words</small>
    </a>
  {/each}
{/snippet}

<aside class="app-sidebar">
  <div class="sidebar-section">
    <div class="sidebar-label">Documents</div>
    {@render docList(activeDocuments)}
  </div>
  {#if lockedDocuments.length > 0}
    <div class="sidebar-section">
      <div class="sidebar-label">Locked</div>
      {@render docList(lockedDocuments)}
    </div>
  {/if}
  {#if archivedDocuments.length > 0}
    <div class="sidebar-section">
      <div class="sidebar-label">Archived</div>
      {@render docList(archivedDocuments)}
    </div>
  {/if}
</aside>
