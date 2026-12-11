<script lang="ts">
  import type { Snippet } from 'svelte';
  import '$lib/styles/paper.css';
  import PaperNav from './PaperNav.svelte';

  let { signedIn = false, children }: { signedIn?: boolean; children: Snippet } = $props();
</script>

<div class="pp auth">
  <PaperNav {signedIn} />
  <main class="pp-wrap auth-main">
    <section class="auth-card pp-rise">
      {@render children()}
    </section>
  </main>
  <footer class="auth-foot">
    <a href="/">Limarr</a> · <a href="/read">Read published work</a>
  </footer>
</div>

<style>
  .auth {
    display: flex;
    flex-direction: column;
  }
  .auth-main {
    flex: 1;
    display: grid;
    place-items: start center;
    padding: clamp(40px, 9vh, 96px) 0 80px;
  }
  .auth-card {
    width: min(420px, 100%);
    padding: 36px 32px 32px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    box-shadow: var(--pp-shadow);
  }
  .auth-card :global(h1) {
    margin: 0 0 6px;
    font-size: 30px;
    font-weight: 600;
    line-height: 1.1;
    letter-spacing: -0.035em;
    text-wrap: balance;
  }
  .auth-card :global(h1 + p) {
    margin: 0 0 28px;
    color: var(--ink-muted);
  }
  .auth-card :global(p) {
    margin: 0 0 16px;
  }
  .auth-card :global(.pp-form) {
    display: grid;
    gap: 16px;
  }
  .auth-card :global(.pp-field) {
    display: grid;
    gap: 6px;
  }
  .auth-card :global(.pp-field label) {
    font-size: 14px;
    font-weight: 500;
  }
  .auth-card :global(.pp-field input) {
    height: 42px;
    padding: 0 12px;
    font: inherit;
    font-size: 15px;
    color: var(--ink);
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 10px;
    outline: none;
    transition:
      border-color 150ms ease,
      box-shadow 150ms ease;
  }
  .auth-card :global(.pp-field input:hover) {
    border-color: var(--ink-faint);
  }
  .auth-card :global(.pp-field input:focus-visible) {
    border-color: var(--ink);
    box-shadow: 0 0 0 3px var(--accent-light);
  }
  .auth-card :global(.pp-form .pp-btn),
  .auth-card :global(.pp-btn.is-wide) {
    width: 100%;
  }
  .auth-card :global(.pp-error) {
    margin: 0;
    padding: 10px 12px;
    font-size: 14px;
    color: var(--ink);
    border: 1px solid var(--accent);
    border-left-width: 3px;
    border-radius: 8px;
    background: var(--accent-light);
  }
  .auth-card :global(.pp-or) {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 12px;
    margin: 20px 0;
    font-size: 13px;
    color: var(--ink-muted);
  }
  .auth-card :global(.pp-or)::before,
  .auth-card :global(.pp-or)::after {
    content: '';
    border-top: 1px solid var(--border);
  }
  .auth-card :global(.pp-alt) {
    margin: 24px 0 0;
    font-size: 14px;
    text-align: center;
    color: var(--ink-muted);
  }
  .auth-card :global(.pp-alt a) {
    color: var(--ink);
    font-weight: 500;
    text-decoration: underline;
    text-decoration-color: var(--border);
    text-underline-offset: 3px;
    transition: text-decoration-color 150ms ease;
  }
  .auth-card :global(.pp-alt a:hover) {
    text-decoration-color: currentColor;
  }
  .auth-foot {
    padding: 0 0 28px;
    text-align: center;
    font-size: 13px;
    color: var(--ink-faint);
  }
  .auth-foot a {
    color: var(--ink-muted);
    text-decoration: none;
  }
  .auth-foot a:hover {
    color: var(--ink);
  }
  @media (max-width: 560px) {
    .auth-main {
      padding: 28px 0 56px;
    }
    .auth-card {
      padding: 28px 20px 24px;
    }
  }
</style>
