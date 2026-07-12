<script lang="ts">
  import type { Document, Proposal } from '$lib/types';

  let {
    documents,
    activeDocId,
    proposals = []
  } = $props<{
    documents: Document[];
    activeDocId: string;
    proposals?: Proposal[];
  }>();

  const openCount = $derived.by(
    () => proposals.filter((proposal: Proposal) => proposal.status === 'open').length
  );

  function statusDot(doc: Document): string {
    if (doc.locked) return 'dot-locked';
    if (doc.visibility === 'public') return 'dot-published';
    if (doc.visibility === 'private') return 'dot-private';
    return 'dot-draft';
  }
</script>

<aside class="app-sidebar">
  <div class="sidebar-section">
    <div class="sidebar-label">Documents</div>
    {#each documents as doc (doc.id)}
      <a
        class:active={doc.id === activeDocId}
        class="sidebar-doc shell-link"
        href={`/app/${doc.id}`}
      >
        <span style="display: flex; align-items: center; gap: 8px">
          <span class={`dot ${statusDot(doc)}`}></span>
          {doc.title}
        </span>
        <small>{doc.wordCount.toLocaleString()} words</small>
      </a>
    {/each}
  </div>
  <div class="sidebar-section">
    <div class="sidebar-label">Workspace</div>
    <p id="side-proposal-count">{openCount} open proposal{openCount === 1 ? '' : 's'}</p>
  </div>
</aside>
