/* ══════════════════════════════════════════════════════
   Limarr — app.js v3.0
   Modern Editorial Interface — Interactive Layer

   New in v3.0:
   - Comment threads on proposals (inline + general)
   - Redesigned Voices testimonials (asymmetric editorial)
   - Redesigned Features (alternating full-bleed chapters)
   - Dark mode toggle with persistence
   - Reading progress bar
   - Floating table of contents
   - Font size controls for readers
   - Editor focus mode
   - Staggered card animations
   - Scroll-triggered TOC visibility
   - Keyboard shortcuts
══════════════════════════════════════════════════════ */


/* ══════════════════════════════════════════════════
   1. SEED DATA
══════════════════════════════════════════════════════ */

const SEED_ARTICLES = [
  {
    id: 'a1',
    title: 'The Architecture of Forgotten Languages',
    excerpt: 'There is a language spoken only in the spaces between words — the soft architecture of breath before utterance, the grammar of hesitation. Linguists call these phenomena paralinguistic features, but the term feels clinical for something that carries the full weight of what we cannot say.',
    author: 'Amara K.',
    authorInitials: 'AK',
    authorColor: '#b85c2a',
    version: 'v4',
    published: 'Jun 29',
    words: 2847,
    tag: 'Linguistics',
    featured: true,
    body: [
      { type: 'h2', text: 'I. The Breath Between Words' },
      { type: 'p',  text: 'There is a language spoken only in the spaces between words — the soft architecture of breath before utterance, the grammar of hesitation. Linguists call these phenomena paralinguistic features, but the term feels clinical for something that carries the full weight of what we cannot say.' },
      { type: 'p',  text: 'In Mandarin, a rising tone on the syllable mā yields mother; a falling tone, to scold. This tonal precision is one face of what linguists call the prosodic layer — the musical strata beneath meaning that most of us process without knowing we do so.' },
      { type: 'h2', text: 'II. What the Tongue Remembers' },
      { type: 'p',  text: 'Ubykh, a language of the Caucasus, died with its last native speaker in 1992. It had between eighty and eighty-four consonants, depending on how dialect variants are grouped. No recording fully captures what it sounded like when spoken in full rhetorical flight.' },
      { type: 'p',  text: 'The Pirahã of the Amazon, studied controversially by Daniel Everett, reportedly lack recursion — the embedding of clauses within clauses that many linguists once held to be universal. Everett\'s claim, contested sharply since 2009, remains one of the most heated debates in modern linguistics.' },
      { type: 'p',  text: 'Whether this is true remains debated. But the possibility alone unsettles something foundational in how we understand the relationship between language and mind.' },
    ]
  },
  {
    id: 'a2',
    title: 'On the Weight of Silence',
    excerpt: 'Silence is not the absence of sound but a presence in its own right — a field with texture, duration, and intent. The silence before a sentence means something different from the silence after one.',
    author: 'Amara K.',
    authorInitials: 'AK',
    authorColor: '#b85c2a',
    version: 'v2',
    published: 'Jun 22',
    words: 1540,
    tag: 'Essay',
    featured: false,
    body: [
      { type: 'p',  text: 'Silence is not the absence of sound but a presence in its own right — a field with texture, duration, and intent. The silence before a sentence means something different from the silence after one. The pause between a question and its answer is alive with probability.' },
      { type: 'h2', text: 'The Grammar of Pauses' },
      { type: 'p',  text: 'John Cage, composing his famous 4\'33", was not presenting emptiness. He was framing the ambient world as music: the shuffle of programmes, the cough from the third row, a car passing outside the hall.' },
      { type: 'p',  text: 'In Japanese, the concept of ma — often translated as negative space or interval — functions architecturally. It is the void that gives the room its shape, the rest that gives the phrase its rhythm.' },
    ]
  },
  {
    id: 'a3',
    title: 'Cartography of Dreams',
    excerpt: 'If we could map the topography of a night\'s dreaming — charting its rivers, its sudden chasms, its familiar streets rearranged by logic that feels, in the moment, completely coherent — what kind of atlas would we find ourselves inside?',
    author: 'Tunde M.',
    authorInitials: 'TM',
    authorColor: '#2a6b5c',
    version: 'v3',
    published: 'Jun 18',
    words: 2100,
    tag: 'Creative',
    featured: false,
    body: [
      { type: 'p',  text: 'If we could map the topography of a night\'s dreaming — charting its rivers, its sudden chasms, its familiar streets rearranged by logic that feels completely coherent — what kind of atlas would we find ourselves inside?' },
      { type: 'h2', text: 'The Territory' },
      { type: 'p',  text: 'The house keeps adding rooms. This is the oldest dream-motif I know: the door you\'ve never noticed, behind it a whole wing unaccounted for. In the dream it feels like discovery. In the morning it feels like something about the self that hasn\'t yet been furnished.' },
      { type: 'p',  text: 'Freud would have answers. His answers were too neat. I prefer the rawer version: that some part of the mind builds what the waking mind cannot afford to.' },
    ]
  },
  {
    id: 'a4',
    title: 'The Iron Pastoral',
    excerpt: 'The pastoral tradition romanticises the countryside as a refuge from urban disorder. But the English countryside that poets praised was already, by the seventeenth century, a managed and contested space — enclosed, drained, and surveyed.',
    author: 'Remi O.',
    authorInitials: 'RO',
    authorColor: '#5c3a7a',
    version: 'v1',
    published: 'Jun 10',
    words: 1880,
    tag: 'History',
    featured: false,
    body: [
      { type: 'p',  text: 'The pastoral tradition romanticises the countryside as a refuge from urban disorder. But the English countryside that poets praised was already, by the seventeenth century, a managed and contested space — enclosed, drained, and surveyed.' },
      { type: 'h2', text: 'What the Enclosure Acts Took' },
      { type: 'p',  text: 'Between 1750 and 1850, over 4000 Enclosure Acts passed through Parliament, reorganising something like a sixth of England\'s land. Common land was absorbed into private holdings. The poem about the peaceful field was often written after its commons had already been fenced.' },
      { type: 'p',  text: 'Oliver Goldsmith\'s The Deserted Village (1770) mourns a lost rural community even as the forces displacing that community were being celebrated elsewhere as progress.' },
    ]
  },
];

