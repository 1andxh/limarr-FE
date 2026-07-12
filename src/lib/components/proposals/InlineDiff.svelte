<script lang="ts">
  import type { DiffLine } from '$lib/types';

  let { lines } = $props<{ lines: DiffLine[] }>();
</script>

<div class="diff-viewer">
  {#each lines as line, i (i)}
    <div class={`diff-line ${line.t}`}>
      <span>{line.n ?? ''}</span>
      <code>{line.text}</code>
    </div>
  {/each}
</div>
