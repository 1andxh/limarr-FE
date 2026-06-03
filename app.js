/* ══════════════════════════════════════════════════════
   WriteWinged — app.js
   Sections:
   1.  Screen navigation
   2.  Reader / discover page
   3.  App tab switching
   4.  Toast
   5.  Editor actions
   6.  Proposals
   7.  Contributors
   8.  Diff data & viewer
══════════════════════════════════════════════════════ */

/* ─── 1. SCREEN NAVIGATION ─── */

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) {
    target.classList.add('active');
    window.scrollTo(0, 0);
  }
}

function enterApp()      { showScreen('screen-app'); }
function backToLanding() { showScreen('screen-landing'); }
function openReader()    { showScreen('screen-reader'); renderFeed(); }
function backFromReader(){ showScreen('screen-landing'); }


/* ─── 2. READER / DISCOVER PAGE ─── */

/* Published articles data — would come from GET /documents?published=true */
const ARTICLES = [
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
      { type: 'p',  text: 'Ubykh, a language of the Caucasus, died with its last native speaker in 1992. It had between eighty and eighty-four consonants, depending on how dialect variants are grouped. No recording fully captures what it sounded like when spoken in full rhetorical flight — in argument, in grief, in the telling of a particular kind of joke that has no equivalent elsewhere.' },
      { type: 'p',  text: 'What is lost with a language is not only vocabulary but an entire architecture of possible thought. The Pirahã of the Amazon, studied controversially by Daniel Everett, reportedly lack recursion in their grammar — the ability to embed clauses within clauses that many linguists once held to be universal.' },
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
      { type: 'p', text: 'Silence is not the absence of sound but a presence in its own right — a field with texture, duration, and intent. The silence before a sentence means something different from the silence after one. The pause between a question and its answer is alive with probability.' },
      { type: 'h2', text: 'The Grammar of Pauses' },
      { type: 'p', text: 'John Cage, composing his famous 4\'33", was not presenting emptiness. He was framing the ambient world as music: the shuffle of programmes, the cough from the third row, a car passing outside the hall. Silence, once bracketed, becomes content.' },
      { type: 'p', text: 'In Japanese, the concept of ma — often translated as negative space or interval — functions architecturally. It is the void that gives the room its shape, the rest that gives the phrase its rhythm.' },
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
      { type: 'p', text: 'If we could map the topography of a night\'s dreaming — charting its rivers, its sudden chasms, its familiar streets rearranged by logic that feels, in the moment, completely coherent — what kind of atlas would we find ourselves inside?' },
      { type: 'h2', text: 'The Territory' },
      { type: 'p', text: 'The house keeps adding rooms. This is the oldest dream-motif I know: the door you\'ve never noticed, behind it a whole wing unaccounted for. In the dream it feels like discovery. In the morning it feels like something about the self that hasn\'t yet been furnished.' },
      { type: 'p', text: 'Freud would have answers. His answers were too neat. I prefer the rawer version: that some part of the mind builds what the waking mind cannot afford to.' },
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
      { type: 'p', text: 'The pastoral tradition romanticises the countryside as a refuge from urban disorder. But the English countryside that poets praised was already, by the seventeenth century, a managed and contested space — enclosed, drained, and surveyed.' },
      { type: 'h2', text: 'What the Enclosure Acts Took' },
      { type: 'p', text: 'Between 1750 and 1850, over 4000 Enclosure Acts passed through Parliament, reorganising something like a sixth of England\'s land. Common land — grazed by the poor, gleaned by the landless — was absorbed into private holdings. The poem about the peaceful field was often written after its commons had already been fenced.' },
      { type: 'p', text: 'Oliver Goldsmith\'s The Deserted Village (1770) captures the tension: it mourns a lost rural community even as the forces displacing that community were being celebrated elsewhere as progress and improvement.' },
    ]
  },
];

let currentFilter = 'All';
let currentArticleId = null;