const SEED_PROPOSALS = [
  {
    id: 'prop-1',
    title: 'Revised opening — paralinguistic framing',
    description: 'Expands the Mandarin tonal example and reframes the opening argument. Adds the mā/mǎ example inline.',
    author: 'Tunde Mensah',
    authorInitials: 'TM',
    authorColor: '#2a6b5c',
    age: '4h ago',
    status: 'open',
    additions: 5,
    deletions: 5,
    diffExpanded: false,
    commentsExpanded: false,
    diff: [
      { t: 'ctx', n: '1', text: 'There is a language spoken only in the spaces between words —' },
      { t: 'del', n: '2', text: 'the soft architecture of breath before utterance, the grammar of hesitation. Linguists call these phenomena paralinguistic features, but the term feels clinical' },
      { t: 'add', n: '2', text: 'the soft architecture of breath before utterance. In Mandarin, a rising tone on mā yields mother; a falling tone, to scold. This is what linguists call paralinguistic features — a term that feels clinical' },
      { t: 'ctx', n: '3', text: 'for something that carries the full weight of what we cannot say.' },
    ],
    comments: [
      {
        id: 'c1-1',
        author: 'Tunde Mensah',
        initials: 'TM',
        color: '#2a6b5c',
        text: 'The mā/mǎ example was buried in §II. Moving it inline makes the opening argument self-contained. Readers shouldn\'t have to wait 800 words for the tonal payoff.',
        age: '3h ago',
        resolved: false,
        inline: false
      },
      {
        id: 'c1-2',
        author: 'Amara K.',
        initials: 'AK',
        color: '#b85c2a',
        text: 'Good call. But "yields mother; a falling tone, to scold" — the parallel structure breaks. Can we keep the rhythm?',
        age: '2h ago',
        resolved: false,
        inline: false
      },
      {
        id: 'c1-3',
        author: 'Tunde Mensah',
        initials: 'TM',
        color: '#2a6b5c',
        text: 'Revised: "yields mother; a falling tone, scolds." See updated diff above.',
        age: '1h ago',
        resolved: true,
        inline: false
      }
    ]
  },
  {
    id: 'prop-2',
    title: 'Correct Ubykh consonant count',
    description: 'Phonological sources put the count at 80–84 depending on dialect grouping. Proposes a range with context.',
    author: 'Remi Osei',
    authorInitials: 'RO',
    authorColor: '#5c3a7a',
    age: '1d ago',
    status: 'open',
    additions: 2,
    deletions: 1,
    diffExpanded: false,
    commentsExpanded: false,
    diff: [
      { t: 'ctx', n: '1', text: 'Ubykh, a language of the Caucasus, died with its last native speaker in 1992.' },
      { t: 'del', n: '2', text: 'It had eighty-four consonants.' },
      { t: 'add', n: '2', text: 'It had between eighty and eighty-four consonants, depending on how dialect variants are grouped.' },
      { t: 'ctx', n: '3', text: 'No recording fully captures what it sounded like in full rhetorical flight.' },
    ],
    comments: [
      {
        id: 'c2-1',
        author: 'Remi Osei',
        initials: 'RO',
        color: '#5c3a7a',
        text: 'Source: Comrie & Matthews (1990) and later work by Fenwick. The 84 count includes lateral fricative variants that some analyses treat as allophones.',
        age: '1d ago',
        resolved: false,
        inline: false
      }
    ]
  },
  {
    id: 'prop-3',
    title: 'Soften the Everett claim',
    description: 'Adds hedging language around the Pirahã recursion argument and notes the 2009 follow-up debate.',
    author: 'Kwame A.',
    authorInitials: 'KA',
    authorColor: '#7a5a10',
    age: '2d ago',
    status: 'open',
    additions: 3,
    deletions: 2,
    diffExpanded: false,
    commentsExpanded: false,
    diff: [
      { t: 'ctx', n: '1', text: 'The Pirahã of the Amazon, studied controversially by Daniel Everett,' },
      { t: 'del', n: '2', text: 'reportedly lack recursion in their grammar — the ability to embed clauses that Chomsky argued was universal.' },
      { t: 'add', n: '2', text: 'reportedly lack recursion — the embedding of clauses within clauses. Everett\'s claim, contested sharply since 2009, remains one of the most heated debates in modern linguistics.' },
      { t: 'ctx', n: '3', text: 'Whether this is true remains debated, but the possibility alone unsettles something foundational.' },
    ],
    comments: [
      {
        id: 'c3-1',
        author: 'Kwame A.',
        initials: 'KA',
        color: '#7a5a10',
        text: 'The original phrasing made it sound like Everett\'s view was settled. The 2009 Nevins et al. response and subsequent back-and-forth needs to be acknowledged.',
        age: '2d ago',
        resolved: false,
        inline: false
      },
      {
        id: 'c3-2',
        author: 'Amara K.',
        initials: 'AK',
        color: '#b85c2a',
        text: '@Kwame A. Agreed. I\'d also suggest we mention that Everett\'s 2005 paper was the original claim, not 2009. The 2009 date refers to the counter-response.',
        age: '1d ago',
        resolved: false,
        inline: false
      }
    ]
  },
];

