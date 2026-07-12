<script lang="ts">
  import { onMount } from 'svelte';
  import type { PublicArticle } from '$lib/types';
  import { estimateReadTime, relativeTime } from '$lib/utils/time';

  let { article, contentHtml } = $props<{ article: PublicArticle; contentHtml: string }>();
  let fontSize = $state(1);
  let progress = $state(0);
  let headings = $state<{ id: string; text: string; level: string }[]>([]);
  let body: HTMLElement;

  onMount(() => {
    headings = Array.from(body.querySelectorAll('h2, h3')).map((node, index) => {
      const el = node as HTMLElement;
      const id = el.id || `section-${index}`;
      el.id = id;
      return { id, text: el.textContent ?? '', level: el.tagName.toLowerCase() };
    });

    const update = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
      progress = Math.min(100, Math.max(0, (doc.scrollTop / max) * 100));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  });
</script>

<div class="reading-progress" style:width={`${progress}%`}></div>

{#if headings.length}
  <aside class="floating-toc visible">
    <div class="floating-toc-label">Contents</div>
    {#each headings as heading (heading.id)}
      <a class={`floating-toc-item ${heading.level}`} href={`#${heading.id}`}>{heading.text}</a>
    {/each}
  </aside>
{/if}

<div class="rd-article-wrap">
  <div class="rd-article-controls">
    <a class="rd-article-back shell-link" href="/read">← Back to all pieces</a>
    <div class="font-size-controls">
      <button
        class:active={fontSize === 0}
        class="font-size-btn"
        type="button"
        aria-label="Small font"
        onclick={() => (fontSize = 0)}>A</button
      >
      <button
        class:active={fontSize === 1}
        class="font-size-btn"
        type="button"
        aria-label="Medium font"
        onclick={() => (fontSize = 1)}>A</button
      >
      <button
        class:active={fontSize === 2}
        class="font-size-btn"
        type="button"
        aria-label="Large font"
        onclick={() => (fontSize = 2)}>A</button
      >
    </div>
  </div>

  <div class="rd-article-meta">
    <span class="pill pill-published">{article.tag}</span>
    <span class="rd-article-version-badge">{article.version} · published</span>
  </div>

  <h1 class="rd-article-title">{article.title}</h1>

  <div class="rd-article-byline">
    <div class="rd-article-av" style="background: {article.authorColor}">
      {article.authorInitials}
    </div>
    <div>
      <div class="rd-article-author-name">{article.authorName}</div>
      <div class="rd-article-date">{relativeTime(article.publishedAt)}</div>
    </div>
    <div class="rd-article-read-time">{estimateReadTime(article.wordCount)}</div>
  </div>

  <div bind:this={body} class={`rd-article-body fs-${fontSize}`}>
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- contentHtml is markdown sanitized server-side via DOMPurify, see src/lib/utils/markdown.ts -->
    {@html contentHtml}
  </div>

  <div class="rd-article-footer">
    <span class="rd-article-footer-note">{article.wordCount.toLocaleString()} words</span>
    <span class="rd-article-footer-note">Published via Limarr</span>
    <a class="btn btn-accent shell-link" href="/register">Write on Limarr →</a>
  </div>
</div>
