<script lang="ts">
  import '$lib/styles/paper.css';
  import '$lib/styles/reader.css';
  import ReaderNav from '$components/reader/ReaderNav.svelte';
  import ReaderHero from '$components/reader/ReaderHero.svelte';
  import FilterBar from '$components/reader/FilterBar.svelte';
  import ArticleCard from '$components/reader/ArticleCard.svelte';
  import ReaderCta from '$components/reader/ReaderCta.svelte';

  let { data } = $props();
</script>

<main class="page pp reader">
  <ReaderNav />
  <ReaderHero />
  <FilterBar tags={data.tags} active={data.activeTag} count={data.articles.length} />
  <div class="rd-body">
    <div class="rd-feed">
      {#each data.articles as article (article.id)}
        <ArticleCard {article} />
      {:else}
        <p class="rd-feed-empty">No articles match this filter yet — try a different tag.</p>
      {/each}
    </div>
    <ReaderCta />
  </div>
</main>