const SEED_CONTRIBUTORS = [
  { id: 'c1', initials: 'TM', color: '#2a6b5c', name: 'Tunde Mensah', email: 't.mensah@example.com', openProposals: 1, mergedProposals: 2, status: 'active' },
  { id: 'c2', initials: 'RO', color: '#5c3a7a', name: 'Remi Osei',    email: 'r.osei@example.com',    openProposals: 2, mergedProposals: 0, status: 'active' },
  { id: 'c3', initials: 'KA', color: '#7a5a10', name: 'Kwame Asante', email: 'k.asante@example.com', openProposals: 1, mergedProposals: 1, status: 'active' },
];

const SEED_DIFFS = {
  'v3-v4': {
    title: 'Comparing v3 → v4',
    additions: 8, deletions: 3,
    lines: [
      { t: 'hdr', text: '@@ §II. What the Tongue Remembers @@' },
      { t: 'ctx', n: '12', text: '  The Pirahã of the Amazon, studied controversially by Daniel Everett,' },
      { t: 'del', n: '13', text: '  reportedly lack recursion in their grammar — the ability to embed clauses' },
      { t: 'del', n: '14', text: '  within clauses that Chomsky once argued was the universal bedrock of language.' },
      { t: 'add', n: '13', text: '  reportedly lack recursion — the embedding of clauses within clauses that many' },
      { t: 'add', n: '14', text: '  linguists once held to be universal. Everett\'s claim, contested sharply since' },
      { t: 'add', n: '15', text: '  2009, remains one of the most heated debates in modern linguistics.' },
      { t: 'ctx', n: '16', text: '  Whether this is true remains debated, but the possibility alone unsettles' },
      { t: 'ctx', n: '17', text: '  something foundational in how we understand language and mind.' },
    ]
  },
  'v2-v3': {
    title: 'Comparing v2 → v3',
    additions: 2, deletions: 1,
    lines: [
      { t: 'hdr', text: '@@ §II. What the Tongue Remembers @@' },
      { t: 'ctx', n: '8',  text: '  Ubykh, a language of the Caucasus, died with its last native speaker in 1992.' },
      { t: 'del', n: '9',  text: '  It had eighty-four consonants.' },
      { t: 'add', n: '9',  text: '  It had between eighty and eighty-four consonants, depending on how' },
      { t: 'add', n: '10', text: '  dialect variants are grouped — a range that speaks to the difficulty' },
      { t: 'ctx', n: '11', text: '  of fully cataloguing a language from outside its community of speakers.' },
    ]
  },
  'v1-v2': {
    title: 'Comparing v1 → v2',
    additions: 5, deletions: 5,
    lines: [
      { t: 'hdr', text: '@@ §I. The Breath Between Words @@' },
      { t: 'del', n: '1', text: '  Words are only part of what we say.' },
      { t: 'del', n: '2', text: '  The rest lives in tone and rhythm.' },
      { t: 'add', n: '1', text: '  There is a language spoken only in the spaces between words —' },
      { t: 'add', n: '2', text: '  the soft architecture of breath before utterance, the grammar of hesitation.' },
      { t: 'ctx', n: '3', text: '  Linguists call these phenomena paralinguistic features, but the term feels' },
      { t: 'ctx', n: '4', text: '  clinical for something that carries the full weight of what we cannot say.' },
    ]
  }
};


/* ══════════════════════════════════════════════════
   2. APPLICATION STATE
══════════════════════════════════════════════════════ */

const state = {
  screen: 'landing',
  reader: {
    articles: SEED_ARTICLES,
    activeFilter: 'All',
    openArticleId: null,
    fontSize: 16,
  },
  app: {
    activeTab: 'editor',
    proposals: SEED_PROPOSALS,
    contributors: SEED_CONTRIBUTORS,
    diff: {
      visible: false,
      activeView: 'unified',
      data: null,
    },
    focusMode: false,
  },
  ui: {
    darkMode: false,
    scrollProgress: 0,
    tocVisible: false,
  },
  toast: {
    visible: false,
    message: '',
    color: 'var(--accent)',
    _timer: null,
  },
};


/* ══════════════════════════════════════════════════
   3. RENDER HELPERS
══════════════════════════════════════════════════════ */

