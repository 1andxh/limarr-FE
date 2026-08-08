<script lang="ts">
  import ArticleBody from '$components/reader/ArticleBody.svelte';
  import ReaderNav from '$components/reader/ReaderNav.svelte';

  let { data, form } = $props();
</script>

<main class="page">
  <ReaderNav />
  <ArticleBody
    article={data.article}
    contentHtml={data.contentHtml}
    loggedIn={data.loggedIn}
    viewerIsAuthor={data.viewerIsAuthor}
    {form}
  />
</main>
