<script lang="ts">
  import { onMount } from 'svelte';
  import type { PublicArticle } from '$lib/types';
  import { estimateReadTime, relativeTime } from '$lib/utils/time';
  import Avatar from '$components/ui/Avatar.svelte';

  let { article, contentHtml, loggedIn, viewerIsAuthor, form } = $props<{
    article: PublicArticle;
    contentHtml: string;
    loggedIn: boolean;
    viewerIsAuthor: boolean;
    form?: { requested?: boolean; error?: string } | null;
  }>();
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

  <h1 class="rd-article-title">{article.title}</h1>

  <div class="rd-article-byline">
    <Avatar seed={article.authorId} label={article.authorName} />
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
  </div>

  {#if !viewerIsAuthor}
    <div class="rd-collaborate">
      {#if form?.requested}
        <p class="rd-collaborate-sent">Request sent — {article.authorName} will review it.</p>
      {:else if loggedIn}
        <form class="form-stack" method="POST" action="?/requestCollaboration">
          <div class="field">
            <label for="collab-message">Want to help edit this piece?</label>
            <textarea
              id="collab-message"
              name="message"
              placeholder="Add a short note (optional)"
              rows="2"
            ></textarea>
          </div>
          {#if form?.error}<p class="form-error" role="alert">{form.error}</p>{/if}
          <button class="btn-sm btn-sm-ghost" type="submit">Request to collaborate</button>
        </form>
      {:else}
        <a class="rd-article-cta-link" href={`/login?redirectTo=/read/${article.id}`}>
          Log in to request to collaborate →
        </a>
      {/if}
    </div>
  {/if}
</div>