function _escape(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function _articleCardHTML(article, index) {
  const featured = article.featured && index === 0 ? 'rd-card-featured' : '';
  return `
    <div class="rd-card ${featured}" onclick="action.openArticle('${_escape(article.id)}')" style="animation: fadeInUp 0.5s ease ${index * 60}ms forwards; opacity: 0;">
      <div class="rd-card-main">
        <div class="rd-card-meta">
          <span class="rd-card-author">
            <span class="rd-card-author-av" style="background:${_escape(article.authorColor)}">${_escape(article.authorInitials)}</span>
            ${_escape(article.author)}
          </span>
          <span class="rd-card-tag">${_escape(article.tag)}</span>
          <span class="rd-card-tag">${_escape(article.published)}</span>
        </div>
        <div class="rd-card-title">${_escape(article.title)}</div>
        <div class="rd-card-excerpt">${_escape(article.excerpt)}</div>
        <div class="rd-card-footer">
          <span class="rd-card-stat">${article.words.toLocaleString()} words</span>
          <span class="rd-card-stat">${_escape(article.version)}</span>
          <button class="rd-card-read-btn">Read →</button>
        </div>
      </div>
    </div>`;
}

function _articleBodyHTML(body) {
  return body.map((b, i) =>
    b.type === 'h2'
      ? `<h2 id="section-${i}">${_escape(b.text)}</h2>`
      : `<p>${_escape(b.text)}</p>`
  ).join('');
}

function _buildTOC(body) {
  const headings = body.filter(b => b.type === 'h2' || b.type === 'h3');
  if (headings.length === 0) return '';
  return headings.map((h, i) => {
    const indent = h.type === 'h3' ? 'h3' : 'h2';
    return `<a class="floating-toc-item ${indent}" onclick="action.scrollToSection('section-${body.indexOf(h)}')">${_escape(h.text)}</a>`;
  }).join('');
}

function _estimateReadTime(words) {
  const minutes = Math.ceil(words / 200);
  return minutes + ' min read';
}

function _commentThreadHTML(comments, proposalId) {
  if (!comments || comments.length === 0) return '';
  const resolvedCount = comments.filter(c => c.resolved).length;
  const totalCount = comments.length;

  const commentsHTML = comments.map(c => {
    const resolvedClass = c.resolved ? 'comment-resolved' : '';
    const resolvedBadge = c.resolved ? '<span class="comment-resolved-badge">✓ resolved</span>' : '';
    return `
      <div class="comment-item ${resolvedClass}">
        <div class="comment-avatar" style="background:${_escape(c.color)}">${_escape(c.initials)}</div>
        <div class="comment-content">
          <div class="comment-header">
            <span class="comment-author">${_escape(c.author)}</span>
            <span class="comment-age">${_escape(c.age)}</span>
            ${resolvedBadge}
          </div>
          <div class="comment-text">${_escape(c.text)}</div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="comment-thread">
      <div class="comment-thread-header">
        <span class="comment-thread-label">Discussion</span>
        <span class="comment-thread-count">${totalCount} comment${totalCount !== 1 ? 's' : ''}${resolvedCount > 0 ? ` · ${resolvedCount} resolved` : ''}</span>
      </div>
      <div class="comment-list">
        ${commentsHTML}
      </div>
      <div class="comment-input-area">
        <div class="comment-input-avatar" style="background:var(--accent)">AK</div>
        <input type="text" class="comment-input" placeholder="Add a comment... (use @ to mention)" onkeydown="if(event.key==='Enter'){action.addComment('${proposalId}',this.value);this.value='';}">
      </div>
    </div>
  `;
}

function _proposalCardHTML(p) {
  if (p.status === 'merged') {
    return `
      <div class="proposal-card" id="${p.id}">
        <div class="proposal-icon merged">✓</div>
        <div class="proposal-body">
          <div class="proposal-title">${_escape(p.title)}</div>
          <div class="proposal-footer">
            <span class="proposal-by">${_escape(p.author)}</span>
            <span class="pill" style="background:var(--plum-light);color:var(--plum)">merged</span>
          </div>
        </div>
        <div class="proposal-actions">
          <span style="font-family:var(--font-mono);font-size:11px;color:var(--jade);">Merged into draft ✓</span>
        </div>
      </div>`;
  }

  if (p.status === 'rejected') {
    return `
      <div class="proposal-card" id="${p.id}">
        <div class="proposal-icon rejected">✕</div>
        <div class="proposal-body">
          <div class="proposal-title">${_escape(p.title)}</div>
          <div class="proposal-footer">
            <span class="proposal-by">${_escape(p.author)}</span>
            <span class="pill" style="background:var(--danger-light);color:var(--danger)">rejected</span>
          </div>
        </div>
        <div class="proposal-actions">
          <span style="font-family:var(--font-mono);font-size:11px;color:var(--danger);">Rejected</span>
        </div>
      </div>`;
  }

  const diffHTML = p.diffExpanded ? _inlineDiffHTML(p.diff) : '';
  const commentsHTML = p.commentsExpanded && p.comments ? _commentThreadHTML(p.comments, p.id) : '';
  const commentCount = p.comments ? p.comments.length : 0;
  const resolvedCount = p.comments ? p.comments.filter(c => c.resolved).length : 0;

  return `
    <div class="proposal-card" id="${p.id}">
      <div class="proposal-icon open"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/></svg></div>
      <div class="proposal-body">
        <div class="proposal-title">${_escape(p.title)}</div>
        <div class="proposal-desc">${_escape(p.description)}</div>
        <div class="proposal-footer">
          <span class="proposal-by">by ${_escape(p.author)} · ${_escape(p.age)}</span>
          <span class="pill pill-draft">open</span>
          <span class="proposal-diff diff-add">+${p.additions}</span>
          <span class="proposal-diff diff-del">−${p.deletions}</span>
          <button class="proposal-comment-toggle" onclick="action.toggleComments('${p.id}')">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px;"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>${commentCount}${resolvedCount > 0 ? ` · ${resolvedCount} resolved` : ''}
          </button>
        </div>
        ${diffHTML}
        ${commentsHTML}
      </div>
      <div class="proposal-actions">
        <button class="btn-sm btn-sm-jade"   onclick="action.mergeProposal('${p.id}')">Accept</button>
        <button class="btn-sm btn-sm-ghost"  onclick="action.toggleDiff('${p.id}')">
          ${p.diffExpanded ? 'Hide diff' : 'View diff'}
        </button>
        <button class="btn-sm btn-sm-danger" onclick="action.rejectProposal('${p.id}')">Reject</button>
      </div>
    </div>`;
}

function _inlineDiffHTML(lines) {
  const rows = lines.map(l => {
    const cls   = l.t === 'add' ? 'diff-line-add' : l.t === 'del' ? 'diff-line-del' : 'diff-line-ctx';
    const sym   = l.t === 'add' ? '+'             : l.t === 'del' ? '−'             : ' ';
    return `<div class="diff-line ${cls}"><span class="diff-line-num">${_escape(l.n || '')}</span>${sym} ${_escape(l.text)}</div>`;
  }).join('');
  return `<div class="diff-block">${rows}</div>`;
}

function _contribRowHTML(c) {
  const opacity = c.status === 'revoked' ? 'opacity:0.35;' : '';
  return `
    <div class="ct-row" style="${opacity}">
      <div class="mini-avatar" style="background:${_escape(c.color)}">${_escape(c.initials)}</div>
      <div class="ct-name">${_escape(c.name)}</div>
      <div class="ct-email">${_escape(c.email)}</div>
      <div style="width:140px;font-family:var(--font-mono);font-size:12px;color:var(--ink-muted)">
        ${c.openProposals} open · ${c.mergedProposals} merged
      </div>
      <div class="ct-status" style="width:80px;">${_escape(c.status)}</div>
      <div style="width:80px;">
        ${c.status !== 'revoked'
          ? `<button class="btn-sm btn-sm-danger" onclick="action.revokeContrib('${c.id}')">Revoke</button>`
          : `<button class="btn-sm btn-sm-ghost" disabled>Revoked</button>`
        }
      </div>
    </div>`;
}

function _unifiedDiffHTML(lines) {
  return lines.map(l => {
    if (l.t === 'hdr') return `<div class="diff-line-hdr">${_escape(l.text)}</div>`;
    const cls = l.t === 'add' ? 'diff-line-add' : l.t === 'del' ? 'diff-line-del' : 'diff-line-ctx';
    const sym = l.t === 'add' ? '+'             : l.t === 'del' ? '−'             : ' ';
    return `<div class="diff-line-row ${cls}"><div class="diff-lnum">${_escape(l.n || '')}</div><div class="diff-ltext">${sym} ${_escape(l.text.trim())}</div></div>`;
  }).join('');
}

function _splitDiffHTML(lines) {
  const lefts = [], rights = [];
  lines.forEach(l => {
    if      (l.t === 'del') { lefts.push(l); }
    else if (l.t === 'add') { rights.push(l); }
    else if (l.t === 'ctx') { lefts.push(l); rights.push(l); }
  });
  const col = (rows, label) => `
    <div class="diff-split-col">
      <div class="diff-split-header">${_escape(label)}</div>
      ${rows.map(l => {
        const cls = l.t === 'del' ? 'del' : l.t === 'add' ? 'add' : '';
        return `<div class="diff-split-line ${cls}"><div class="diff-split-num">${_escape(l.n || '')}</div><div class="diff-split-text">${_escape(l.text.trim())}</div></div>`;
      }).join('')}
    </div>`;
  return col(lefts, 'Before') + col(rights, 'After');
}


/* ══════════════════════════════════════════════════
   4. RENDER — SCREEN / NAVIGATION
══════════════════════════════════════════════════════ */

function renderScreen() {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById('screen-' + state.screen);
  if (el) { el.classList.add('active'); window.scrollTo(0, 0); }
}


/* ══════════════════════════════════════════════════
   5. RENDER — READER FEED
══════════════════════════════════════════════════════ */

function renderReaderFeed() {
  const { articles, activeFilter, openArticleId } = state.reader;

  document.getElementById('rd-feed-view').style.display    = openArticleId ? 'none' : '';
  document.getElementById('rd-article-view').style.display = openArticleId ? 'block' : 'none';

  if (openArticleId) { renderArticle(); return; }

  document.querySelectorAll('.rd-filter-chip').forEach(c => {
    c.classList.toggle('active', c.dataset.tag === activeFilter);
  });

  const filtered = activeFilter === 'All'
    ? articles
    : articles.filter(a => a.tag === activeFilter);

  document.getElementById('rd-result-count').textContent =
    filtered.length + ' piece' + (filtered.length !== 1 ? 's' : '');

  document.getElementById('rd-feed').innerHTML =
    filtered.map((a, i) => _articleCardHTML(a, i)).join('');
}


/* ══════════════════════════════════════════════════
   6. RENDER — READER ARTICLE
══════════════════════════════════════════════════════ */

function renderArticle() {
  const article = state.reader.articles.find(a => a.id === state.reader.openArticleId);
  if (!article) return;

  document.getElementById('rd-article-title').textContent       = article.title;
  document.getElementById('rd-article-tag').textContent         = article.tag;
  document.getElementById('rd-article-av').style.background     = article.authorColor;
  document.getElementById('rd-article-av').textContent          = article.authorInitials;
  document.getElementById('rd-article-author-name').textContent = article.author;
  document.getElementById('rd-article-date').textContent        = 'Published ' + article.published;
  document.getElementById('rd-article-body').innerHTML          = _articleBodyHTML(article.body);
  document.getElementById('rd-article-version').textContent     = article.version + ' · published';
  document.getElementById('rd-article-words').textContent       = article.words.toLocaleString() + ' words';
  document.getElementById('rd-article-read-time').textContent   = _estimateReadTime(article.words);

  // Build and show TOC
  const tocContent = _buildTOC(article.body);
  const tocEl = document.getElementById('floating-toc-content');
  const tocContainer = document.getElementById('floating-toc');
  if (tocEl && tocContent) {
    tocEl.innerHTML = tocContent;
    tocContainer.classList.add('visible');
  }

  // Apply font size
  const bodyEl = document.getElementById('rd-article-body');
  bodyEl.className = 'rd-article-body fs-' + state.reader.fontSize;

  // Update font size buttons
  document.querySelectorAll('.font-size-btn').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.size) === state.reader.fontSize);
  });

  document.getElementById('screen-reader').scrollTo(0, 0);
}


