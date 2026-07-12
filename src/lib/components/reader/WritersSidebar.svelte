<script lang="ts">
  import type { PublicArticle } from '$lib/types';

  let { articles } = $props<{ articles: PublicArticle[] }>();

  const writers: {
    authorId: string;
    name: string;
    initials: string;
    color: string;
    count: number;
  }[] = $derived.by(() => {
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- local to this computation, discarded on every rerun, never held as state
    const byAuthor = new Map<
      string,
      { name: string; initials: string; color: string; count: number }
    >();
    for (const article of articles) {
      const existing = byAuthor.get(article.authorId);
      if (existing) {
        existing.count += 1;
      } else {
        byAuthor.set(article.authorId, {
          name: article.authorName,
          initials: article.authorInitials,
          color: article.authorColor,
          count: 1
        });
      }
    }
    return Array.from(byAuthor.entries()).map(([authorId, w]) => ({ authorId, ...w }));
  });
</script>

<aside class="rd-aside">
  <div class="rd-widget">
    <div class="rd-widget-head">Writers</div>
    <div class="rd-widget-body">
      {#each writers as writer (writer.authorId)}
        <div class="rd-writer-row">
          <div class="rd-writer-av" style="background: {writer.color}">{writer.initials}</div>
          <div class="rd-writer-name">{writer.name}</div>
          <div class="rd-writer-count">{writer.count} piece{writer.count === 1 ? '' : 's'}</div>
        </div>
      {/each}
    </div>
  </div>
  <div class="rd-cta-box">
    <div class="rd-cta-box-title">Publish your writing here.</div>
    <p>Create an account to start writing and publishing version-controlled documents.</p>
    <a
      class="btn btn-accent shell-link"
      style="width: 100%; justify-content: center"
      href="/register">Get started free</a
    >
  </div>
</aside>
