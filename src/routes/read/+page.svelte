<script lang="ts">
  import ReaderNav from '$components/reader/ReaderNav.svelte';
  import ReaderHero from '$components/reader/ReaderHero.svelte';
  import FilterBar from '$components/reader/FilterBar.svelte';
  import ArticleCard from '$components/reader/ArticleCard.svelte';
  import WritersSidebar from '$components/reader/WritersSidebar.svelte';

  let { data } = $props();
</script>

<main class="page">
  <ReaderNav />
  <ReaderHero />
  <FilterBar tags={data.tags} active={data.activeTag} count={data.articles.length} />
  <div class="rd-body">
    <div class="rd-feed">
      {#each data.articles as article (article.id)}
        <ArticleCard {article} />
      {/each}
    </div>
    <WritersSidebar articles={data.allArticles} />
  </div>
</main>