/* ══════════════════════════════════════════════════
   7. RENDER — APP TABS
══════════════════════════════════════════════════════ */

function renderTabs() {
  ['editor', 'proposals', 'versions', 'contributors'].forEach(t => {
    document.getElementById('tab-' + t).classList.toggle('active', t === state.app.activeTab);
    document.getElementById('panel-' + t).classList.toggle('active', t === state.app.activeTab);
  });
}


/* ══════════════════════════════════════════════════
   8. RENDER — PROPOSALS
══════════════════════════════════════════════════════ */

function renderProposals() {
  const openCount = state.app.proposals.filter(p => p.status === 'open').length;
  const badge = document.getElementById('tc-proposals');
  if (badge) badge.textContent = openCount;

  const list = document.getElementById('proposals-list');
  if (list) {
    list.innerHTML = state.app.proposals.map(_proposalCardHTML).join('');
  }

  const sideCount = document.getElementById('side-proposal-count');
  if (sideCount) sideCount.textContent = openCount + ' open proposal' + (openCount !== 1 ? 's' : '');
}


/* ══════════════════════════════════════════════════
   9. RENDER — CONTRIBUTORS
══════════════════════════════════════════════════════ */

function renderContributors() {
  const table = document.getElementById('contributors-body');
  if (table) {
    table.innerHTML = state.app.contributors.map(_contribRowHTML).join('');
  }
}


