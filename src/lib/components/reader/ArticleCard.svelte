<script lang="ts">
  import type { PublicArticle } from '$lib/types';
  import { estimateReadTime, relativeTime } from '$lib/utils/time';
  import Avatar from '$components/ui/Avatar.svelte';

  let { article } = $props<{ article: PublicArticle }>();
</script>

<article class="rd-card">
  <a class="shell-link" href={`/read/${article.id}`}>
    <div class="rd-card-tag">{article.tag}</div>
    <h2 class="rd-card-title">{article.title}</h2>
    <p class="rd-card-excerpt">{article.excerpt}</p>
    <div class="rd-card-meta">
      <span class="rd-card-author">
        <Avatar
          initials={article.authorInitials}
          color={article.authorColor}
          label={article.authorName}
        />
        {article.authorName}
      </span>
      <span class="rd-card-stat">{article.version}</span>
      <span class="rd-card-stat">{estimateReadTime(article.wordCount)}</span>
      <span class="rd-card-stat">{relativeTime(article.publishedAt)}</span>
    </div>
  </a>
</article>