function renderFeed() {
  // always show the feed first (not single article) when opening reader
  document.getElementById('rd-feed-view').style.display = '';
  document.getElementById('rd-article-view').style.display = 'none';
  filterFeed(currentFilter);
}

function filterFeed(tag) {
  currentFilter = tag;

  // update chip states
  document.querySelectorAll('.rd-filter-chip').forEach(c => {
    c.classList.toggle('active', c.dataset.tag === tag);
  });

  const filtered = tag === 'All' ? ARTICLES : ARTICLES.filter(a => a.tag === tag);
  document.getElementById('rd-result-count').textContent = filtered.length + ' piece' + (filtered.length !== 1 ? 's' : '');

  const feed = document.getElementById('rd-feed');
  feed.innerHTML = filtered.map((a, i) => `
    <div class="rd-card ${a.featured && i === 0 ? 'rd-card-featured' : ''}" onclick="openArticle('${a.id}')">
      <div class="rd-card-main">
        <div class="rd-card-meta">
          <span class="rd-card-author">
            <span class="rd-card-author-av" style="background:${a.authorColor}">${a.authorInitials}</span>
            ${a.author}
          </span>
          <span class="rd-card-tag">${a.tag}</span>
          <span class="rd-card-tag">${a.published}</span>
        </div>
        <div class="rd-card-title">${a.title}</div>
        <div class="rd-card-excerpt">${a.excerpt}</div>
        <div class="rd-card-footer">
          <span class="rd-card-stat">📝 ${a.words.toLocaleString()} words</span>
          <span class="rd-card-stat">📌 ${a.version}</span>
          <button class="rd-card-read-btn">Read →</button>
        </div>
      </div>
    </div>
  `).join('');
}

function openArticle(id) {
  const article = ARTICLES.find(a => a.id === id);
  if (!article) return;
  currentArticleId = id;

  const bodyHtml = article.body.map(b => {
    if (b.type === 'h2') return `<h2>${b.text}</h2>`;
    return `<p>${b.text}</p>`;
  }).join('');

  document.getElementById('rd-article-title').textContent = article.title;
  document.getElementById('rd-article-tag').textContent = article.tag;
  document.getElementById('rd-article-av').style.background = article.authorColor;
  document.getElementById('rd-article-av').textContent = article.authorInitials;
  document.getElementById('rd-article-author-name').textContent = article.author;
  document.getElementById('rd-article-date').textContent = 'Published ' + article.published;
  document.getElementById('rd-article-body').innerHTML = bodyHtml;
  document.getElementById('rd-article-version').textContent = article.version + ' · published';
  document.getElementById('rd-article-words').textContent = article.words.toLocaleString() + ' words';

  document.getElementById('rd-feed-view').style.display = 'none';
  document.getElementById('rd-article-view').style.display = 'block';

  // scroll reader screen to top
  document.getElementById('screen-reader').scrollTo(0, 0);
}

function backToFeed() {
  document.getElementById('rd-feed-view').style.display = '';
  document.getElementById('rd-article-view').style.display = 'none';
  document.getElementById('screen-reader').scrollTo(0, 0);
}


/* ─── 3. APP TAB SWITCHING ─── */

function switchTab(name) {
  ['editor', 'proposals', 'versions', 'contributors'].forEach(t => {
    document.getElementById('tab-' + t).classList.remove('active');
    document.getElementById('panel-' + t).classList.remove('active');
  });
  document.getElementById('tab-' + name).classList.add('active');
  document.getElementById('panel-' + name).classList.add('active');
}


/* ─── 4. TOAST ─── */

function toast(msg, color) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.borderLeftColor = color || 'var(--accent)';
  t.style.display = 'block';
  setTimeout(() => { t.style.display = 'none'; }, 2400);
}


/* ─── 5. EDITOR ACTIONS ─── */

function saveDraft()        { toast('✓ Draft saved as v4'); }
function showPublishModal() { toast('✦ Publishing v4 as the live version…', 'var(--jade)'); }
function createVersion()    { toast('✓ Snapshot created: v5 (draft)', 'var(--jade)'); }
function inviteContrib() {
  const email = prompt('Enter contributor email:');
  if (email) toast('Invitation sent to ' + email, 'var(--jade)');
}
function openProposalModal() { toast('✦ Proposal form would open here.'); }


