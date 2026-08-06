<script lang="ts">
  let { tags, active, count } = $props<{ tags: string[]; active: string; count: number }>();
</script>

<div class="rd-filter-bar">
  <div class="rd-filter-bar-inner">
    <span class="rd-filter-label">Filter:</span>
    {#each tags as tag (tag)}
      <a class:active={active === tag} class="rd-filter-chip shell-link" href={`/read?tag=${tag}`}>
        {tag}
      </a>
    {/each}
    <span class="rd-result-count">{count} article{count === 1 ? '' : 's'}</span>
  </div>
</div>
