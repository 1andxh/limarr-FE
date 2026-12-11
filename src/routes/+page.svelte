<script lang="ts">
  import '$lib/styles/paper.css';
  import { onMount } from 'svelte';
  import PaperNav from '$components/home/PaperNav.svelte';

  let { data } = $props();

  // The headline keeps cycling through these. It holds still while the pointer
  // is over it, while the tab is hidden, or once the visitor presses Pause
  // (anything moving for more than five seconds needs a way to stop it).
  const titles = [
    'Invite edits. Approve every one.',
    'Others suggest. You decide.',
    'Every change, reviewed by you.',
    'Write with others. Stay the author.'
  ];
  let shown = $state(0);
  let hovering = $state(false);
  let paused = $state(false);
  let reduced = $state(false);

  onMount(() => {
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const timer = setInterval(() => {
      if (hovering || paused || document.hidden) return;
      shown = (shown + 1) % titles.length;
    }, 3200);
    return () => clearInterval(timer);
  });

  const start = $derived(data.user ? '/app' : '/register');
  const startLabel = $derived(data.user ? 'Open your workspace' : 'Start writing');

  const points = [
    {
      title: 'Versions you can return to',
      body: 'Save a named version at any milestone. Your draft stays separate from what readers see.'
    },
    {
      title: 'Changes you approve',
      body: 'Contributors propose edits line by line. Nothing reaches your draft until you accept it.'
    },
    {
      title: 'A clean page for readers',
      body: 'Publish a version to a public link. Anyone can read it, no account needed.'
    }
  ];
</script>

<svelte:head>
  <title>Limarr: invite edits, approve every one</title>
  <meta
    name="description"
    content="Write a draft, invite people you trust, and review every change they propose before it reaches your text."
  />
</svelte:head>

