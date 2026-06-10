/* ══════════════════════════════════════════════════════
   WriteWinged — app.js  (state-first rewrite)

   Architecture:
   ┌─────────────────────────────────────────────────┐
   │  STATE  — plain JS objects, single source of     │
   │           truth. Never read the DOM for data.    │
   ├─────────────────────────────────────────────────┤
   │  RENDER — pure functions: state → DOM.           │
   │           Called after every state mutation.     │
   ├─────────────────────────────────────────────────┤
   │  ACTIONS — user intent handlers. Mutate state,  │
   │            then call the relevant render fn.     │
   └─────────────────────────────────────────────────┘

   When you move to SvelteKit each STATE block becomes
   a $state() / writable store, each RENDER block
   disappears (Svelte does it), each ACTION becomes a
   component method or a store action.

   Sections:
     1.  Seed data  (replace with API calls)
     2.  Application state
     3.  Render helpers
     4.  Render — screen / navigation
     5.  Render — reader feed
     6.  Render — reader article
     7.  Render — app tabs
     8.  Render — proposals
     9.  Render — contributors
    10.  Render — diff viewer
    11.  Render — toast
    12.  Actions — navigation
    13.  Actions — reader
    14.  Actions — app tabs
    15.  Actions — editor
    16.  Actions — proposals
    17.  Actions — contributors
    18.  Actions — diff viewer
    19.  Boot
══════════════════════════════════════════════════════ */


/* ══════════════════════════════════════════════════
   1. SEED DATA
   In SvelteKit these objects come from
   +page.server.js load() functions calling your API.
   Shape mirrors your FastAPI response schemas exactly.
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
    age: '4h ago',
    status: 'open',   // 'open' | 'merged' | 'rejected'
    additions: 5,
    deletions: 5,
    diffExpanded: false,
    diff: [
      { t: 'ctx', n: '1', text: 'There is a language spoken only in the spaces between words —' },
      { t: 'del', n: '2', text: 'the soft architecture of breath before utterance, the grammar of hesitation. Linguists call these phenomena paralinguistic features, but the term feels clinical' },
      { t: 'add', n: '2', text: 'the soft architecture of breath before utterance. In Mandarin, a rising tone on mā yields mother; a falling tone, to scold. This is what linguists call paralinguistic features — a term that feels clinical' },
      { t: 'ctx', n: '3', text: 'for something that carries the full weight of what we cannot say.' },
    ]
  },
  {
    id: 'prop-2',
    title: 'Correct Ubykh consonant count',
    description: 'Phonological sources put the count at 80–84 depending on dialect grouping. Proposes a range with context.',
    author: 'Remi Osei',
    age: '1d ago',
    status: 'open',
    additions: 2,
    deletions: 1,
    diffExpanded: false,
    diff: [
      { t: 'ctx', n: '1', text: 'Ubykh, a language of the Caucasus, died with its last native speaker in 1992.' },
      { t: 'del', n: '2', text: 'It had eighty-four consonants.' },
      { t: 'add', n: '2', text: 'It had between eighty and eighty-four consonants, depending on how dialect variants are grouped.' },
      { t: 'ctx', n: '3', text: 'No recording fully captures what it sounded like in full rhetorical flight.' },
    ]
  },
  {
    id: 'prop-3',
    title: 'Soften the Everett claim',
    description: 'Adds hedging language around the Pirahã recursion argument and notes the 2009 follow-up debate.',
    author: 'Kwame A.',
    age: '2d ago',
    status: 'open',
    additions: 3,
    deletions: 2,
    diffExpanded: false,
    diff: [
      { t: 'ctx', n: '1', text: 'The Pirahã of the Amazon, studied controversially by Daniel Everett,' },
      { t: 'del', n: '2', text: 'reportedly lack recursion in their grammar — the ability to embed clauses that Chomsky argued was universal.' },
      { t: 'add', n: '2', text: 'reportedly lack recursion — the embedding of clauses within clauses. Everett\'s claim, contested sharply since 2009, remains one of the most heated debates in modern linguistics.' },
      { t: 'ctx', n: '3', text: 'Whether this is true remains debated, but the possibility alone unsettles something foundational.' },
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
   One object. Everything the UI needs lives here.
   Never write to the DOM to "save" data — write here.

   SvelteKit equivalent:
     • ui.*           → local component $state()
     • reader.*       → $page.data from load() + local $state()
     • app.*          → $page.data from load() + local $state()
══════════════════════════════════════════════════════ */