/* ─── 6. PROPOSALS ─── */

function toggleInlineDiff(id, btn) {
  const el = document.getElementById(id);
  const show = el.style.display === 'none';
  el.style.display = show ? 'block' : 'none';
  btn.textContent = show ? 'Hide diff' : 'View diff';
}

function mergeProposal(cardId, countId) {
  const card = document.getElementById(cardId);
  const icon = card.querySelector('.proposal-icon');
  icon.className = 'proposal-icon merged';
  icon.textContent = '✓';
  const pill = card.querySelector('.pill');
  pill.className = 'pill';
  pill.textContent = 'merged';
  pill.style.background = 'var(--plum-light)';
  pill.style.color = 'var(--plum)';
  card.querySelector('.proposal-actions').innerHTML =
    '<span style="font-family:\'DM Mono\',monospace;font-size:11px;color:var(--jade);">Merged into draft ✓</span>';
  const diff = card.querySelector('[id^=diff-inline]');
  if (diff) diff.style.display = 'none';
  _updateCount(countId, -1);
  toast('✓ Proposal merged into draft', 'var(--jade)');
}

function rejectProposal(cardId, countId) {
  const card = document.getElementById(cardId);
  const icon = card.querySelector('.proposal-icon');
  icon.className = 'proposal-icon rejected';
  icon.textContent = '✕';
  const pill = card.querySelector('.pill');
  pill.textContent = 'rejected';
  pill.style.background = '#f5e0e0';
  pill.style.color = '#a33';
  card.querySelector('.proposal-actions').innerHTML =
    '<span style="font-family:\'DM Mono\',monospace;font-size:11px;color:#c0392b;">Rejected</span>';
  const diff = card.querySelector('[id^=diff-inline]');
  if (diff) diff.style.display = 'none';
  _updateCount(countId, -1);
  toast('Proposal rejected.', 'var(--ink-faint)');
}

function _updateCount(id, delta) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = Math.max(0, parseInt(el.textContent) + delta);
}


/* ─── 7. CONTRIBUTORS ─── */

function revokeContrib(btn) {
  const row = btn.closest('.ct-row');
  const name = row.querySelector('.ct-name').textContent;
  if (confirm('Revoke contributor access for ' + name + '?')) {
    row.style.opacity = '0.35';
    btn.textContent = 'Revoked';
    btn.disabled = true;
    toast('Access revoked for ' + name + '.', 'var(--ink-faint)');
  }
}


/* ─── 8. DIFF DATA & VIEWER ─── */