<div class="pp">
  <PaperNav signedIn={!!data.user} />

  <main>
    <section class="pp-wrap hero" aria-labelledby="home-title">
      <h1
        id="home-title"
        class="pp-rise"
        onpointerenter={() => (hovering = true)}
        onpointerleave={() => (hovering = false)}
      >
        <span class="sr">{titles[0]}</span>
        <span class="titles" aria-hidden="true">
          {#each titles as t, i (t)}
            <span class="title" class:is-on={i === shown}>{t}</span>
          {/each}
        </span>
      </h1>
      <p class="lede pp-rise" style="--i: 1">
        Write a draft, invite people you trust, and review every change they propose before it
        reaches your text.
      </p>
      <div class="actions pp-rise" style="--i: 2">
        <a class="pp-btn is-dark" href={start}>{startLabel}</a>
        <a class="pp-btn" href="/read">Read published work</a>
      </div>
      {#if !reduced}
        <button
          type="button"
          class="cycle pp-rise"
          style="--i: 3"
          aria-pressed={paused}
          onclick={() => (paused = !paused)}
        >
          {#if paused}
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7-4.5z" /></svg>
            Play headline
          {:else}
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5h2v9H5zM9 3.5h2v9H9z" /></svg
            >
            Pause headline
          {/if}
        </button>
      {/if}

      <figure class="pr pp-rise" style="--i: 4">
        <div class="pr-head">
          <div>
            <p class="pr-title">Soften the opening line</p>
            <p class="pr-by">Proposed by Tunde · The architecture of dreams</p>
          </div>
          <div class="pr-act" aria-hidden="true">
            <span class="pp-btn is-small">Reject</span>
            <span class="pp-btn is-small is-dark">Accept</span>
          </div>
        </div>
        <div class="diff">
          <p><span class="n">12</span><span>Freud would have answers.</span></p>
          <p class="del">
            <span class="n">13</span><span><del>His answers were too neat.</del></span>
          </p>
          <p class="ins">
            <span class="n">13</span><span><ins>His answers were tidier than the dreams.</ins></span
            >
          </p>
          <p><span class="n">14</span><span>I prefer the rougher version.</span></p>
        </div>
        <figcaption class="sr">
          A sample proposal: one sentence is struck out and a new one is suggested in its place,
          waiting for the author to accept or reject it.
        </figcaption>
      </figure>
    </section>

    <section class="pp-wrap points" aria-label="What Limarr does">
      {#each points as p (p.title)}
        <div class="point">
          <h2>{p.title}</h2>
          <p>{p.body}</p>
        </div>
      {/each}
    </section>
  </main>

  <footer class="pp-band close">
    <div class="pp-wrap close-in">
      <h2>Bring a draft. Keep the final say.</h2>
      <a class="pp-btn is-accent" href={start}>{startLabel}</a>
    </div>
    <div class="pp-wrap pp-foot-in">
      <span>© {new Date().getFullYear()} Limarr</span>
      <nav aria-label="Footer">
        <a href="/read">Read</a>
        <a href="/login">Log in</a>
        <a href="/register">Create an account</a>
      </nav>
    </div>
  </footer>
</div>

<style>
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  .hero {
    padding: 112px 0 0;
    text-align: center;
  }
  h1 {
    margin: 0 auto;
    max-width: 14ch;
    font-size: clamp(44px, 7vw, 84px);
    font-weight: 600;
    line-height: 0.98;
    letter-spacing: -0.045em;
  }
  /* Every title sits in the same grid cell, so the box is as tall as the
     tallest one and nothing below it jumps when the title changes. */
  .titles {
    display: grid;
  }
  .title {
    grid-area: 1 / 1;
    align-self: center;
    text-wrap: balance;
    opacity: 0;
    filter: blur(6px);
    transform: translateY(0.18em);
    transition:
      opacity 420ms ease,
      filter 420ms ease,
      transform 520ms cubic-bezier(0.23, 1, 0.32, 1);
  }
  .title.is-on {
    opacity: 1;
    filter: none;
    transform: none;
  }
  .lede {
    margin: 24px auto 0;
    max-width: 34em;
    font-size: 19px;
    line-height: 1.55;
    color: var(--ink-muted);
    text-wrap: pretty;
  }
  .cycle {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 18px;
    padding: 6px 10px;
    font: 500 13px/1 var(--pp-sans);
    color: var(--ink-muted);
    background: none;
    border: 0;
    border-radius: 8px;
    cursor: pointer;
    transition: color 150ms ease;
  }
  .cycle:hover {
    color: var(--ink);
  }
  .cycle svg {
    width: 12px;
    height: 12px;
    fill: currentColor;
  }
  .actions {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 32px;
  }

  .pr {
    margin: 80px auto 0;
    max-width: 640px;
    text-align: left;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    box-shadow: var(--pp-shadow);
    overflow: hidden;
  }
  .pr-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 16px 18px;
    border-bottom: 1px solid var(--border-subtle);
  }
  .pr-title {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  .pr-by {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--ink-muted);
  }
  .pr-act {
    display: flex;
    gap: 6px;
    flex-shrink: 0;
  }
  .pr-act .pp-btn {
    cursor: default;
  }
  .diff {
    padding: 8px 0;
    font-size: 15px;
    line-height: 1.5;
  }
  .diff p {
    display: grid;
    grid-template-columns: 48px 1fr;
    margin: 0;
    padding: 5px 18px 5px 0;
  }
  .n {
    text-align: right;
    padding-right: 16px;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: var(--ink-muted);
    padding-top: 2px;
  }
  .del {
    background: var(--danger-light);
  }
  .del del {
    color: var(--ink-muted);
    text-decoration-color: var(--accent);
  }
  .ins {
    background: var(--accent-light);
  }
  .ins ins {
    text-decoration: underline;
    text-decoration-color: var(--accent);
    text-underline-offset: 3px;
  }
  :global(html.dark) .del {
    background: rgba(248, 113, 113, 0.1);
  }

  .points {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 40px;
    padding: 144px 0 144px;
  }
  .point {
    padding-top: 20px;
    border-top: 1px solid var(--border);
  }
  .point h2 {
    margin: 0 0 8px;
    font-size: 17px;
    font-weight: 600;
    letter-spacing: -0.015em;
  }
  .point p {
    margin: 0;
    font-size: 15px;
    line-height: 1.6;
    color: var(--ink-muted);
    max-width: 34ch;
  }

  .close-in {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 24px;
    padding: 72px 0 56px;
    border-bottom: 1px solid #2c2c2c;
  }
  .close-in h2 {
    margin: 0;
    font-size: clamp(28px, 3.4vw, 40px);
    font-weight: 600;
    letter-spacing: -0.035em;
    line-height: 1.1;
    color: var(--pp-band-ink);
  }

  @media (max-width: 800px) {
    .points {
      grid-template-columns: 1fr;
      gap: 28px;
      padding: 96px 0;
    }
  }
  @media (max-width: 560px) {
    .hero {
      padding-top: 64px;
    }
    .lede {
      font-size: 17px;
    }
    .pr {
      margin-top: 56px;
    }
    .pr-head {
      flex-direction: column;
      align-items: flex-start;
    }
    .diff {
      font-size: 14px;
    }
    .diff p {
      grid-template-columns: 36px 1fr;
    }
    .close-in {
      padding: 56px 0 40px;
    }
    .pp-foot-in {
      flex-wrap: wrap;
      padding: 18px 0;
      gap: 10px 20px;
    }
    .pp-foot-in nav {
      margin-left: 0;
    }
  }
</style>