/* ══════════════════════════════════════════════════
   10. RENDER — DIFF VIEWER
══════════════════════════════════════════════════════ */

function renderDiff() {
  const { visible, activeView, data } = state.app.diff;
  const viewer = document.getElementById('diff-viewer');
  if (!viewer) return;

  viewer.style.display = visible && data ? 'block' : 'none';
  if (!visible || !data) return;

  document.getElementById('diff-viewer-title').textContent = data.title;
  document.getElementById('diff-stat-add').textContent     = '+' + data.additions + ' addition' + (data.additions !== 1 ? 's' : '');
  document.getElementById('diff-stat-del').textContent     = '−' + data.deletions + ' deletion' + (data.deletions !== 1 ? 's' : '');

  document.getElementById('diff-tab-unified').classList.toggle('active', activeView === 'unified');
  document.getElementById('diff-tab-split').classList.toggle('active',   activeView === 'split');
  document.getElementById('diff-pane-unified').classList.toggle('active', activeView === 'unified');
  document.getElementById('diff-pane-split').classList.toggle('active',   activeView === 'split');

  document.getElementById('diff-unified-content').innerHTML = _unifiedDiffHTML(data.lines);
  document.getElementById('diff-split-content').innerHTML   = _splitDiffHTML(data.lines);

  if (visible) {
    setTimeout(() => viewer.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
  }
}


/* ══════════════════════════════════════════════════
   11. RENDER — TOAST
══════════════════════════════════════════════════════ */

function renderToast() {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent              = state.toast.message;
  el.style.borderLeftColor    = state.toast.color;
  el.style.display            = state.toast.visible ? 'block' : 'none';
}


/* ══════════════════════════════════════════════════
   12. THEME MANAGEMENT
══════════════════════════════════════════════════════ */

function initTheme() {
  const saved = localStorage.getItem('limarr-theme');
  if (saved === 'dark') {
    state.ui.darkMode = true;
    document.documentElement.classList.add('dark');
  } else if (saved === 'light') {
    state.ui.darkMode = false;
  } else {
    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      state.ui.darkMode = true;
      document.documentElement.classList.add('dark');
    }
  }
  updateThemeIcons();
}

