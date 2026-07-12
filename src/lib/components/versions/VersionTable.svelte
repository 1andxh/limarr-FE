<script lang="ts">
  import type { Version } from '$lib/types';
  import { relativeTime } from '$lib/utils/time';

  let { versions, onSelectDiff } = $props<{
    versions: Version[];
    onSelectDiff: (id: string) => void;
  }>();

  function handleRowKeydown(event: KeyboardEvent, id: string) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectDiff(id);
    }
  }
</script>

<div class="version-table">
  <div class="vt-row head">
    <div>Version</div>
    <div>Message</div>
    <div>Author</div>
    <div>Changed</div>
    <div>Status</div>
    <div></div>
  </div>
  {#each versions as version, i (version.id)}
    <div
      class="vt-row"
      role="button"
      tabindex="0"
      onclick={() => onSelectDiff(version.id)}
      onkeydown={(event) => handleRowKeydown(event, version.id)}
    >
      <div>
        <span class="vt-tag" class:current-draft={i === 0}>{version.label}</span>
      </div>
      <div style="font-family: var(--font-sans); font-size: 13px; font-weight: 600">
        {version.message}
      </div>
      <div style="font-family: var(--font-mono); font-size: 12px; color: var(--ink-muted)">
        {version.authorName}
      </div>
      <div style="font-family: var(--font-mono); font-size: 12px; color: var(--ink-faint)">
        {relativeTime(version.createdAt)}
      </div>
      <div>
        <span class={`pill ${version.published ? 'pill-published' : 'pill-draft'}`}>
          {version.published ? 'published' : 'draft'}
        </span>
      </div>
      <div>
        <button
          class="vt-diff-btn"
          type="button"
          onclick={(event) => {
            event.stopPropagation();
            onSelectDiff(version.id);
          }}
        >
          View diff
        </button>
      </div>
    </div>
  {/each}
</div>