const DIFFS = {
  'v3-v4': {
    title: 'Comparing v3 → v4',
    add: '+8 additions', del: '−3 deletions',
    lines: [
      { t:'hdr', text:'@@ §II. What the Tongue Remembers @@' },
      { t:'ctx', n:'12', text:'  The Pirahã of the Amazon, studied controversially by Daniel Everett,' },
      { t:'del', n:'13', text:'  reportedly lack recursion in their grammar — the ability to embed clauses' },
      { t:'del', n:'14', text:'  within clauses that Chomsky once argued was the universal bedrock of language.' },
      { t:'add', n:'13', text:'  reportedly lack recursion — the embedding of clauses within clauses that many' },
      { t:'add', n:'14', text:'  linguists once held to be universal. Everett\'s claim, contested sharply since' },
      { t:'add', n:'15', text:'  2009, remains one of the most heated debates in modern linguistics.' },
      { t:'ctx', n:'16', text:'  Whether this is true remains debated, but the possibility alone unsettles' },
      { t:'ctx', n:'17', text:'  something foundational in how we understand language and mind.' },
    ]
  },
  'v2-v3': {
    title: 'Comparing v2 → v3',
    add: '+2 additions', del: '−1 deletion',
    lines: [
      { t:'hdr', text:'@@ §II. What the Tongue Remembers @@' },
      { t:'ctx', n:'8',  text:'  Ubykh, a language of the Caucasus, died with its last native speaker in 1992.' },
      { t:'del', n:'9',  text:'  It had eighty-four consonants.' },
      { t:'add', n:'9',  text:'  It had between eighty and eighty-four consonants, depending on how' },
      { t:'add', n:'10', text:'  dialect variants are grouped — a range that speaks to the difficulty' },
      { t:'ctx', n:'11', text:'  of fully cataloguing a language from outside its community of speakers.' },
    ]
  },
  'v1-v2': {
    title: 'Comparing v1 → v2',
    add: '+5 additions', del: '−5 deletions',
    lines: [
      { t:'hdr', text:'@@ §I. The Breath Between Words @@' },
      { t:'del', n:'1', text:'  Words are only part of what we say.' },
      { t:'del', n:'2', text:'  The rest lives in tone and rhythm.' },
      { t:'add', n:'1', text:'  There is a language spoken only in the spaces between words —' },
      { t:'add', n:'2', text:'  the soft architecture of breath before utterance, the grammar of hesitation.' },
      { t:'ctx', n:'3', text:'  Linguists call these phenomena paralinguistic features, but the term feels' },
      { t:'ctx', n:'4', text:'  clinical for something that carries the full weight of what we cannot say.' },
    ]
  }
};

function showDiff(from, to) {
  const key = from + '-' + to;
  const d = DIFFS[key];
  if (!d) return;

  document.getElementById('diff-viewer-title').textContent = d.title;
  document.getElementById('diff-stat-add').textContent = d.add;
  document.getElementById('diff-stat-del').textContent = d.del;
  _renderUnified(d.lines);
  _renderSplit(d.lines);

  // reset to unified tab
  document.getElementById('diff-tab-unified').classList.add('active');
  document.getElementById('diff-tab-split').classList.remove('active');
  document.getElementById('diff-pane-unified').classList.add('active');
  document.getElementById('diff-pane-split').classList.remove('active');

  const viewer = document.getElementById('diff-viewer');
  viewer.style.display = 'block';
  setTimeout(() => viewer.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
}

function _renderUnified(lines) {
  document.getElementById('diff-unified-content').innerHTML = lines.map(l => {
    if (l.t === 'hdr') return `<div class="diff-line-hdr">${l.text}</div>`;
    const cls = l.t === 'add' ? 'diff-line-add' : l.t === 'del' ? 'diff-line-del' : 'diff-line-ctx';
    const sym = l.t === 'add' ? '+' : l.t === 'del' ? '−' : ' ';
    return `<div class="diff-line-row ${cls}"><div class="diff-lnum">${l.n || ''}</div><div class="diff-ltext">${sym} ${l.text.trim()}</div></div>`;
  }).join('');
}

function _renderSplit(lines) {
  const lefts = [], rights = [];
  lines.forEach(l => {
    if (l.t === 'del')  { lefts.push(l); }
    else if (l.t === 'add') { rights.push(l); }
    else if (l.t === 'ctx') { lefts.push(l); rights.push(l); }
    // hdr rows omitted from split view
  });
  const makeCol = (rows, label) => `
    <div class="diff-split-col">
      <div class="diff-split-header">${label}</div>
      ${rows.map(l => {
        const cls = l.t === 'del' ? 'del' : l.t === 'add' ? 'add' : '';
        return `<div class="diff-split-line ${cls}"><div class="diff-split-num">${l.n || ''}</div><div class="diff-split-text">${l.text.trim()}</div></div>`;
      }).join('')}
    </div>`;
  document.getElementById('diff-split-content').innerHTML = makeCol(lefts, 'Before') + makeCol(rights, 'After');
}

function switchDiffView(view) {
  ['unified', 'split'].forEach(v => {
    document.getElementById('diff-tab-' + v).classList.toggle('active', v === view);
    document.getElementById('diff-pane-' + v).classList.toggle('active', v === view);
  });
}
