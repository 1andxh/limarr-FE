<script lang="ts">
  import type { DiffLine, VersionDiff } from '$lib/types';

  let { diff, onClose } = $props<{ diff: VersionDiff; onClose: () => void }>();
  let view = $state<'unified' | 'split'>('unified');

  function lineClass(t: DiffLine['t']): string {
    if (t === 'add') return 'diff-line-add';
    if (t === 'del') return 'diff-line-del';
    return 'diff-line-ctx';
  }

  const beforeLines = $derived(diff.lines.filter((line: DiffLine) => line.t !== 'add'));
  const afterLines = $derived(diff.lines.filter((line: DiffLine) => line.t !== 'del'));
</script>

<div class="diff-viewer">
  <div class="diff-viewer-header">
    <div class="diff-viewer-title">{diff.title}</div>
    <div class="diff-viewer-meta">
      <span class="diff-stat-add">+{diff.additions}</span>
      <span class="diff-stat-del">−{diff.deletions}</span>
      <button class="btn-sm btn-sm-ghost" type="button" onclick={onClose}> Close ✕ </button>
    </div>
  </div>
  <div class="diff-viewer-tabs">
    <div class="diff-tab-group" role="group" aria-label="Diff view">
      <button
        class="diff-tab"
        class:active={view === 'unified'}
        type="button"
        onclick={() => (view = 'unified')}
      >
        Unified
      </button>
      <button
        class="diff-tab"
        class:active={view === 'split'}
        type="button"
        onclick={() => (view = 'split')}
      >
        Side by side
      </button>
    </div>
  </div>

  <div class="diff-pane" class:active={view === 'unified'}>
    <div class="diff-block-inner">
      {#each diff.lines as line, i (i)}
        {#if line.t === 'hdr'}
          <div class="diff-line-hdr">{line.text}</div>
        {:else}
          <div class={`diff-line-row ${lineClass(line.t)}`}>
            <span class="diff-lnum">{line.n ?? ''}</span>
            <span class="diff-ltext">{line.text}</span>
          </div>
        {/if}
      {/each}
    </div>
  </div>

  <div class="diff-pane" class:active={view === 'split'}>
    <div class="diff-split">
      <div class="diff-split-col">
        <div class="diff-split-header">Before</div>
        {#each beforeLines as line, i (i)}
          <div class="diff-split-line" class:del={line.t === 'del'}>
            <span class="diff-split-num">{line.n ?? ''}</span>
            <span class="diff-split-text">{line.text}</span>
          </div>
        {/each}
      </div>
      <div class="diff-split-col">
        <div class="diff-split-header">After</div>
        {#each afterLines as line, i (i)}
          <div class="diff-split-line" class:add={line.t === 'add'}>
            <span class="diff-split-num">{line.n ?? ''}</span>
            <span class="diff-split-text">{line.text}</span>
          </div>
        {/each}
      </div>
    </div>
  </div>
</div>