function toggleTheme() {
  state.ui.darkMode = !state.ui.darkMode;
  document.documentElement.classList.toggle('dark', state.ui.darkMode);
  localStorage.setItem('limarr-theme', state.ui.darkMode ? 'dark' : 'light');
  updateThemeIcons();
  _showToast(state.ui.darkMode ? 'Dark mode enabled' : 'Light mode enabled', 'var(--accent)');
}

function updateThemeIcons() {
  const sunSVG  = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  const moonSVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const icon = state.ui.darkMode ? sunSVG : moonSVG;
  ['theme-icon-landing', 'theme-icon-reader', 'theme-icon-article', 'theme-icon-app'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = icon;
  });
}


/* ══════════════════════════════════════════════════
   13. READING PROGRESS & SCROLL
══════════════════════════════════════════════════════ */

function initScrollTracking() {
  const readerScreen = document.getElementById('screen-reader');
  if (!readerScreen) return;

  readerScreen.addEventListener('scroll', () => {
    if (state.reader.openArticleId) {
      updateReadingProgress();
      updateTOCActiveState();
    }
  });
}

function updateReadingProgress() {
  const articleBody = document.getElementById('rd-article-body');
  const progressBar = document.getElementById('reading-progress');
  if (!articleBody || !progressBar) return;

  const rect = articleBody.getBoundingClientRect();
  const windowHeight = window.innerHeight;
  const articleTop = rect.top;
  const articleHeight = rect.height;

  let progress = 0;
  if (articleTop < windowHeight) {
    progress = Math.min(100, Math.max(0, ((windowHeight - articleTop) / (articleHeight + windowHeight - 200)) * 100));
  }

  progressBar.style.width = progress + '%';
}

function updateTOCActiveState() {
  const headings = document.querySelectorAll('.rd-article-body h2, .rd-article-body h3');
  const tocItems = document.querySelectorAll('.floating-toc-item');
  if (!headings.length || !tocItems.length) return;

  const scrollPos = window.innerHeight / 2;
  let activeIndex = -1;

  headings.forEach((h, i) => {
    const rect = h.getBoundingClientRect();
    if (rect.top <= scrollPos) {
      activeIndex = i;
    }
  });

  tocItems.forEach((item, i) => {
    item.classList.toggle('active', i === activeIndex);
  });
}


/* ══════════════════════════════════════════════════
   14. EDITOR FOCUS MODE
══════════════════════════════════════════════════════ */

let focusModeTimer = null;

function initFocusMode() {
  const editorBody = document.getElementById('editor-body');
  const editorWrap = document.getElementById('editor-wrap');
  if (!editorBody || !editorWrap) return;

  editorBody.addEventListener('input', () => {
    if (state.app.focusMode) return;
    // Reset timer on typing
    if (focusModeTimer) clearTimeout(focusModeTimer);
    focusModeTimer = setTimeout(() => {
      if (!state.app.focusMode) {
        // Optional: auto-enter focus mode after 3s of idle
        // toggleFocusMode();
      }
    }, 3000);
  });
}

function toggleFocusMode() {
  state.app.focusMode = !state.app.focusMode;
  const editorWrap = document.getElementById('editor-wrap');
  const overlay = document.getElementById('focus-mode-overlay');
  const toolbar = document.getElementById('focus-mode-toolbar');

  if (editorWrap) editorWrap.classList.toggle('focus-mode', state.app.focusMode);
  if (overlay) overlay.classList.toggle('active', state.app.focusMode);
  if (toolbar) toolbar.classList.toggle('active', state.app.focusMode);

  if (state.app.focusMode) {
    _showToast('Focus mode — press Esc to exit', 'var(--accent)');
  }
}


/* ══════════════════════════════════════════════════
   15. KEYBOARD SHORTCUTS
══════════════════════════════════════════════════════ */

document.addEventListener('keydown', (e) => {
  // Escape: exit focus mode or go back
  if (e.key === 'Escape') {
    if (state.app.focusMode) {
      toggleFocusMode();
      return;
    }
    if (state.reader.openArticleId) {
      action.backToFeed();
      return;
    }
  }

  // Ctrl/Cmd + Shift + F: toggle focus mode
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'F') {
    e.preventDefault();
    toggleFocusMode();
  }

  // Ctrl/Cmd + K: command palette (placeholder)
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    _showToast('Command palette — coming soon', 'var(--accent)');
  }
});


/* ══════════════════════════════════════════════════
   ACTION HELPERS
══════════════════════════════════════════════════════ */

function _setScreen(name) {
  state.screen = name;
  renderScreen();

  // Hide TOC when leaving reader
  if (name !== 'reader') {
    const toc = document.getElementById('floating-toc');
    if (toc) toc.classList.remove('visible');
  }

  // Reset progress bar
  if (name !== 'reader' || !state.reader.openArticleId) {
    const progressBar = document.getElementById('reading-progress');
    if (progressBar) progressBar.style.width = '0%';
  }
}

