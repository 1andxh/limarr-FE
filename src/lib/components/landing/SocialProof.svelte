<script lang="ts">
  type Voice = {
    id: string;
    initials: string;
    name: string;
    role: string;
    color: string;
    quote: string;
    teaser: string;
    proofKind: 'timeline' | 'diff' | 'split';
    proofLabel: string;
  };

  const voices: Voice[] = [
    {
      id: 'amara',
      initials: 'AK',
      name: 'Amara Kingsford',
      role: 'Essayist & independent researcher',
      color: 'var(--accent)',
      quote:
        "I rewrote my introduction four times over two weeks. With Limarr I could actually see what I'd lost — and get it back. That alone changed how I write.",
      teaser: 'Version tree, every word recoverable',
      proofKind: 'timeline',
      proofLabel: 'The actual version history'
    },
    {
      id: 'tunde',
      initials: 'TM',
      name: 'Tunde Mensah',
      role: 'Novelist, Lagos',
      color: 'var(--jade)',
      quote:
        'My editor used to send me a Google Doc full of comments. Now she opens a proposal and I can see exactly what she changed, line by line, before I decide.',
      teaser: 'Line-by-line proposals, my choice to merge',
      proofKind: 'diff',
      proofLabel: 'The exact proposal, reviewed'
    },
    {
      id: 'remi',
      initials: 'RO',
      name: 'Remi Osei',
      role: 'Academic writer & lecturer',
      color: 'var(--plum)',
      quote:
        "I published version two of a piece I thought was finished. The ability to keep writing without touching what readers already saw — I didn't know I needed that.",
      teaser: 'Draft evolves, readers see stability',
      proofKind: 'split',
      proofLabel: 'What changed, what stayed put'
    }
  ];

  let activeIndex = $state(0);
  const active = $derived(voices[activeIndex]);
</script>

<section class="lp-voices" id="lp-voices">
  <div class="lp-voices-inner">
    <p class="lp-voices-eyebrow">What writers are saying</p>

    <div class="lp-voices-spot">
      <div class="lp-voices-spot-list" role="tablist" aria-label="Writer testimonials">
        {#each voices as voice, i (voice.id)}
          <button
            type="button"
            class="lp-voices-spot-item"
            class:active={i === activeIndex}
            style="--voice-color: {voice.color}"
            role="tab"
            aria-selected={i === activeIndex}
            onclick={() => (activeIndex = i)}
          >
            <span class="lp-voices-av">{voice.initials}</span>
            <span class="lp-voices-spot-item-meta">
              <span class="lp-voices-spot-item-name">{voice.name}</span>
              <span class="lp-voices-spot-item-role">{voice.role}</span>
              {#if i === activeIndex}
                <span class="lp-voices-spot-item-teaser">→ {voice.teaser}</span>
              {/if}
            </span>
          </button>
        {/each}
      </div>

      <div class="lp-voices-spot-story" style="--voice-color: {active.color}">
        <blockquote class="lp-voices-spot-quote">{active.quote}</blockquote>
        <div class="lp-voices-spot-attr">
          <span class="lp-voices-av small">{active.initials}</span>
          <div>
            <div class="lp-voices-spot-attr-name">{active.name}</div>
            <div class="lp-voices-spot-attr-role">{active.role}</div>
          </div>
        </div>

        <div class="lp-voices-proof">
          <div class="lp-voices-proof-label">{active.proofLabel}</div>
          {#if active.proofKind === 'timeline'}
            <div class="lp-voices-proof-row current">
              <span>v4 · draft</span><span>editing now</span>
            </div>
            <div class="lp-voices-proof-row published">
              <span>v3 · published</span><span>what readers see</span>
            </div>
            <div class="lp-voices-proof-row"><span>v2</span><span>4d ago</span></div>
            <div class="lp-voices-proof-row">
              <span>v1 · initial draft</span><span>12d ago</span>
            </div>
          {:else if active.proofKind === 'diff'}
            <div class="lp-voices-proof-diff-line del">
              − reportedly lack recursion in their grammar
            </div>
            <div class="lp-voices-proof-diff-line add">
              + reportedly lack recursion — contested since 2009
            </div>
            <div class="lp-voices-proof-note">
              "Can we soften 'contested'? 'Debated' feels more neutral."
            </div>
          {:else if active.proofKind === 'split'}
            <div class="lp-voices-proof-row published">
              <span>v3 · published</span><span>frozen — what readers see</span>
            </div>
            <div class="lp-voices-proof-row current">
              <span>v4 · draft</span><span>evolving, privately</span>
            </div>
          {/if}
        </div>
      </div>
    </div>
  </div>
</section>