const state = {

  // Which top-level screen is visible
  // 'landing' | 'reader' | 'app'
  screen: 'landing',

  reader: {
    // Full article list — replace with API response
    articles: SEED_ARTICLES,
    // Active tag filter
    activeFilter: 'All',
    // null = feed view; string id = article view
    openArticleId: null,
  },

  app: {
    // Which editor tab is active
    activeTab: 'editor',
    // Proposals list — replace with API response
    proposals: SEED_PROPOSALS,
    // Contributors list — replace with API response
    contributors: SEED_CONTRIBUTORS,
    // Diff viewer
    diff: {
      visible: false,
      activeView: 'unified',  // 'unified' | 'split'
      data: null,             // one entry from SEED_DIFFS
    },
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
   Pure functions — take data, return HTML strings.
   No side-effects. Easy to unit-test and port to
   Svelte component templates.
══════════════════════════════════════════════════════ */

function _escape(str) {
  // Prevent XSS when interpolating user content into innerHTML.
  // In SvelteKit use {@html} only for trusted/sanitised content;
  // bind text nodes with {variable} for everything else.
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function _articleCardHTML(article, index) {
  const featured = article.featured && index === 0 ? 'rd-card-featured' : '';
  return `
    <div class="rd-card ${featured}" onclick="action.openArticle('${_escape(article.id)}')">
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
  return body.map(b =>
    b.type === 'h2'
      ? `<h2>${_escape(b.text)}</h2>`
      : `<p>${_escape(b.text)}</p>`
  ).join('');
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
          <span style="font-family:'DM Mono',monospace;font-size:11px;color:var(--jade);">Merged into draft ✓</span>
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
            <span class="pill" style="background:#f5e0e0;color:#a33">rejected</span>
          </div>
        </div>
        <div class="proposal-actions">
          <span style="font-family:'DM Mono',monospace;font-size:11px;color:#c0392b;">Rejected</span>
        </div>
      </div>`;
  }

  // open
  const diffHTML = p.diffExpanded ? _inlineDiffHTML(p.diff) : '';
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
        </div>
        ${diffHTML}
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
      <div style="width:140px;font-family:'DM Mono',monospace;font-size:12px;color:var(--ink-muted)">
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
      <div class="diff-split-header">${label}</div>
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

  // toggle feed / article views
  document.getElementById('rd-feed-view').style.display    = openArticleId ? 'none' : '';
  document.getElementById('rd-article-view').style.display = openArticleId ? 'block' : 'none';

  if (openArticleId) { renderArticle(); return; }

  // filter chips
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

  // Tab badge
  const badge = document.getElementById('tc-proposals');
  if (badge) badge.textContent = openCount;

  // Full proposals list
  const list = document.getElementById('proposals-list');
  if (list) {
    list.innerHTML = state.app.proposals.map(_proposalCardHTML).join('');
  }

  // Sidebar "open proposals" count in editor panel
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

  // tabs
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
   ACTION HELPERS
   setScreen / showToast used internally by actions.
══════════════════════════════════════════════════════ */

function _setScreen(name) {
  state.screen = name;
  renderScreen();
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
   12–18. ACTIONS
   All exposed on a single `action` object so the
   HTML can call action.foo() and there are no loose
   globals. In SvelteKit these become component event
   handlers or store methods.
══════════════════════════════════════════════════════ */

const action = {

  /* ── 12. Navigation ── */

  enterApp()      { _setScreen('app'); },
  backToLanding() { _setScreen('landing'); },
  openReader()    {
    // Reset reader to feed view when navigating in
    state.reader.openArticleId = null;
    _setScreen('reader');
    renderReaderFeed();
  },
  backFromReader() { _setScreen('landing'); },

  /* ── 13. Reader ── */

  filterFeed(tag) {
    state.reader.activeFilter = tag;
    renderReaderFeed();
  },

  openArticle(id) {
    state.reader.openArticleId = id;
    renderReaderFeed(); // renderReaderFeed calls renderArticle when openArticleId is set
  },

  backToFeed() {
    state.reader.openArticleId = null;
    renderReaderFeed();
  },

  /* ── 14. App tabs ── */

  switchTab(name) {
    state.app.activeTab = name;
    renderTabs();
  },

  /* ── 15. Editor ── */

  saveDraft()        { _showToast('✓ Draft saved as v4'); },
  showPublishModal() { _showToast('✦ Publishing v4 as the live version…', 'var(--jade)'); },
  createVersion()    { _showToast('✓ Snapshot created: v5 (draft)', 'var(--jade)'); },
  inviteContrib() {
    const email = prompt('Enter contributor email:');
    if (email) _showToast('Invitation sent to ' + email, 'var(--jade)');
  },
  openProposalModal() { _showToast('✦ Proposal form would open here.'); },

  /* ── 16. Proposals ── */

  mergeProposal(id) {
    const p = state.app.proposals.find(p => p.id === id);
    if (!p || p.status !== 'open') return;
    p.status       = 'merged';
    p.diffExpanded = false;
    renderProposals();
    _showToast('✓ Proposal merged into draft', 'var(--jade)');
  },

  rejectProposal(id) {
    const p = state.app.proposals.find(p => p.id === id);
    if (!p || p.status !== 'open') return;
    p.status       = 'rejected';
    p.diffExpanded = false;
    renderProposals();
    _showToast('Proposal rejected.', 'var(--ink-faint)');
  },

  toggleDiff(id) {
    const p = state.app.proposals.find(p => p.id === id);
    if (!p) return;
    p.diffExpanded = !p.diffExpanded;
    renderProposals();
  },

  /* ── 17. Contributors ── */

  revokeContrib(id) {
    const c = state.app.contributors.find(c => c.id === id);
    if (!c || c.status === 'revoked') return;
    if (!confirm('Revoke contributor access for ' + c.name + '?')) return;
    c.status = 'revoked';
    renderContributors();
    _showToast('Access revoked for ' + c.name + '.', 'var(--ink-faint)');
  },

  /* ── 18. Diff viewer ── */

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
   19. BOOT
   Run once on page load. Renders initial state and
   pre-populates any dynamic regions so they are
   never empty if the user navigates there directly.
══════════════════════════════════════════════════════ */

(function boot() {
  renderScreen();
  renderReaderFeed();  // pre-render so reader is instant on first open
  renderProposals();
  renderContributors();
  renderDiff();
  renderToast();
})();