function _showToast(message, color) {
  if (state.toast._timer) clearTimeout(state.toast._timer);
  state.toast.message = message;
  state.toast.color   = color || 'var(--accent)';
  state.toast.visible = true;
  renderToast();
  state.toast._timer = setTimeout(() => {
    state.toast.visible = false;
    renderToast();
  }, 2400);
}


/* ══════════════════════════════════════════════════
   16–22. ACTIONS
══════════════════════════════════════════════════════ */

const action = {

  /* ── Navigation ── */
  enterApp()      { _setScreen('app'); },
  backToLanding() { _setScreen('landing'); },
  openReader()    {
    state.reader.openArticleId = null;
    _setScreen('reader');
    renderReaderFeed();
  },
  backFromReader() { _setScreen('landing'); },

  /* ── Theme ── */
  toggleTheme() { toggleTheme(); },

  /* ── Reader ── */
  filterFeed(tag) {
    state.reader.activeFilter = tag;
    renderReaderFeed();
  },

  openArticle(id) {
    state.reader.openArticleId = id;
    renderReaderFeed();
  },

  backToFeed() {
    state.reader.openArticleId = null;
    const toc = document.getElementById('floating-toc');
    if (toc) toc.classList.remove('visible');
    const progressBar = document.getElementById('reading-progress');
    if (progressBar) progressBar.style.width = '0%';
    renderReaderFeed();
  },

  setFontSize(size) {
    state.reader.fontSize = size;
    renderArticle();
  },

  scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  },

  /* ── App tabs ── */
  switchTab(name) {
    state.app.activeTab = name;
    renderTabs();
  },

  /* ── Editor ── */
  saveDraft()        { _showToast('✓ Draft saved as v4'); },
  showPublishModal() { _showToast('✦ Publishing v4 as the live version…', 'var(--jade)'); },
  createVersion()    { _showToast('✓ Snapshot created: v5 (draft)', 'var(--jade)'); },
  inviteContrib() {
    const email = prompt('Enter contributor email:');
    if (email) _showToast('Invitation sent to ' + email, 'var(--jade)');
  },
  openProposalModal() { _showToast('✦ Proposal form would open here.'); },
  toggleFocusMode() { toggleFocusMode(); },

  /* ── Proposals ── */
  mergeProposal(id) {
    const p = state.app.proposals.find(p => p.id === id);
    if (!p || p.status !== 'open') return;
    p.status       = 'merged';
    p.diffExpanded = false;
    p.commentsExpanded = false;
    renderProposals();
    _showToast('✓ Proposal merged into draft', 'var(--jade)');
  },

  rejectProposal(id) {
    const p = state.app.proposals.find(p => p.id === id);
    if (!p || p.status !== 'open') return;
    p.status       = 'rejected';
    p.diffExpanded = false;
    p.commentsExpanded = false;
    renderProposals();
    _showToast('Proposal rejected.', 'var(--ink-faint)');
  },

  toggleDiff(id) {
    const p = state.app.proposals.find(p => p.id === id);
    if (!p) return;
    p.diffExpanded = !p.diffExpanded;
    renderProposals();
  },

  toggleComments(id) {
    const p = state.app.proposals.find(p => p.id === id);
    if (!p) return;
    p.commentsExpanded = !p.commentsExpanded;
    renderProposals();
  },

  addComment(proposalId, text) {
    if (!text || !text.trim()) return;
    const p = state.app.proposals.find(p => p.id === proposalId);
    if (!p) return;
    if (!p.comments) p.comments = [];
    p.comments.push({
      id: 'c-' + Date.now(),
      author: 'Amara K.',
      initials: 'AK',
      color: '#b85c2a',
      text: text.trim(),
      age: 'just now',
      resolved: false,
      inline: false
    });
    p.commentsExpanded = true;
    renderProposals();
    _showToast('Comment added', 'var(--accent)');
  },

  /* ── Contributors ── */
  revokeContrib(id) {
    const c = state.app.contributors.find(c => c.id === id);
    if (!c || c.status === 'revoked') return;
    if (!confirm('Revoke contributor access for ' + c.name + '?')) return;
    c.status = 'revoked';
    renderContributors();
    _showToast('Access revoked for ' + c.name + '.', 'var(--ink-faint)');
  },

  /* ── Diff viewer ── */
  showDiff(from, to) {
    const key  = from + '-' + to;
    const data = SEED_DIFFS[key];
    if (!data) return;
    state.app.diff.data       = data;
    state.app.diff.visible    = true;
    state.app.diff.activeView = 'unified';
    renderDiff();
  },

  closeDiff() {
    state.app.diff.visible = false;
    renderDiff();
  },

  switchDiffView(view) {
    state.app.diff.activeView = view;
    renderDiff();
  },

};


/* ══════════════════════════════════════════════════
   23. BOOT
══════════════════════════════════════════════════════ */

(function boot() {
  initTheme();
  initScrollTracking();
  initFocusMode();
  renderScreen();
  renderReaderFeed();
  renderProposals();
  renderContributors();
  renderDiff();
  renderToast();

  // Listen for system theme changes
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      if (!localStorage.getItem('limarr-theme')) {
        state.ui.darkMode = e.matches;
        document.documentElement.classList.toggle('dark', e.matches);
        updateThemeIcons();
      }
    });
  }
})();