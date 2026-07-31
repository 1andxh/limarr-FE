<script lang="ts">
  type Voice = {
    id: string;
    initials: string;
    name: string;
    role: string;
    quote: string;
    teaser: string;
  };

  const voices: Voice[] = [
    {
      id: 'amara',
      initials: 'AK',
      name: 'Amara Kingsford',
      role: 'Essayist & independent researcher',
      quote:
        "I rewrote my introduction four times over two weeks. With Limarr I could actually see what I'd lost — and get it back. That alone changed how I write.",
      teaser: 'Version tree, every word recoverable'
    },
    {
      id: 'tunde',
      initials: 'TM',
      name: 'Tunde Mensah',
      role: 'Novelist, Lagos',
      quote:
        'My editor used to send me a Google Doc full of comments. Now she opens a proposal and I can see exactly what she changed, line by line, before I decide.',
      teaser: 'Line-by-line proposals, my choice to merge'
    },
    {
      id: 'remi',
      initials: 'RO',
      name: 'Remi Osei',
      role: 'Academic writer & lecturer',
      quote:
        "I published version two of a piece I thought was finished. The ability to keep writing without touching what readers already saw — I didn't know I needed that.",
      teaser: 'Draft evolves, readers see stability'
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

      <div class="lp-voices-spot-story">
        <blockquote class="lp-voices-spot-quote">{active.quote}</blockquote>
        <div class="lp-voices-spot-attr">
          <span class="lp-voices-av small">{active.initials}</span>
          <div>
            <div class="lp-voices-spot-attr-name">{active.name}</div>
            <div class="lp-voices-spot-attr-role">{active.role}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
