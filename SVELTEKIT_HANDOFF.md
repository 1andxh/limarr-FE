# Limarr — SvelteKit Frontend Handoff

**For:** Frontend developer  
**From:** Product owner / backend developer  
**Stack:** SvelteKit + TypeScript → FastAPI + PostgreSQL + Redis  
**Prototype files enclosed:** `index.html`, `style.css`, `app.js`  
**Prototype version:** v3.0

---

## What's new in v3.0

If you read an earlier version of this handoff, here is what changed. Everything from v2.0 still applies — these are additions, not replacements:

- **Comment threads on proposals** — contributors and the owner can now discuss a proposed change inline, not just accept/reject it blind. This is the only change with real backend impact (new `comments` table, new endpoints).
- **Dark mode** — a real `html.dark` class toggle with persistence, not a cosmetic mockup. Every CSS variable now has a dark equivalent.
- **Reading enhancements** — a scroll progress bar, a floating table of contents, and font-size controls on the article view. Pure frontend, no backend changes.
- **Editor focus mode** — a distraction-free writing overlay, toggled by a button or `Ctrl+Shift+F`. Pure frontend, no backend changes.
- **Redesigned testimonials ("Voices")** and **redesigned features (alternating chapters)** — purely presentational restructuring of the landing page. No backend impact, no data shape changes.
- **Emoji audit** — a few emoji regressions crept back into the v3.0 prototype (dark mode toggle icon, lock icon, comment bubble icon, focus-mode expand icon). These have been corrected back to inline SVGs per the rule in section 7. If you are working from a prototype copy that predates this correction, check section 7 again before building the icon component.

The only section in this document with a genuine backend contract change is the new **Section 12, Comment Threads** and the corresponding updates to **Section 3 (API reference)** and **Section 20 (Backend developer notes)**.

---

## Table of contents

1. [What you're receiving](#1-what-youre-receiving)
2. [Routing philosophy — why multiple pages matter](#2-routing-philosophy)
3. [Backend API reference](#3-backend-api-reference)
4. [Project setup](#4-project-setup)
5. [Directory structure](#5-directory-structure)
6. [Design system — tokens, typography, colour](#6-design-system)
7. [Icons — SVG only, no emojis](#7-icons--svg-only-no-emojis)
8. [Responsive design — breakpoints and strategy](#8-responsive-design)
9. [Landing page — structure and components](#9-landing-page)
10. [Reader / discover page](#10-reader--discover-page)
11. [App shell — editor, proposals, versions, contributors](#11-app-shell)
12. [Comment threads — new in v3.0](#12-comment-threads)
13. [Dark mode — new in v3.0](#13-dark-mode)
14. [Reading enhancements — new in v3.0](#14-reading-enhancements)
15. [Editor focus mode — new in v3.0](#15-editor-focus-mode)
16. [Editor decision — Markdown + TipTap](#16-editor-decision)
17. [State → SvelteKit mapping](#17-state--sveltekit-mapping)
18. [Authentication implementation](#18-authentication-implementation)
19. [Key component examples](#19-key-component-examples)
20. [Web security — vulnerabilities and mitigations](#20-web-security)
21. [HTTP security headers](#21-http-security-headers)
22. [Component build order](#22-component-build-order)
23. [Prototype render pattern — what to ignore in SvelteKit](#23-prototype-render-pattern)
24. [Backend developer notes](#24-backend-developer-notes)

---

## 1. What you're receiving

Four files:

| File | Purpose |
|---|---|
| `index.html` | All markup. Three screens: Landing, Reader, App |
| `style.css` | Complete design system. Ten clearly labelled sections |
| `app.js` | All logic. State object → render functions → action handlers |
| `SVELTEKIT_HANDOFF.md` | This document |

**Read the prototype before writing a single line of SvelteKit.** Open it via a local server (`python -m http.server 8080` in the project folder — do not open as a `file://` URL, the browser will block relative script paths), click through every screen, tab, and interaction. It is the source of truth for every state, transition, colour, and component.

`app.js` is intentionally structured to mirror the SvelteKit mental model. Its comments explain what the SvelteKit equivalent of each block is.

---

## 2. Routing philosophy

The prototype fakes navigation by showing and hiding `div`s. **Do not replicate this in SvelteKit.** That pattern is a demo convenience — the real app needs real URLs because URLs are features, not just addresses.

### Why URLs matter specifically for Limarr

- A reader wants to bookmark or share a published article → needs `/read/[id]`
- An owner gets an email notification "3 new proposals" → the link should open directly at `/app/[docId]/proposals`
- The browser back button must work everywhere — it cannot work with the show/hide approach
- A contributor sharing a specific version comparison → `/app/[docId]/versions` with the diff open

### The tab question

The document workspace has four tabs: Editor, Proposals, Versions, Contributors. Make them **real routes**, not component state. A proposals tab with a real URL can be linked from a notification email. A tab driven by a `$state()` variable cannot.

```
/app/[docId]                → Editor (default)
/app/[docId]/proposals      → Proposals tab
/app/[docId]/versions       → Versions tab
/app/[docId]/contributors   → Contributors tab
```

The tab bar renders the active tab based on `$page.url.pathname` — no state variable needed.

### Full route map

```
/                           Landing page          (no auth required)
/read                       Reader feed           (no auth required)
/read/[id]                  Single article        (no auth required)
/login                      Login                 (redirect to /app if already authed)
/register                   Register              (redirect to /app if already authed)
/auth/google/callback       OAuth callback        (server-side, redirect only)
/app                        Redirect → /app/[first doc id]
/app/[docId]                Editor                (auth required)
/app/[docId]/proposals      Proposals             (auth required)
/app/[docId]/versions       Versions              (auth required)
/app/[docId]/contributors   Contributors          (auth required, owner only)
```

---

## 3. Backend API reference

In production, SvelteKit and FastAPI sit behind a reverse proxy at the same domain — API calls go to `/api/*`. In development, the Vite proxy forwards `/api/*` to FastAPI at `localhost:8000`.

### Authentication
```
POST /auth/register           { email, password, name }
                              → { user, access_token, refresh_token }

POST /auth/login              { email, password }
                              → { user, access_token, refresh_token }

POST /auth/refresh            (refresh token read from httpOnly cookie)
                              → { access_token }

POST /auth/logout             (invalidates refresh token in Redis)

GET  /auth/google             → redirect to Google OAuth consent screen
GET  /auth/google/callback    → sets refresh cookie, redirects to /app

POST /auth/verify-email       { token }
POST /auth/forgot-password    { email }
POST /auth/reset-password     { token, new_password }
```

Token strategy: access tokens are JWT, 15-minute expiry, stored in memory only — never in localStorage. Refresh tokens are long-lived, stored server-side in Redis, and delivered as an httpOnly cookie set by the server.

### Documents
```
GET    /documents                       → Document[]
POST   /documents                       { title, content, visibility }
GET    /documents/:id                   → Document
PATCH  /documents/:id                   { title?, content?, visibility? }
DELETE /documents/:id                   (soft delete, recoverable)

PATCH  /documents/:id/lock
PATCH  /documents/:id/unlock
PATCH  /documents/:id/archive
PATCH  /documents/:id/unarchive
```

### Versions
```
GET   /documents/:id/versions           → Version[]
POST  /documents/:id/versions           { message }  → Version
GET   /documents/:id/versions/:vid      → Version

PATCH /documents/:id/versions/:vid/publish
PATCH /documents/:id/versions/:vid/unpublish

GET   /documents/:id/versions/:a/diff/:b
      → { title, additions, deletions, lines: DiffLine[] }
```

### Proposals
```
GET    /documents/:id/proposals         → Proposal[]  (now includes comment_count, resolved_count)
POST   /documents/:id/proposals         { title, description, content }
GET    /proposals/:id                   → Proposal    (includes full comments array)
PATCH  /proposals/:id/accept            { resolve_comments?: bool }  (default true — merges into document draft)
PATCH  /proposals/:id/reject            { add_system_comment?: bool }
DELETE /proposals/:id
```

`GET /documents/:id/proposals` (list view) returns `comment_count` and `resolved_count` as integers but an **empty** `comments` array — do not eagerly load full comment bodies in a list response, see Section 24 for the N+1 reasoning. `GET /proposals/:id` (detail view) returns the full `comments` array populated.

### Comments — new in v3.0
```
GET    /proposals/:id/comments              → { comments: Comment[], total: int, resolved_count: int }
POST   /proposals/:id/comments              { text, inline?, line_number?, parent_id? }  → Comment
PATCH  /proposals/:id/comments/:cid          { text?, resolved? }                          → Comment
DELETE /proposals/:id/comments/:cid          (soft delete)
```

Comments belong to a proposal, not to a document directly. A comment cannot outlive its proposal — see the `ON DELETE CASCADE` in Section 24. Full request/response shapes, validation rules, and the authorisation matrix are in Section 12.

### Contributors
```
GET    /documents/:id/contributors      → Contributor[]
POST   /documents/:id/contributors      { email }
DELETE /documents/:id/contributors/:uid
```

### Public reader — unauthenticated
```
GET /public/documents                   → PublicArticle[]  (paginated, published only)
GET /public/documents/:id               → PublicArticle    (latest published version)
```

Comments are never exposed on public reader endpoints. Discussion threads are a collaboration feature for contributors and the owner — readers of a published piece have no visibility into the editorial process that produced it.

---

## 4. Project setup

```bash
npm create svelte@latest limarr-frontend
# Choices: Skeleton project, TypeScript: Yes, ESLint: Yes,
#          Prettier: Yes, Playwright: Yes, Vitest: Yes

cd limarr-frontend
npm install

# Form validation — schema-first, works with SvelteKit form actions
npm install zod sveltekit-superforms

# Sanitise user-generated HTML before rendering (see security section)
npm install dompurify
npm install --save-dev @types/dompurify
```

**`svelte.config.js`:**
```js
import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter(),
    alias: {
      $lib:        'src/lib',
      $components: 'src/lib/components',
      $stores:     'src/lib/stores',
      $api:        'src/lib/api',
    },
    csrf: { checkOrigin: true },  // default — never disable
  }
};
```

**`vite.config.ts`:**
```ts
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
  server: {
    proxy: {
      '/api': {
        target:       'http://localhost:8000',
        changeOrigin: true,
        rewrite:      path => path.replace(/^\/api/, ''),
      }
    }
  }
});
```

**`.env` (never commit):**
```
API_BASE=http://localhost:8000
PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
```

**`.env.example` (commit this):**
```
API_BASE=
PUBLIC_GOOGLE_CLIENT_ID=
```

---

## 5. Directory structure

```
src/
├── app.html                        # Root HTML — add Google Fonts <link> tags here
├── app.css                         # Global styles — copy style.css verbatim, then
│                                   # move component-scoped rules to .svelte files
├── hooks.server.ts                 # Every request: token refresh, session hydration,
│                                   # security headers
│
├── lib/
│   ├── types.ts                    # TypeScript interfaces — mirrors FastAPI schemas
│   │
│   ├── api/
│   │   ├── client.ts               # Base fetch wrapper — auth header, 401 handling
│   │   ├── auth.ts
│   │   ├── documents.ts
│   │   ├── proposals.ts
│   │   ├── contributors.ts
│   │   └── reader.ts               # Public endpoints — no auth
│   │
│   ├── stores/
│   │   ├── auth.ts                 # Current user store
│   │   └── toast.ts                # Global toast store
│   │
│   └── components/
│       ├── ui/
│       │   ├── Toast.svelte
│       │   ├── Pill.svelte
│       │   └── Avatar.svelte       # Initials avatar with colour prop
│       │
│       ├── landing/
│       │   ├── LandingNav.svelte
│       │   ├── HeroSection.svelte
│       │   ├── SocialProof.svelte  # Hero pull-quote + two supporting cards
│       │   ├── AppPreview.svelte   # Browser-frame product mockup
│       │   ├── BentoFeatures.svelte # Asymmetric bento grid
│       │   ├── HowItWorks.svelte   # Four numbered steps
│       │   └── ClosingCTA.svelte   # Full-width dark closing section
│       │
│       ├── layout/
│       │   ├── AppHeader.svelte
│       │   ├── AppSidebar.svelte
│       │   └── AppTabs.svelte      # URL-driven tab bar
│       │
│       ├── reader/
│       │   ├── ReaderNav.svelte
│       │   ├── ReaderHero.svelte   # Dark masthead bar
│       │   ├── FilterBar.svelte    # Tag filter chips + result count
│       │   ├── ArticleCard.svelte  # Feed card
│       │   ├── WritersSidebar.svelte
│       │   └── ArticleBody.svelte  # Full article renderer
│       │
│       ├── editor/
│       │   ├── EditorArea.svelte
│       │   └── EditorSidebar.svelte
│       │
│       ├── proposals/
│       │   ├── ProposalCard.svelte
│       │   └── InlineDiff.svelte
│       │
│       ├── versions/
│       │   ├── VersionTable.svelte
│       │   └── DiffViewer.svelte   # Unified + side-by-side diff
│       │
│       └── contributors/
│           └── ContributorRow.svelte
│
└── routes/
    ├── +layout.svelte              # Root: imports app.css, renders Toast
    ├── +layout.server.ts           # Passes session to every page
    │
    ├── (marketing)/
    │   └── +page.svelte            # Landing page
    │
    ├── read/
    │   ├── +page.svelte            # Reader feed
    │   ├── +page.server.ts         # load() → GET /public/documents
    │   └── [id]/
    │       ├── +page.svelte        # Single article
    │       └── +page.server.ts     # load() → GET /public/documents/:id
    │
    ├── login/
    │   ├── +page.svelte
    │   └── +page.server.ts         # form action → POST /auth/login
    │
    ├── register/
    │   ├── +page.svelte
    │   └── +page.server.ts         # form action → POST /auth/register
    │
    └── app/
        ├── +layout.svelte          # AppHeader + AppSidebar + AppTabs
        ├── +layout.server.ts       # Auth guard — redirect to /login if no session
        └── [docId]/
            ├── +page.svelte                 # Editor
            ├── +page.server.ts
            ├── proposals/
            │   ├── +page.svelte
            │   └── +page.server.ts          # load() + merge/reject form actions
            ├── versions/
            │   ├── +page.svelte
            │   └── +page.server.ts          # load() + create snapshot action
            └── contributors/
                ├── +page.svelte
                └── +page.server.ts          # load() + invite/revoke actions
```

---

## 6. Design system

### The rule

All design decisions live in the `:root` block at the top of `style.css` as CSS custom properties. When building new components **always use these variables** — never hardcode a hex value that isn't already in the system. If a genuinely new colour is needed, define it in `:root` first with a name that describes its role, not its appearance.

### Colour tokens

```css
/* Text — three levels of emphasis */
--ink:              #1a1714;   /* Primary: headings, body copy */
--ink-muted:        #5c5751;   /* Secondary: metadata, descriptions, labels */
--ink-faint:        #9c9690;   /* Tertiary: timestamps, word counts, placeholders */

/* Backgrounds — warm parchment scale */
--parchment:        #f7f4ef;   /* Page background */
--parchment-warm:   #ede9e1;   /* Section backgrounds, hover states, card alternates */
--parchment-border: #ddd9d0;   /* Borders, dividers, card edges */

/* Primary accent — terracotta */
--accent:           #b85c2a;   /* Primary actions: CTAs, active states, nav accents */
--accent-light:     #f0e0d4;   /* Accent tint: pill backgrounds, kicker badges */
--accent-dark:      #8a3d18;   /* Hover state for accent elements */

/* Semantic — jade (success / published) */
--jade:             #2a6b5c;
--jade-light:       #d4ede7;

/* Semantic — plum (private / merged) */
--plum:             #5c3a7a;
--plum-light:       #e8dff0;

/* Semantic — gold (draft / in-progress) */
--gold:             #c09030;
--gold-light:       #f5edd4;
```

### Intentional hardcoded values

Two values are hardcoded by design — do not change them to tokens:

```css
background: #211e1b;   /* App sidebar — warmer than --ink, creates depth contrast */
background: #c0392b;   /* Destructive actions (reject, revoke, error) */
```

The app header uses `var(--ink)` — the sidebar is intentionally a few shades warmer to distinguish the two dark surfaces visually.

### Typography — three typefaces, strict roles

| Family | Role | Used for |
|---|---|---|
| `Syne` (sans-serif) | UI + headings | Page titles, nav items, button text, tab labels, section headers, uppercase labels, sidebar items |
| `Lora` (serif) | Prose | Article body, editor content, hero subheadings, testimonial quotes, document text |
| `DM Mono` (monospace) | Metadata | Version numbers, word counts, timestamps, diff viewer, email addresses, pill labels, API-adjacent labels |

Never mix these roles. A version number in Lora would be wrong. A nav item in Lora would be wrong.

### Component state → colour token mapping

| State | Token | Example |
|---|---|---|
| Published / success / merged | `--jade` / `--jade-light` | Published pill, merge confirmation, published version tag |
| Draft / in-progress / open | `--gold` / `--gold-light` | Draft pill, open proposal badge, current draft tag |
| Private / locked (semantic) | `--plum` / `--plum-light` | Private visibility pill, merged proposal status |
| Locked / inactive | `--ink-faint` / `--parchment-warm` | Locked document dot, closed proposal, disabled button |
| Primary action | `--accent` | Save button, main CTA, active nav border, active tab underline |
| Destructive | `#c0392b` (hardcoded) | Reject button, revoke button, error messages |
| Diff addition | `#6fcf97` (dark bg) / `#2a7a4a` (light bg) | `+` lines in diff viewer / proposal counter |
| Diff deletion | `#eb5757` (dark bg) / `#c0392b` (light bg) | `−` lines in diff viewer / proposal counter |

### Note on diff counter colours

The `+N` addition and `−N` deletion counters on proposal cards use **muted versions** (`#2a7a4a` green, `#c0392b` red) because they sit on a white card background. The full diff viewer uses the brighter versions (`#6fcf97`, `#eb5757`) because they sit on a near-black `#1a1714` background. Do not swap these — both are intentional.


---

## 7. Icons — SVG only, no emojis

**No emojis anywhere in the application.** This is a hard rule. Emojis render differently across operating systems, browsers, and devices — a feather that looks elegant on macOS looks flat and blocky on older Android, and completely different again on Windows. The inconsistency breaks the editorial aesthetic the design depends on.

> **v3.0 note:** the v3.0 feature additions (dark mode toggle, comment threads, focus mode) reintroduced four emoji — `🌙`/`☀️` for the theme toggle, `🔒` in a features-section mockup, `💬` for the comment thread label, and `⛶` for the focus-mode button (technically a Unicode symbol rather than a true emoji, but it renders as a coloured pictograph on several platforms and was replaced for consistency). These have been corrected back to inline SVG in the prototype you received. The icon map below already includes the replacements — `sun`, `moon`, `message-circle`, and `maximize`. If you are ever extending this app and feel tempted to drop in an emoji for a quick icon, check this section first; it is very easy for this rule to regress.

### What replaced what

| Was | Replaced with | Where |
|---|---|---|
| `🪶` feather | Inline SVG feather icon | All logo instances (landing nav, reader nav, app header) |
| `🔒` lock | Inline SVG lock icon | Bento/chapter "Owner controls" visual |
| `⟳` refresh | Inline SVG refresh icon | Proposal card open state, features "Proposal reviews" visual |
| `📝 📅 📌` | Removed — text labels stand alone | Editor doc stats |
| `📖` | Removed — plain text link | Sidebar "Browse published" |
| `🌙` / `☀️` moon/sun | Inline SVG moon and sun icons | Theme toggle button, all four instances |
| `💬` speech bubble | Inline SVG message-circle icon | Comment thread label, proposal comment-count toggle button |
| `⛶` (Unicode symbol, renders as pictograph on some platforms) | Inline SVG maximize/expand icon | Editor toolbar focus-mode button |

### What was kept

These are standard Unicode text characters, not emojis. They render as font glyphs, not platform-specific images, and are consistent everywhere:

| Character | Used for |
|---|---|
| `✦` | Kicker labels, eyebrow text, decorative accent |
| `✓` | Success confirmation text |
| `✕` | Close / reject labels |
| `→ ← ↓ ↗` | Navigation arrows, directional indicators |
| `—` | Em dash in prose |
| `+` `−` | Diff addition / deletion counters |

### SVG icon system in SvelteKit

Create a single `src/lib/components/ui/Icon.svelte` component rather than inlining SVG paths everywhere:

```svelte
<!-- src/lib/components/ui/Icon.svelte -->
<script lang="ts">
  let { name, size = 18, strokeWidth = 1.8, color = 'currentColor' } = $props<{
    name:         'feather' | 'lock' | 'refresh' | 'check' | 'x' | 'arrow-right'
                | 'arrow-left' | 'users' | 'file-text' | 'clock' | 'eye' | 'eye-off'
                | 'sun' | 'moon' | 'message-circle' | 'maximize';
    size?:        number;
    strokeWidth?: number;
    color?:       string;
  }>();

  const icons: Record<string, string> = {
    feather:        'M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z M16 8 2 22 M17.5 15 9 15',
    lock:           'M5 11V7a7 7 0 0 1 14 0v4 M3 11h18v11H3z',
    refresh:        'M1 4v6h6 M3.51 15a9 9 0 1 0 .49-3.5',
    check:          'M20 6 9 17l-5-5',
    x:              'M18 6 6 18 M6 6l12 12',
    'arrow-right':  'M5 12h14 M12 5l7 7-7 7',
    'arrow-left':   'M19 12H5 M12 19l-7-7 7-7',
    users:          'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
    'file-text':    'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8',
    clock:          'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 6v6l4 2',
    eye:            'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    'eye-off':      'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24 M1 1l22 22',
    sun:            'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 1v2 M12 21v2 M4.22 4.22l1.42 1.42 M18.36 18.36l1.42 1.42 M1 12h2 M21 12h2 M4.22 19.78l1.42-1.42 M18.36 5.64l1.42-1.42',
    moon:           'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
    'message-circle':'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',
    maximize:       'M8 3H5a2 2 0 0 0-2 2v3 M16 3h3a2 2 0 0 1 2 2v3 M21 16v3a2 2 0 0 1-2 2h-3 M3 16v3a2 2 0 0 0 2 2h3',
  };
</script>

<svg
  width={size} height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke={color}
  stroke-width={strokeWidth}
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d={icons[name]} />
</svg>
```

Usage:
```svelte
<Icon name="feather" size={20} />
<Icon name="refresh" size={16} color="var(--jade)" />
<Icon name="lock" size={18} />
<Icon name="moon" size={15} />
<Icon name="message-circle" size={13} />
```

For a more complete library in production, consider `lucide-svelte` — it has the same Feather icon set plus hundreds more, is tree-shakeable, and ships as proper Svelte components. `sun`, `moon`, and `message-circle` are standard names in that library too, so the `name` prop values chosen here are intentionally compatible if you migrate to it later.

---

## 8. Responsive design

Limarr is primarily a desktop writing tool — the editor, diff viewer, and version table are fundamentally wide-screen interfaces. However the landing page, reader page, and key app views must work well on tablet and be at minimum usable on mobile.

### Breakpoints

Two breakpoints only:

```
768px  — tablet:  single-column layouts, sidebar hidden, simplified tables
480px  — mobile:  stacked nav, full-width buttons, minimal table columns
```

All headline sizes use `clamp()` and scale continuously between breakpoints — no font-size overrides needed in media queries:

```css
.lp-hero h1          { font-size: clamp(28px, 6vw, 62px); }
.lp-features-heading { font-size: clamp(22px, 4vw, 40px); }
.lp-cta-section h2   { font-size: clamp(36px, 6vw, 72px); }
```

### What changes at each breakpoint

**Tablet (≤ 768px):**

| Element | Change |
|---|---|
| Landing nav | Hide middle links, keep logo + auth buttons |
| Hero CTAs | Stack vertically, full width |
| Social proof pair | Single column |
| App preview mockup | Hidden — too cramped to be useful |
| Bento grid | Single column |
| Closing CTA buttons | Stack vertically |
| Footer | Stack vertically, centred |
| Reader body | Column layout — aside below feed |
| App sidebar | Hidden — implement mobile nav separately (see below) |
| Editor | Stack editor + side panel vertically |
| Version table | Show: version tag, message, diff button only |
| Contributors table | Hide email column |
| Diff viewer | Unified view only — hide "Side by side" tab |

**Mobile (≤ 480px):**

| Element | Change |
|---|---|
| Landing nav | Logo + "Sign up free" only (hide "Log in") |
| App header | Hide document title and "Publish" button |
| Version table | Show: version tag, message, diff button only |
| Proposal cards | Stack icon + content + actions vertically |
| Contributors | Hide email and proposal count columns |

### The app sidebar on mobile

The fixed `240px` sidebar cannot exist on mobile. Implement one of:

**Option A — Bottom navigation (recommended):** A fixed bottom bar with icons for Documents, Proposals, Profile. Simple, native-feeling on touch devices.

**Option B — Slide-out drawer:** A hamburger button in the header opens a full-height overlay drawer. Use a `$state(false)` boolean and a CSS `transform: translateX()` transition.

The prototype sets `display: none` at `≤ 768px` — this is intentional. Do not try to shrink the sidebar into the layout. Implement a proper mobile navigation pattern in SvelteKit.

### Touch targets

All interactive elements must be at least `44×44px` on mobile:

```css
@media (max-width: 768px) {
  .tab           { min-height: 44px; }
  .rd-filter-chip { min-height: 44px; padding: 8px 14px; }
  .btn-sm        { min-height: 40px; padding: 8px 14px; }
  .vt-row        { min-height: 52px; }
}
```

### Testing targets

- iPhone SE — 375px (smallest common viewport)
- iPhone 14 — 390px
- iPad — 768px
- iPad Pro — 1024px (app shell must fully work here)
- Desktop — 1280px+

Test on real devices where possible — Chrome DevTools device emulation does not accurately replicate touch behaviour, scroll momentum, or font rendering.

---

## 9. Landing page — structure and components

### Nav — `LandingNav.svelte`

Two navigation links only: `Read ↗` (accented terracotta, opens reader) and `How it works` (smooth-scrolls to the steps section). No other links — dead links were deliberately removed because they damage credibility. Auth buttons on the right: `Log in` (ghost) and `Sign up free` (accent).

```svelte
<nav class="lp-nav">
  <a class="lp-logo" href="/">🪶 Limarr</a>
  <div class="lp-nav-links">
    <a class="nav-read" href="/read">Read ↗</a>
    <a href="#how-it-works">How it works</a>
  </div>
  <div class="lp-nav-cta">
    <a href="/login" class="btn btn-ghost-ink">Log in</a>
    <a href="/register" class="btn btn-accent">Sign up free</a>
  </div>
</nav>
```

In SvelteKit these become real `<a>` tags with real `href` values — not `onclick` handlers. SvelteKit's client-side router handles navigation automatically.

### Hero — `HeroSection.svelte`

The headline leads with what the product **is**, then the benefit:

```
Version-controlled writing.
Finally built for prose.
```

The `Finally` is in Lora italic and terracotta — the contrast between the Syne heading and the serif em is deliberate and should be preserved. Three CTAs: `Start reading` (jade), `Start writing free` (accent), `How it works` (outline ghost).

### Social proof — `SocialProof.svelte`

**This is a two-tier layout, not three equal panels.** The structure is:

1. A section label "What writers are saying" in DM Mono, flanked by hairline rules on each side (`::before` and `::after` pseudo-elements)
2. A **hero quote** on a dark `--ink` background: large Lora italic text, a decorative large `"` in terracotta at 35% opacity as a `::before`-positioned element, and an author attribution with a coloured initials avatar
3. A **two-card grid** below: each card has a coloured initials avatar, Lora italic quote text, and an attribution block separated from the quote by a `parchment-warm` top border

The quotes are written to describe specific moments a writer would recognise — not generic product praise:

- Hero: *"I rewrote my introduction four times over two weeks. With Limarr I could actually see what I'd lost — and get it back."*
- Card 1: *"My editor used to send me a Google Doc full of comments. Now she opens a proposal and I can see exactly what she changed, line by line, before I decide."*
- Card 2: *"I published version two of a piece I thought was finished. The ability to keep writing without touching what readers already saw is something I didn't know I needed."*

Do not replace these with generic praise. The specificity is the point.

Author avatar colours:
- Amara Kingsford → `var(--accent)` (terracotta)
- Tunde Mensah → `var(--jade)` (green)
- Remi Osei → `var(--plum)` (purple)

### App preview mockup — `AppPreview.svelte`

A static HTML browser-frame mock showing the editor interface — dark bar with three traffic-light dots, a sidebar with document list, the editor content area, and a version panel. This is purely decorative and built entirely in HTML/CSS with no images. Port it as a static Svelte component with no props.

### Features — `BentoFeatures.svelte`

An **asymmetric bento grid**, not four equal cards. The layout is:
- Section header: large `Syne` heading left-aligned, subtitle directly below it (not split across columns)
- Grid: two columns, `1.1fr 1fr` ratio
- **Left column (hero tile):** dark `--ink` background, grain texture via SVG data URL `::before`, full height spanning both rows. Contains: a `DM Mono` kicker label, a large Syne/Lora italic title, a description, and a mock version timeline at the bottom showing v1–v4 with coloured status dots
- **Right column:** stacked — one tall proposal tile on top, a two-card pair below
  - Proposal tile: white card, no top border strip, contains a mini diff preview with `#2e2b28` background (lighter dark, not near-black)
  - Bottom pair: Owner controls (parchment background with status chip pills) + Public reading (dark tile matching the hero)

The mini diff inside the proposal tile uses `#2e2b28` background — this is intentionally lighter than the full diff viewer's `#1a1714`. The red and green text colours remain the same (`#eb5757`, `#6fcf97`) because they read correctly against this mid-dark background.

### How it works — `HowItWorks.svelte`

Four numbered steps. **No API endpoint tags** — this page is for all writers, not developers. The copy is human-facing:

1. Create a document & write — "Nothing is published until you decide it's ready."
2. Save versions & publish — "Your working draft and your published version are always managed separately."
3. Invite contributors — "Contributors can propose changes — but cannot publish directly. You stay in control."
4. Review & merge proposals — "Accept it to fold it into your draft, or close it. Nothing changes without your say."

### Closing CTA — `ClosingCTA.svelte`

This section is designed to be a **full stop** — large and definitive, not a small afterthought. Key details:

- Padding: `120px 48px 100px` top/bottom — much more breathing room than a standard section
- A `::before` pseudo-element adds a radial gradient glow in terracotta at 15% opacity behind the headline — no image needed
- Headline: `clamp(36px, 6vw, 72px)` — fills the dark section with real weight
- Headline structure: `Your words deserve` on line one, `better infrastructure.` on line two in Lora italic + terracotta
- An eyebrow label above: `✦ Ready when you are` in DM Mono
- Two buttons: `Start writing free →` (accent) + `Browse published writing` (outline — light border on dark bg, distinct from the light-background outline variant)
- A footnote below the buttons: `No credit card required · Free forever for solo writers` in DM Mono — addresses the last objection before a visitor bounces

---

## 10. Reader / discover page

### Structure

The reader page is split into two states — **feed view** and **single article view** — which in SvelteKit become two routes:

```
/read          → feed (list of published articles)
/read/[id]     → single article
```

### Reader nav — `ReaderNav.svelte`

Simple: logo (links back to `/`), a `← Back to home` text link on the right, and a `Sign up free` accent button. No document navigation — this is a public page.

### Reader hero — `ReaderHero.svelte`

A dark `--ink` strip immediately below the nav with a terracotta accent border at the bottom. No scrolling needed — this is the first thing a visitor sees. Contains: a small DM Mono eyebrow ("Published writing"), a large Syne headline, and a single line of subtext.

This section is intentionally visible without scrolling so readers understand immediately what the page is and can start browsing. Do not bury the feed below a large hero.

### Filter bar — `FilterBar.svelte`

Immediately below the hero — also visible without scrolling. Horizontal row of tag filter chips (`All`, `Essay`, `Linguistics`, `Creative`, `History`) with a result count on the right. Active chip: dark `--ink` background with parchment text. Inactive: transparent with parchment border.

In SvelteKit the active filter is `$state()` in the page component — it does not need a URL parameter since filtering is a local UI preference that does not need to be shareable.

### Feed layout

Two-column layout at the page level: main feed (flex: 1) + aside (260px). The aside has a "Writers" widget (list of authors with initials avatars) and a dark CTA box encouraging sign-up.

### Article cards — `ArticleCard.svelte`

Each card has: author initials avatar + name, tag chip, date, large Syne title, Lora excerpt (clamped to 3 lines via `display: -webkit-box; -webkit-line-clamp: 3; line-clamp: 3`), word count, version badge, and a `Read →` button. The **first card** in the feed gets `rd-card-featured` which increases the title font size slightly.

### Article view — `ArticleBody.svelte`

When a reader clicks a card, they navigate to `/read/[id]`. The article view is clean and minimal: back button, tag pill + version badge, large Syne title, a byline strip with avatar / author name / date, then the body content, then a footer with word count and a "Write on Limarr →" CTA.

Body content comes from the API as an array of typed blocks:
```ts
type Block = { type: 'h2' | 'p'; text: string }
```

Render these as semantic HTML — `<h2>` or `<p>`. Never use `{@html}` for this — the text values from the API are plain text strings, not HTML. A `{#each body as block}` with `{#if block.type === 'h2'}<h2>{block.text}</h2>{:else}<p>{block.text}</p>{/if}` is the correct pattern.

---

## 11. App shell

### Header — `AppHeader.svelte`

Dark `--ink` background, terracotta bottom border (`border-bottom: 2px solid var(--accent)`). Left: logo (links to `/`). Centre: current document title in DM Mono with the draft version number. Right: `Publish` (ghost) + `Save Draft` (accent) buttons + user avatar.

### Sidebar — `AppSidebar.svelte`

Background `#211e1b` — intentionally warmer than `--ink`. Two sections: "My Documents" and "Shared with Me". Each document shows a coloured status dot:
- Published → `var(--jade)`
- Draft → `var(--gold)`
- Locked → `var(--ink-faint)`
- Private → `var(--plum)`

Active document gets accent left border + parchment text + bold weight. A proposal count badge (DM Mono, accent background) shows on shared documents with open proposals.

Bottom section: "New Document" action + "Browse published" link (goes to `/read`) + "Back to Home" link.

### Tab bar — `AppTabs.svelte`

URL-driven — the active tab is determined by `$page.url.pathname`, not a state variable:

```svelte
<script lang="ts">
  import { page } from '$app/stores';
  let { docId, proposalCount } = $props<{ docId: string; proposalCount: number }>();
  const tabs = $derived([
    { label: 'Editor',       path: `/app/${docId}` },
    { label: 'Proposals',    path: `/app/${docId}/proposals`,    count: proposalCount },
    { label: 'Versions',     path: `/app/${docId}/versions` },
    { label: 'Contributors', path: `/app/${docId}/contributors` },
  ]);
</script>
{#each tabs as tab}
  <a href={tab.path} class="tab" class:active={$page.url.pathname === tab.path}>
    {tab.label}
    {#if tab.count > 0}<span class="tab-count">{tab.count}</span>{/if}
  </a>
{/each}
```

### Proposals panel

Each proposal card has: a coloured status icon (jade open circle, plum checkmark for merged, red × for rejected), title, description, author + age, status pill, `+N` green additions counter and `−N` red deletions counter, and three action buttons (Accept / View diff / Reject).

The diff is toggled inline within the card — `diffExpanded` is local `$state()` per card. When expanded, a compact dark diff block appears below the description.

Proposal mutations (accept, reject) must be SvelteKit form actions — not client-side fetch calls. Use `use:enhance` for optimistic UI: flip the card's status immediately, roll back if the server returns an error.

### Versions panel

A table with six columns: version tag, commit message, author, date, state pill, and a `diff ↓` button. Clicking any row or the diff button triggers the diff viewer to appear below the table.

The diff viewer shows:
- A dark header with the comparison title and addition/deletion counts
- Two tabs: Unified and Side by side
- Unified: dark `#1a1714` background, line numbers in a darker gutter, `+` lines in jade, `−` lines in red
- Split: two columns (Before / After) side by side, same colour coding

The diff data comes from `GET /documents/:id/versions/:a/diff/:b`. Call this lazily — only when a user first clicks a diff button, not on page load. Cache it locally in `$state()` so clicking the same comparison again doesn't re-fetch.

### Contributors panel

A table: initials avatar, name, email, proposal counts (open + merged), status, Revoke button. Below the table: a permissions notice box on `parchment-warm` background explaining that contributors can propose but not publish.

Revoke uses a form action with a confirm dialog. On revoke, the row greys out (`opacity: 0.35`) and the button disables — do not remove the row from the DOM immediately, it is useful as a record.

---

## 12. Comment threads

This is the only v3.0 feature with real backend impact. It adds threaded discussion to proposals — contributors and the document owner can talk through a proposed change before it's accepted or rejected, rather than negotiating blind.

### Where it lives in the prototype

Each proposal card has a comment toggle button next to the diff stats (`+N` / `−N` counters). Clicking it expands a thread below the diff, showing every comment in order, a resolved/unresolved state per comment, and a single-line input at the bottom to add a new one. This is `_commentThreadHTML()` in `app.js` — the function takes a `comments` array and a `proposalId` and returns the rendered thread HTML.

### Data shape

```ts
// src/lib/types.ts — add this
export interface Comment {
  id:               string;
  proposalId:       string;
  authorId:         string;
  authorName:       string;
  authorInitials:   string;
  authorColor:      string;
  text:             string;          // 1–2000 chars, plain text or simple Markdown
  age:              string;          // human-readable relative time, computed client-side
  createdAt:        string;          // ISO 8601
  updatedAt:        string;          // ISO 8601
  resolved:         boolean;
  resolvedAt:        string | null;
  resolvedBy:        string | null;
  inline:           boolean;        // anchored to a specific diff line — not yet built in the UI, schema supports it
  lineNumber:       number | null;
  parentId:         string | null;  // nested replies — schema supports it, UI does not render threading yet
}
```

`Proposal` gains two fields:

```ts
export interface Proposal {
  // ...existing fields from v2.0...
  commentCount:     number;
  resolvedCount:    number;
  comments:         Comment[];      // empty on list views, populated on detail views
  diffExpanded:     boolean;        // UI-only — see note below
  commentsExpanded: boolean;        // UI-only — see note below
}
```

### UI-only fields — do not send these to the backend

`diffExpanded` and `commentsExpanded` are pure presentation state — whether a section is currently visible. They exist on the prototype's `state.app.proposals[n]` objects because the prototype has no component-local state mechanism; everything lives in one global object. **In SvelteKit these become `$state()` booleans local to `ProposalCard.svelte` and never touch the API.**

```svelte
<!-- ProposalCard.svelte -->
<script lang="ts">
  let { proposal } = $props<{ proposal: Proposal }>();
  let diffExpanded     = $state(false);
  let commentsExpanded = $state(false);
</script>
```

If you see `diffExpanded` or `commentsExpanded` show up in a PATCH request body during development, that's a bug — strip them before sending, or better, never include them in the payload type in the first place:

```ts
// When submitting a proposal update, exclude UI state explicitly
type ProposalUpdatePayload = Pick<Proposal, 'status'>;  // not Partial<Proposal>
```

### Fetching comments

Comments are not embedded in the proposal list response (`GET /documents/:id/proposals`) — only `commentCount` and `resolvedCount` are. Fetch the full thread lazily, when a user actually expands a proposal's comment section:

```svelte
<script lang="ts">
  let { proposal } = $props<{ proposal: Proposal }>();
  let commentsExpanded = $state(false);
  let comments = $state<Comment[] | null>(null);
  let loading = $state(false);

  async function expandComments() {
    commentsExpanded = !commentsExpanded;
    if (commentsExpanded && comments === null) {
      loading = true;
      const res = await fetch(`/api/proposals/${proposal.id}/comments`);
      const data = await res.json();
      comments = data.comments;
      loading = false;
    }
  }
</script>
```

This avoids fetching comment bodies for every proposal in a list the user never expands — the same N+1 concern the backend handoff flags in its own performance section.

### Posting a new comment

Use a SvelteKit form action, not a raw client fetch — consistent with every other mutation in this app:

```ts
// src/routes/app/[docId]/proposals/+page.server.ts
export const actions = {
  // ...existing merge/reject actions...

  addComment: async ({ params, request, fetch, locals }) => {
    const data       = await request.formData();
    const proposalId = data.get('proposalId') as string;
    const text       = data.get('text') as string;

    if (!text || text.trim().length === 0) {
      return fail(400, { error: 'Comment cannot be empty' });
    }
    if (text.length > 2000) {
      return fail(400, { error: 'Comment is too long (max 2000 characters)' });
    }

    const res = await fetch(`/api/proposals/${proposalId}/comments`, {
      method:  'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${locals.accessToken}`,
      },
      body: JSON.stringify({ text: text.trim() }),
    });

    if (!res.ok) return fail(res.status, { error: 'Could not post comment' });
    return { comment: await res.json() };
  },

  resolveComment: async ({ params, request, fetch, locals }) => {
    const data      = await request.formData();
    const proposalId = data.get('proposalId') as string;
    const commentId = data.get('commentId') as string;
    const resolved  = data.get('resolved') === 'true';

    const res = await fetch(`/api/proposals/${proposalId}/comments/${commentId}`, {
      method:  'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${locals.accessToken}`,
      },
      body: JSON.stringify({ resolved }),
    });

    if (!res.ok) return fail(res.status, { error: 'Could not update comment' });
    return { updated: commentId };
  },
};
```

The prototype's input field submits on `Enter` keypress via `onkeydown`. In SvelteKit, wire this to `use:enhance` on a form so it works with JavaScript disabled too — the input becomes a real `<form>` with a hidden `proposalId` field, not a bare `<input>` with a keyboard handler.

### Authorisation — enforce this client-side too, even though the backend is the real gate

| Action | Comment author | Proposal/document owner | Other contributor | Reader |
|---|---|---|---|---|
| View comments | ✓ | ✓ | ✓ | ✗ (never exposed publicly) |
| Post a comment | ✓ | ✓ | ✓ | ✗ |
| Edit own comment text | ✓ | ✗ | ✗ | ✗ |
| Mark resolved/unresolved | ✗ | ✓ | ✗ | ✗ |
| Delete a comment | ✓ (own) | ✓ (any) | ✗ | ✗ |

The backend enforces all of this — see Section 24. On the frontend, **hide UI you know the user can't use** so the experience doesn't feel broken: don't render a "Resolve" toggle on comments for a contributor who isn't the owner, don't render an edit pencil on someone else's comment. This is purely an honesty-of-interface concern, not a security boundary — the security boundary is the backend rejecting the request regardless of what the UI shows.

### Realtime — not built yet, but the contract anticipates it

The backend handoff proposes either WebSocket events (`comment.created`, `comment.updated`, `comment.resolved`) or a Server-Sent Events stream at `GET /proposals/:id/events`. **Neither is required for the first SvelteKit build.** Ship comments as a request/response feature first — post a comment, the page shows it after the form action completes. Add realtime later as a separate piece of work once the core flow is solid. If/when you do add it, SSE is the simpler of the two options to integrate into SvelteKit — a `+page.svelte` can open an `EventSource` in `onMount` and patch the local `comments` array as events arrive, with no extra server infrastructure beyond what FastAPI already needs for the stream itself.

---

## 13. Dark mode

v3.0 introduces a real dark mode — not a visual mockup, a working `html.dark` class toggle with every design token given a dark equivalent and persistence across sessions.

### How it works in the prototype

A single class on the document root:

```css
html.dark { /* every --variable redefined here */ }
```

Toggled by `toggleTheme()` in `app.js`, which flips `document.documentElement.classList`, writes the preference to `localStorage`, and updates four theme-toggle button icons (landing nav, reader nav, article view, app header) via `updateThemeIcons()`. On boot, `initTheme()` checks `localStorage` first, then falls back to `prefers-color-scheme: dark` if no explicit preference is stored.

### SvelteKit implementation

Do not reimplement this as a Svelte store flipping inline styles — use the same CSS class strategy, it's the right approach and ports directly. The only real decision is **where the class gets applied** to avoid a flash of the wrong theme on page load.

**The flash-of-wrong-theme problem:** if the dark/light decision is made in a `<script>` tag that runs after the page has already painted, users on dark mode see a flash of light mode first. Fix this by setting the class **before** the page renders, using an inline script in `app.html`:

```html
<!-- src/app.html -->
<!DOCTYPE html>
<html lang="en" %sveltekit.theme%>
<head>
  <script>
    // Runs before paint — no flash
    (function () {
      const saved = localStorage.getItem('limarr-theme');
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const dark = saved === 'dark' || (saved === null && systemDark);
      if (dark) document.documentElement.classList.add('dark');
    })();
  </script>
  %sveltekit.head%
</head>
<body data-sveltekit-preload-data="hover">
  <div style="display: contents">%sveltekit.body%</div>
</body>
</html>
```

This is the one acceptable place in the entire app for a plain inline `<script>` rather than SvelteKit-managed JS — it has to run synchronously before first paint, which rules out a Svelte component or an `onMount` hook.

### The toggle store

```ts
// src/lib/stores/theme.ts
import { writable } from 'svelte/store';

function createThemeStore() {
  const { subscribe, set } = writable<'light' | 'dark'>('light');

  return {
    subscribe,
    init() {
      const isDark = document.documentElement.classList.contains('dark');
      set(isDark ? 'dark' : 'light');
    },
    toggle() {
      const next = document.documentElement.classList.toggle('dark') ? 'dark' : 'light';
      localStorage.setItem('limarr-theme', next);
      set(next);
    },
  };
}

export const theme = createThemeStore();
```

```svelte
<!-- ThemeToggle.svelte -->
<script lang="ts">
  import { theme } from '$lib/stores/theme';
  import Icon from '$lib/components/ui/Icon.svelte';
  import { onMount } from 'svelte';

  onMount(() => theme.init());
</script>

<button class="theme-toggle" onclick={() => theme.toggle()} title="Toggle dark mode">
  <Icon name={$theme === 'dark' ? 'sun' : 'moon'} size={15} />
</button>
```

Add `sun` and `moon` path strings to the `Icon.svelte` component's `icons` map from Section 7 — both are now used here instead of emoji, per the no-emoji rule.

### What needs a dark variant

Every colour token in `:root` needs a corresponding override inside `html.dark`. This is mechanical but exhaustive — go through every CSS variable defined in Section 6's design system table and confirm a dark-mode value exists for each. Pay specific attention to:

- Diff viewer colours (`+`/`−` green and red) — these need to stay legible on a dark `--bg`, not just inherit
- The bento grid hero tile, which is already dark in light mode — check it doesn't look identical or jarring in dark mode
- Shadow values — box-shadows tuned for a light background usually need to be more subtle or removed entirely in dark mode, since dark-on-dark shadows read as muddy rather than elevated

### One theme per session, not per component

Do not let individual components decide their own light/dark styling independently — the `html.dark` class is global and every component should simply reference CSS variables that already resolve correctly based on that one class. If you find a component hardcoding a colour decision based on `$theme` in JS rather than letting CSS handle it, that's a sign the CSS variable for that case is missing, not a sign you need JS-driven theming.

---

## 14. Reading enhancements

Three additions to the article reading experience, all pure frontend with zero backend impact: a scroll progress bar, a floating table of contents, and font-size controls.

### Reading progress bar

A thin bar fixed to the top of the viewport (`#reading-progress` in the prototype) that fills left-to-right as the reader scrolls through an article. Driven by `initScrollTracking()` in `app.js`, which listens to scroll position and computes a percentage based on how far through the `.rd-article-body` element the viewport currently is.

```svelte
<!-- ReadingProgress.svelte -->
<script lang="ts">
  let progress = $state(0);

  function updateProgress() {
    const article = document.querySelector('.rd-article-body');
    if (!article) return;
    const rect = article.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    const scrolled = -rect.top;
    progress = Math.max(0, Math.min(100, (scrolled / total) * 100));
  }

  import { onMount } from 'svelte';
  onMount(() => {
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  });
</script>

<div class="reading-progress" style="width: {progress}%"></div>
```

Only render this component when on an article route — it has no purpose on the feed, landing page, or app shell. Mount it inside `read/[id]/+page.svelte`, not the root layout.

### Floating table of contents

Built from the article's `h2`/`h3` blocks. The prototype's `_buildTOC()` function filters the article body for heading blocks and renders a clickable list that smooth-scrolls to each section. It becomes visible only after the reader has scrolled past the article title (`tocVisible` in `state.ui`), so it doesn't clutter the initial view.

```svelte
<!-- FloatingTOC.svelte -->
<script lang="ts">
  let { headings } = $props<{ headings: Array<{ id: string; text: string; level: 'h2' | 'h3' }> }>();
  let visible = $state(false);

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
</script>

{#if headings.length > 0}
  <div class="floating-toc" class:visible>
    <div class="floating-toc-label">Contents</div>
    {#each headings as h}
      <a class="floating-toc-item {h.level}" onclick={() => scrollToSection(h.id)}>{h.text}</a>
    {/each}
  </div>
{/if}
```

The headings array comes from the same Markdown content rendered in the article body — extract heading text and generate slugged IDs when you parse the Markdown server-side (see Section 16 for the Markdown rendering pipeline). Attach matching `id` attributes to the rendered `<h2>`/`<h3>` tags so the TOC's scroll targets actually exist in the DOM.

### Font size controls

A row of four buttons (`14 / 16 / 18 / 20`) that adjust the article body's font size, persisted per session. This is genuinely just a `$state()` number controlling inline `font-size` on the article container — no backend involvement at all.

```svelte
<script lang="ts">
  let fontSize = $state(16);
</script>

<div class="font-size-controls">
  {#each [14, 16, 18, 20] as size}
    <button class="font-size-btn" class:active={fontSize === size} onclick={() => fontSize = size}>A</button>
  {/each}
</div>

<div class="rd-article-body" style="font-size: {fontSize}px;">
  <!-- article content -->
</div>
```

Consider persisting this choice to `localStorage` so it survives a page reload — the prototype does not currently do this, but it's a one-line addition worth making in the real build.

### Estimated read time

Computed from word count, not stored on the backend — `_estimateReadTime()` in the prototype divides word count by 200 (a standard average reading speed) and rounds up. Compute this the same way client-side or server-side in the `load()` function, either is fine since it's a pure function of `wordCount`, which the API already returns.

---

## 15. Editor focus mode

A distraction-free writing mode for the editor — hides the sidebar, tab bar, and side panel, leaving just the text and a minimal floating toolbar. Toggled by a toolbar button or the `Ctrl+Shift+F` keyboard shortcut.

### Implementation

The prototype uses two coordinated elements: a `.focus-mode-overlay` that dims everything else, and a `.focus-mode-toolbar` that floats above the editor with a minimal set of formatting controls plus an "Exit Focus" button. `toggleFocusMode()` adds/removes an `.active` class on both and on the editor wrapper itself.

```svelte
<!-- FocusMode.svelte -->
<script lang="ts">
  let { active = false, onToggle } = $props<{ active: boolean; onToggle: () => void }>();

  function handleKeydown(e: KeyboardEvent) {
    if (e.ctrlKey && e.shiftKey && e.key === 'F') {
      e.preventDefault();
      onToggle();
    }
    if (e.key === 'Escape' && active) {
      onToggle();
    }
  }

  import { onMount } from 'svelte';
  onMount(() => {
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  });
</script>

<div class="focus-mode-overlay" class:active></div>
{#if active}
  <div class="focus-mode-toolbar active">
    <span class="focus-mode-hint">Focus Mode</span>
    <div class="toolbar-sep"></div>
    <!-- minimal formatting controls -->
    <button class="btn-sm btn-sm-ghost" onclick={onToggle}>Exit Focus</button>
  </div>
{/if}
```

`active` lives as `$state(false)` in the editor page component (`app/[docId]/+page.svelte`), toggled by both the toolbar button and the keyboard shortcut. It is not document data and never needs to reach the backend — it's a pure editing-session preference, gone the moment the user navigates away.

### Escape key

Add `Escape` to exit focus mode in addition to the toggle button and keyboard shortcut — this is standard behaviour for any modal-like overlay and users will expect it even though the prototype's keyboard handler only listens for the enter shortcut, not the exit one.

---

## 16. Editor decision — Markdown + TipTap

This is the most consequential frontend decision in the entire app. It is settled: **document content is stored and transmitted as Markdown strings.** Do not deviate from this without a conversation with the backend developer first, because the content format is an API contract that affects both sides.

### Why Markdown

- The API contract is a plain string — `content: string` in the request and response body. Simple to validate, simple to store, simple to version-diff on the backend.
- Markdown is portable. If a writer wants to export their work, copy it to another tool, or read it as plain text, it remains readable without a parser.
- The diff viewer works naturally on Markdown — line-by-line diffs of a text file are meaningful and human-readable.
- The public reader page renders Markdown to HTML on the server before sending to the browser, which means clean semantic HTML for readers without any client-side rendering cost.

### TipTap as the editor

Install TipTap with the Markdown extension:

```bash
npm install @tiptap/core @tiptap/pm
npm install @tiptap/starter-kit
npm install @tiptap/extension-markdown
# Or the community Markdown extension if the official one is not yet stable:
npm install tiptap-markdown
```

Basic setup inside `EditorArea.svelte`:

```svelte
<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { Editor } from '@tiptap/core';
  import StarterKit from '@tiptap/starter-kit';
  import { Markdown } from 'tiptap-markdown';

  let { initialContent, onUpdate } = $props<{
    initialContent: string;          // Markdown string from the API
    onUpdate: (markdown: string) => void;
  }>();

  let element: HTMLDivElement;
  let editor: Editor;

  onMount(() => {
    editor = new Editor({
      element,
      extensions: [
        StarterKit,
        Markdown,
      ],
      content: initialContent,       // TipTap parses Markdown on load
      onUpdate: ({ editor }) => {
        // getMarkdown() serialises the document back to a Markdown string
        onUpdate(editor.storage.markdown.getMarkdown());
      },
    });
  });

  onDestroy(() => editor?.destroy());
</script>

<div bind:this={element} class="editor-body"></div>
```

The parent component calls `onUpdate` on every keystroke and debounces before sending to the save-draft form action — do not call the API on every keystroke. A 1–2 second debounce after the last keypress is the right pattern.

### What the save-draft form action receives

```ts
// src/routes/app/[docId]/+page.server.ts
export const actions = {
  save: async ({ params, request, fetch, locals }) => {
    const data    = await request.formData();
    const content = data.get('content') as string;  // Markdown string
    const title   = data.get('title') as string;

    const res = await fetch(`/api/documents/${params.docId}`, {
      method:  'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${locals.accessToken}`,
      },
      body: JSON.stringify({ title, content }),  // content is raw Markdown
    });

    if (!res.ok) return fail(res.status, { error: 'Could not save draft' });
    return { saved: true };
  }
};
```

### What the reader page does with Markdown

On the server side, before sending to the browser, convert Markdown to safe HTML using a server-side renderer. Never do this in the browser — it is unnecessary client-side work and introduces an XSS surface.

```bash
npm install marked       # Markdown → HTML
npm install dompurify    # sanitise the HTML output
npm install @types/dompurify --save-dev
```

```ts
// src/routes/read/[id]/+page.server.ts
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';   // DOMPurify needs a DOM in Node

const window = new JSDOM('').window;
const purify = DOMPurify(window as any);

export const load = async ({ params, fetch }) => {
  const res     = await fetch(`/api/public/documents/${params.id}`);
  const article = await res.json();

  // Convert Markdown to sanitised HTML on the server
  const rawHtml  = await marked(article.content);
  const safeHtml = purify.sanitize(rawHtml, {
    ALLOWED_TAGS: ['p','h1','h2','h3','h4','blockquote','ul','ol','li',
                   'strong','em','a','code','pre','br','hr'],
    ALLOWED_ATTR: ['href'],  // only on <a> — nothing else
  });

  return { article, contentHtml: safeHtml };
};
```

In the Svelte component:
```svelte
<!-- Safe — content was sanitised server-side before this point -->
{@html contentHtml}
```

This is the one legitimate use of `{@html}` in the entire app. The sanitisation happens on the server before the string ever reaches the template.

### Word count

TipTap can give you a real-time word count via a character count extension:

```bash
npm install @tiptap/extension-character-count
```

```ts
import CharacterCount from '@tiptap/extension-character-count';

extensions: [
  StarterKit,
  Markdown,
  CharacterCount,
],
```

```svelte
{editor.storage.characterCount.words()} words
```

Send the word count to the API on every save alongside the content — store it in the database so the reader feed can display it without recomputing on every request.

### Diffs on Markdown

Because content is plain Markdown, version diffs are line-by-line text diffs — exactly what the diff viewer is already designed to show. The backend computes the diff using Python's `difflib` (or a similar library) and returns the `DiffLine[]` array. The frontend renders it. No special handling needed on the frontend side.

---

## 17. State → SvelteKit mapping

### State object → where it lives

| Prototype `state.*` | SvelteKit equivalent | Notes |
|---|---|---|
| `state.screen` | SvelteKit router / `goto()` | Screens are routes |
| `state.reader.articles` | `data.articles` from `+page.server.ts` | Server-fetched |
| `state.reader.activeFilter` | `$state()` in `read/+page.svelte` | Local UI — no URL needed |
| `state.reader.openArticleId` | URL param `[id]` | Separate route |
| `state.app.activeTab` | `$page.url.pathname` | URL is source of truth |
| `state.app.proposals` | `data.proposals` from `+page.server.ts` | Co-fetched with document |
| `state.app.contributors` | `data.contributors` from `+page.server.ts` | Co-fetched with document |
| `state.app.diff.visible` | `$state()` in `DiffViewer.svelte` | Local component state |
| `state.app.diff.data` | `$state()` in `VersionTable.svelte` | Set on row click, cached |
| `state.app.diff.activeView` | `$state()` in `DiffViewer.svelte` | Unified vs split |
| `state.toast` | Svelte store in `$stores/toast.ts` | Global, in root layout |

### SEED data → load() functions

```ts
// src/routes/read/+page.server.ts
export const load = async ({ fetch }) => {
  const res = await fetch('/api/public/documents');
  if (!res.ok) throw error(res.status, 'Could not load articles');
  return { articles: await res.json() };
};
```

```ts
// src/routes/app/[docId]/+page.server.ts
export const load = async ({ params, fetch, locals }) => {
  const headers = { Authorization: `Bearer ${locals.accessToken}` };
  const [doc, versions] = await Promise.all([
    fetch(`/api/documents/${params.docId}`, { headers }).then(r => r.json()),
    fetch(`/api/documents/${params.docId}/versions`, { headers }).then(r => r.json()),
  ]);
  if (!doc.id) throw error(404, 'Document not found');
  return { doc, versions };
};
```

### Mutations → form actions

```ts
// src/routes/app/[docId]/proposals/+page.server.ts
export const actions = {
  merge: async ({ request, fetch, locals }) => {
    const data       = await request.formData();
    const proposalId = data.get('proposalId') as string;
    const res = await fetch(`/api/proposals/${proposalId}/accept`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${locals.accessToken}` },
    });
    if (!res.ok) return fail(res.status, { error: 'Could not merge proposal' });
    return { merged: proposalId };
  },
  reject: async ({ request, fetch, locals }) => {
    const data       = await request.formData();
    const proposalId = data.get('proposalId') as string;
    const res = await fetch(`/api/proposals/${proposalId}/reject`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${locals.accessToken}` },
    });
    if (!res.ok) return fail(res.status, { error: 'Could not reject proposal' });
    return { rejected: proposalId };
  },
};
```

---

## 18. Authentication implementation

### hooks.server.ts — runs on every request

```ts
import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
  const refreshToken = event.cookies.get('refresh_token');

  if (refreshToken) {
    try {
      const res = await fetch(`${process.env.API_BASE}/auth/refresh`, {
        method:  'POST',
        headers: { Cookie: `refresh_token=${refreshToken}` },
      });
      if (res.ok) {
        const { access_token, user } = await res.json();
        event.locals.accessToken = access_token;  // memory only — never sent to browser
        event.locals.user        = user;
      } else {
        event.cookies.delete('refresh_token', { path: '/' });
      }
    } catch { /* network error — fail silently */ }
  }

  const response = await resolve(event);

  // Security headers — see section 14
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Content-Security-Policy', [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
  ].join('; '));
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  }
  response.headers.delete('X-Powered-By');

  return response;
};
```

### app.d.ts

```ts
declare global {
  namespace App {
    interface Locals {
      user?:        { id: string; email: string; name: string };
      accessToken?: string;
    }
    interface PageData {
      user?: { id: string; email: string; name: string } | null;
    }
  }
}
export {};
```

### Auth guard

```ts
// src/routes/app/+layout.server.ts
import { redirect } from '@sveltejs/kit';

export const load = async ({ locals, url }) => {
  if (!locals.user) {
    throw redirect(303, `/login?redirectTo=${encodeURIComponent(url.pathname)}`);
  }
  return { user: locals.user };
};
```

### Login form action

```ts
// src/routes/login/+page.server.ts
import { fail, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { superValidate } from 'sveltekit-superforms';
import { zod } from 'sveltekit-superforms/adapters';

const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(8),
});

export const load = async () => ({ form: await superValidate(zod(loginSchema)) });

export const actions = {
  default: async ({ request, fetch, cookies, url }) => {
    const form = await superValidate(request, zod(loginSchema));
    if (!form.valid) return fail(400, { form });

    const res = await fetch(`${process.env.API_BASE}/auth/login`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(form.data),
    });

    if (!res.ok) {
      form.errors.email = ['Invalid email or password'];  // never say which field
      return fail(401, { form });
    }

    const { refresh_token } = await res.json();

    cookies.set('refresh_token', refresh_token, {
      httpOnly: true,
      secure:   true,
      sameSite: 'strict',
      path:     '/',
      maxAge:   60 * 60 * 24 * 30,
    });

    const redirectTo = url.searchParams.get('redirectTo') ?? '/app';
    // Validate — only allow relative paths on same origin
    const safeRedirect = redirectTo.startsWith('/') && !redirectTo.startsWith('//')
      ? redirectTo : '/app';
    throw redirect(303, safeRedirect);
  }
};
```

---

## 19. Key component examples

### DiffViewer.svelte

```svelte
<script lang="ts">
  import type { DiffLine } from '$lib/types';
  let { title, additions, deletions, lines, onClose } = $props<{
    title: string; additions: number; deletions: number;
    lines: DiffLine[]; onClose: () => void;
  }>();
  let activeView = $state<'unified' | 'split'>('unified');
  const splitLines = $derived(() => {
    const lefts: DiffLine[] = [], rights: DiffLine[] = [];
    for (const l of lines) {
      if      (l.t === 'del') lefts.push(l);
      else if (l.t === 'add') rights.push(l);
      else if (l.t === 'ctx') { lefts.push(l); rights.push(l); }
    }
    return { lefts, rights };
  });
</script>

<div class="diff-viewer">
  <div class="diff-viewer-header">
    <div class="diff-viewer-title">{title}</div>
    <div class="diff-viewer-meta">
      <span class="diff-stat-add">+{additions} addition{additions !== 1 ? 's' : ''}</span>
      <span class="diff-stat-del">−{deletions} deletion{deletions !== 1 ? 's' : ''}</span>
      <button class="btn-sm btn-sm-ghost" onclick={onClose}>Close ✕</button>
    </div>
  </div>
  <div class="diff-viewer-tabs">
    <button class="diff-tab" class:active={activeView === 'unified'}
      onclick={() => activeView = 'unified'}>Unified</button>
    <button class="diff-tab" class:active={activeView === 'split'}
      onclick={() => activeView = 'split'}>Side by side</button>
  </div>
  {#if activeView === 'unified'}
    <div class="diff-block-inner">
      {#each lines as line}
        {#if line.t === 'hdr'}
          <div class="diff-line-hdr">{line.text}</div>
        {:else}
          <div class="diff-line-row"
            class:diff-line-add={line.t === 'add'}
            class:diff-line-del={line.t === 'del'}
            class:diff-line-ctx={line.t === 'ctx'}>
            <div class="diff-lnum">{line.n ?? ''}</div>
            <div class="diff-ltext">
              {line.t === 'add' ? '+' : line.t === 'del' ? '−' : ' '} {line.text.trim()}
            </div>
          </div>
        {/if}
      {/each}
    </div>
  {:else}
    <div class="diff-split">
      <div class="diff-split-col">
        <div class="diff-split-header">Before</div>
        {#each splitLines().lefts as line}
          <div class="diff-split-line" class:del={line.t === 'del'}>
            <div class="diff-split-num">{line.n ?? ''}</div>
            <div class="diff-split-text">{line.text.trim()}</div>
          </div>
        {/each}
      </div>
      <div class="diff-split-col">
        <div class="diff-split-header">After</div>
        {#each splitLines().rights as line}
          <div class="diff-split-line" class:add={line.t === 'add'}>
            <div class="diff-split-num">{line.n ?? ''}</div>
            <div class="diff-split-text">{line.text.trim()}</div>
          </div>
        {/each}
      </div>
    </div>
  {/if}
</div>
```

### Toast store

```ts
// src/lib/stores/toast.ts
import { writable } from 'svelte/store';

function createToast() {
  const { subscribe, set } = writable({ visible: false, message: '', color: 'var(--accent)' });
  let timer: ReturnType<typeof setTimeout>;
  return {
    subscribe,
    show(message: string, color = 'var(--accent)') {
      clearTimeout(timer);
      set({ visible: true, message, color });
      timer = setTimeout(() => set({ visible: false, message: '', color }), 2400);
    },
    hide() { clearTimeout(timer); set({ visible: false, message: '', color: 'var(--accent)' }); }
  };
}
export const toast = createToast();
```

### TypeScript types

```ts
// src/lib/types.ts
export interface User {
  id: string; email: string; name: string; initials: string; color: string;
}
export interface Document {
  id: string; title: string; content: string;
  visibility: 'public' | 'private';
  status: 'draft' | 'published' | 'locked' | 'archived';
  owner: User; draftVersion: string | null; publishedVersion: string | null;
  wordCount: number; updatedAt: string;
}
export interface Version {
  id: string; docId: string; number: number; message: string;
  author: User; status: 'published' | 'draft' | 'unpublished'; createdAt: string;
}
export interface DiffLine { t: 'add' | 'del' | 'ctx' | 'hdr'; n?: string; text: string; }
export interface VersionDiff {
  fromVersion: string; toVersion: string;
  additions: number; deletions: number; lines: DiffLine[];
}
export interface Proposal {
  id: string; docId: string; title: string; description: string; author: User;
  status: 'open' | 'merged' | 'rejected'; additions: number; deletions: number;
  diff: DiffLine[]; createdAt: string;
}
export interface Contributor {
  userId: string; user: User; openProposals: number; mergedProposals: number;
  status: 'active' | 'revoked'; addedAt: string;
}
export interface PublicArticle {
  id: string; title: string; excerpt: string; author: User;
  version: string; publishedAt: string; wordCount: number;
  tag: string; featured: boolean;
  body: Array<{ type: 'h2' | 'p'; text: string }>;
}
```

---

## 20. Web security

### XSS — Cross-Site Scripting

**What it is:** Injected malicious JavaScript runs in other users' browsers. Attack surface in Limarr: document titles, body text, proposal descriptions, contributor names, version messages, testimonial-adjacent content.

**How Svelte protects you:** `{variable}` bindings escape HTML automatically. `<script>alert(1)</script>` becomes the literal string. This is the correct pattern for all user content — use it everywhere.

**Where you can still get it wrong:** `{@html}` bypasses escaping entirely. Never use it with API content without sanitising first:

```svelte
<!-- DANGEROUS -->
{@html document.content}

<!-- SAFE — only if you genuinely need HTML rendering -->
<script>
  import DOMPurify from 'dompurify';
  const safe = DOMPurify.sanitize(document.content, {
    ALLOWED_TAGS: ['p', 'h2', 'h3', 'em', 'strong', 'blockquote', 'br'],
    ALLOWED_ATTR: [],  // no attributes — no href, no style, no class
  });
</script>
{@html safe}
```

For the article body specifically: the API returns `{ type: 'h2' | 'p', text: string }` blocks where `text` is plain text. Use `{block.text}` inside a `<h2>` or `<p>` tag — **not** `{@html}`. No sanitisation needed because you're not rendering HTML, just text nodes.

**Checklist:**
- [ ] No `{@html}` without DOMPurify immediately before it
- [ ] DOMPurify `ALLOWED_TAGS` whitelist is strict — no `script`, `iframe`, `object`, `style`, `form`
- [ ] No `innerHTML =` anywhere in custom JS

### CSRF — Cross-Site Request Forgery

**What it is:** A malicious site tricks a logged-in user's browser into making requests to Limarr on their behalf.

**Mitigations:**
- SvelteKit's `checkOrigin: true` (default) — never disable
- `SameSite=Strict` on the refresh token cookie — browser never sends it on cross-origin requests
- All mutations use form actions, not GET requests

### Authentication vulnerabilities

**Token storage:**

| Location | Safe? | Why |
|---|---|---|
| `localStorage` | ❌ | XSS readable |
| `sessionStorage` | ❌ | XSS readable |
| JS variable / Svelte store | ✅ | Gone on refresh, XSS-isolated per page load |
| httpOnly cookie | ✅ | JS cannot read it at all |

The access token lives only in `event.locals.accessToken` (server-side, per request). It is never sent to the browser. The browser only ever holds the refresh token via httpOnly cookie.

**Open redirect on login:**
```ts
const safe = redirectTo.startsWith('/') && !redirectTo.startsWith('//')
  ? redirectTo : '/app';
```
Always validate before redirecting. `/login?redirectTo=https://evil.com` must redirect to `/app`, not evil.com.

**Error messages:** failed login always returns "Invalid email or password" — never say which field was wrong.

### IDOR — Insecure Direct Object Reference

**What it is:** A user accesses resources they shouldn't by guessing IDs. The backend enforces ownership — the frontend's job is to handle the consequences gracefully:

```ts
const res = await fetch(`/api/documents/${params.docId}/contributors`, { headers });
if (res.status === 403) throw error(403, 'You do not have access to this document');
if (res.status === 404) throw error(404, 'Document not found');
```

Don't render owner-only UI (publish button, contributors tab) to contributors — check `doc.owner.id === locals.user.id` before rendering.

### Sensitive data exposure

- Public reader pages only call `/api/public/*` — never pass auth headers on public routes
- Contributor emails never appear on public-facing pages
- API error messages never rendered verbatim — they may contain internal stack traces in development

### Dependencies

```bash
npm audit           # run before every deployment
npm audit fix       # fix automatically where possible
npm outdated        # check for stale packages
```

---

## 21. HTTP security headers

Set in `hooks.server.ts` alongside the token refresh logic (see section 11 for the full combined implementation):

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: (see below)
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload (production only)
```

CSP directives:
```
default-src 'self'
script-src 'self'
style-src 'self' https://fonts.googleapis.com
font-src 'self' https://fonts.gstatic.com
img-src 'self' data:
connect-src 'self'
frame-ancestors 'none'
```

**Note:** If you get CSP violations after setup, SvelteKit inlines some hydration scripts. Use SvelteKit's built-in nonce support (`kit.csp` in `svelte.config.js`) rather than relaxing `script-src` to `unsafe-inline`.

---

## 22. Component build order

Do this in sequence — each step is independently testable before moving forward:

1. **Scaffold** — project setup, `app.css`, path aliases, `src/lib/types.ts`
2. **Root layout + Toast** — `+layout.svelte`, toast store, Toast component, security headers in `hooks.server.ts`
3. **Landing page** — fully static, no API calls; verify fonts, colours, and all sections render correctly including the social proof layout and bento grid
4. **Auth flows** — login, register, `hooks.server.ts` token refresh, logout
5. **Auth guard** — `/app/+layout.server.ts` redirect; test that protected routes work
6. **Reader feed** — `read/+page.server.ts` public API call, ArticleCard, FilterBar, WritersSidebar
7. **Reader article** — `read/[id]/+page.server.ts`, ArticleBody, full article layout
8. **App shell** — `/app/+layout.svelte` with AppHeader, AppSidebar, AppTabs (URL-driven)
9. **Editor panel** — document load, editor area, save draft form action
10. **Versions panel** — VersionTable, lazy diff fetch on row click, DiffViewer (unified + split)
11. **Proposals panel** — ProposalCard, InlineDiff toggle, merge/reject form actions with optimistic UI
12. **Contributors panel** — ContributorRow, invite form, revoke action
13. **Publish flow** — publish/unpublish version form actions
14. **Error pages** — `+error.svelte` for 403, 404, 500

---

## 23. Prototype render pattern — what to ignore in SvelteKit

`app.js` contains functions named `renderProposals()`, `renderContributors()`, `renderDiff()` and so on. They read from `state`, build HTML strings, and write to `innerHTML`. **You will never write this code in SvelteKit.**

The equivalent is:

```svelte
{#each proposals as proposal}
  <ProposalCard {proposal} onMerge={handleMerge} onReject={handleReject} />
{/each}
```

Svelte rerenders when `proposals` changes. The render functions exist in the prototype only to keep the architecture honest for migration purposes.

The `_escape()` helper also disappears — `{variable}` in Svelte escapes HTML by default. Only think about escaping when you explicitly use `{@html}` (see section 13).

The `action` object maps to: event handlers for local UI state (filter chips, diff tab toggle, inline diff expand), and form actions for all backend mutations (merge, reject, revoke, publish, save). The rule: **if it talks to the backend, it is a form action. If it is purely visual, it is `$state()`.**

---

## 24. Backend developer notes

> **This section is for the backend developer (you), not the frontend developer.**  
> These are the decisions, constraints, and implementation details on the FastAPI side that the frontend depends on. Work through every item before telling the frontend developer the API is ready to integrate against.

---

### Content format — Markdown string

Document content is stored and transmitted as a **raw Markdown string**. This is the settled decision.

```python
# Pydantic schema — content is always a plain string
class DocumentCreate(BaseModel):
    title:      str
    content:    str        # raw Markdown — no HTML, no JSON
    visibility: Literal['public', 'private'] = 'private'

class DocumentUpdate(BaseModel):
    title:      str | None = None
    content:    str | None = None  # raw Markdown
    visibility: Literal['public', 'private'] | None = None

class DocumentResponse(BaseModel):
    id:               str
    title:            str
    content:          str        # raw Markdown — frontend parses this
    visibility:       Literal['public', 'private']
    status:           Literal['draft', 'published', 'locked', 'archived']
    owner:            UserSummary
    draft_version:    str | None  # version id of current working draft
    published_version: str | None # version id currently live to readers
    word_count:       int         # store this — don't recompute on every request
    updated_at:       datetime
```

The `word_count` field is important — store it in the database and update it on every `PATCH /documents/:id`. The frontend sends it with every save, the reader feed displays it, and you do not want to recompute it across thousands of articles on every feed request.

---

### Version model — two pointers per document

A document has two version pointers at all times, stored directly on the document record:

```python
class Document(Base):
    __tablename__ = 'documents'

    id                = Column(UUID, primary_key=True, default=uuid4)
    title             = Column(String, nullable=False)
    content           = Column(Text, nullable=False)       # current working draft content
    visibility        = Column(Enum('public','private'), default='private')
    status            = Column(Enum('draft','published','locked','archived'), default='draft')
    owner_id          = Column(UUID, ForeignKey('users.id'), nullable=False)
    draft_version_id  = Column(UUID, ForeignKey('versions.id'), nullable=True)
    published_version_id = Column(UUID, ForeignKey('versions.id'), nullable=True)
    word_count        = Column(Integer, default=0)
    created_at        = Column(DateTime, default=datetime.utcnow)
    updated_at        = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
```

`draft_version_id` points to the version the owner is currently working toward. `published_version_id` points to what readers see. These move independently — publishing creates a new version, promotes it to `published_version_id`, but does not touch `content` (the working draft). A writer can keep editing after publishing without affecting what readers see.

When a proposal is accepted (`PATCH /proposals/:id/accept`), the proposal content is merged into `documents.content` (the working draft) — it does not automatically create a new version or change the published pointer. The owner must explicitly publish afterward.

---

### Diff endpoint — use Python difflib

The frontend diff viewer expects this response shape from `GET /documents/:id/versions/:a/diff/:b`:

```python
class DiffLine(BaseModel):
    t:    Literal['add', 'del', 'ctx', 'hdr']
    n:    str | None = None   # line number as string
    text: str

class VersionDiffResponse(BaseModel):
    title:      str            # e.g. "Comparing v2 → v3"
    additions:  int
    deletions:  int
    lines:      list[DiffLine]
```

Implementation using Python's `difflib`:

```python
import difflib

def compute_diff(content_a: str, content_b: str, label_a: str, label_b: str) -> VersionDiffResponse:
    lines_a = content_a.splitlines(keepends=False)
    lines_b = content_b.splitlines(keepends=False)

    matcher = difflib.SequenceMatcher(None, lines_a, lines_b)
    result:   list[DiffLine] = []
    additions = 0
    deletions = 0

    for group in matcher.get_grouped_opcodes(n=3):  # 3 lines of context
        # Insert a @@ hunk header at the start of each group
        first, last = group[0], group[-1]
        result.append(DiffLine(
            t='hdr',
            text=f'@@ -{first[1]+1} +{last[4]+1} @@'
        ))

        for tag, i1, i2, j1, j2 in group:
            if tag == 'equal':
                for line_num, line in enumerate(lines_a[i1:i2], start=i1+1):
                    result.append(DiffLine(t='ctx', n=str(line_num), text=line))
            if tag in ('replace', 'delete'):
                for line_num, line in enumerate(lines_a[i1:i2], start=i1+1):
                    result.append(DiffLine(t='del', n=str(line_num), text=line))
                    deletions += 1
            if tag in ('replace', 'insert'):
                for line_num, line in enumerate(lines_b[j1:j2], start=j1+1):
                    result.append(DiffLine(t='add', n=str(line_num), text=line))
                    additions += 1

    return VersionDiffResponse(
        title=f'Comparing {label_a} → {label_b}',
        additions=additions,
        deletions=deletions,
        lines=result,
    )
```

This is a pure function — easy to unit test. Wire it to the endpoint:

```python
@router.get('/documents/{doc_id}/versions/{vid_a}/diff/{vid_b}')
async def get_version_diff(
    doc_id: str,
    vid_a:  str,
    vid_b:  str,
    db:     AsyncSession = Depends(get_db),
    current_user: User  = Depends(get_current_user),
):
    # Authorisation: user must be owner or contributor
    await verify_document_access(doc_id, current_user.id, db)

    version_a = await get_version_or_404(vid_a, db)
    version_b = await get_version_or_404(vid_b, db)

    return compute_diff(
        version_a.content,
        version_b.content,
        f'v{version_a.number}',
        f'v{version_b.number}',
    )
```

Cache this response aggressively — a diff between two historical versions never changes. Use Redis with a long TTL (24 hours or permanent):

```python
cache_key = f'diff:{vid_a}:{vid_b}'
cached = await redis.get(cache_key)
if cached:
    return json.loads(cached)

diff = compute_diff(...)
await redis.set(cache_key, diff.json(), ex=86400)
return diff
```

---

### Public reader endpoint — Markdown stays as Markdown

The public reader endpoint `GET /public/documents/:id` returns the document with `content` still as a raw Markdown string. The frontend (SvelteKit `+page.server.ts`) converts it to sanitised HTML using `marked` + `DOMPurify` on the SvelteKit server. Do not convert Markdown to HTML in FastAPI — that is the frontend's responsibility and keeps your API format consistent.

```python
class PublicArticleResponse(BaseModel):
    id:           str
    title:        str
    content:      str        # raw Markdown — NOT HTML
    excerpt:      str        # first 200 chars of plain text, stripped of Markdown syntax
    author:       UserSummary
    version:      str        # e.g. "v3"
    published_at: datetime
    word_count:   int
    tag:          str | None
    featured:     bool       # true for the first/most recent article in the feed
```

The `excerpt` field deserves attention. The reader feed shows the first few lines of each article. Computing this on every feed request by slicing `content` is wasteful and produces ugly results (Markdown syntax visible in excerpts). Instead:

- Store a pre-computed `excerpt` on the document record, updated on every publish
- Strip Markdown syntax before storing — use `re.sub` or a Markdown parser that can output plain text
- Cap at 280 characters, ending on a word boundary

```python
import re

def extract_excerpt(markdown: str, max_length: int = 280) -> str:
    # Strip common Markdown syntax
    text = re.sub(r'#{1,6}\s', '', markdown)           # headings
    text = re.sub(r'\*\*(.+?)\*\*', r'\1', text)       # bold
    text = re.sub(r'\*(.+?)\*', r'\1', text)            # italic
    text = re.sub(r'\[(.+?)\]\(.+?\)', r'\1', text)    # links
    text = re.sub(r'`(.+?)`', r'\1', text)              # inline code
    text = re.sub(r'\n+', ' ', text).strip()            # newlines → spaces

    if len(text) <= max_length:
        return text

    # End on a word boundary
    truncated = text[:max_length]
    last_space = truncated.rfind(' ')
    return truncated[:last_space] + '…' if last_space > 0 else truncated + '…'
```

---

### Proposal merge — what "accept" actually does

When `PATCH /proposals/:id/accept` is called, the backend must:

1. Validate the caller is the document owner (not a contributor)
2. Apply the proposal's content to `documents.content` — replace the document's working draft content with the proposal's proposed content
3. Set `proposals.status = 'merged'`
4. Update `documents.updated_at`
5. **Do not** automatically create a new version or change `published_version_id` — the owner decides when to publish
6. Return the updated proposal object

The simplest merge strategy for Markdown: the proposal stores the **full proposed content** of the document, not a patch. When accepted, `documents.content = proposals.proposed_content`. This avoids the complexity of applying a line-level patch and is correct for a writing tool where proposals are typically rewrites of sections rather than surgical one-line changes.

```python
@router.patch('/proposals/{proposal_id}/accept')
async def accept_proposal(
    proposal_id:  str,
    db:           AsyncSession = Depends(get_db),
    current_user: User         = Depends(get_current_user),
):
    proposal = await get_proposal_or_404(proposal_id, db)
    document = await get_document_or_404(proposal.document_id, db)

    if document.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail='Only the document owner can accept proposals')

    if proposal.status != 'open':
        raise HTTPException(status_code=400, detail='Proposal is not open')

    # Merge: replace working draft content with the proposed content
    document.content    = proposal.proposed_content
    document.updated_at = datetime.utcnow()
    proposal.status     = 'merged'

    await db.commit()
    await db.refresh(proposal)
    return proposal
```

---

### JWT — access token payload

The access token payload should include only what the frontend needs to identify the user. Do not put sensitive data in the JWT — it is base64 encoded, not encrypted, and can be decoded by anyone who holds it:

```python
def create_access_token(user: User) -> str:
    payload = {
        'sub':   str(user.id),
        'email': user.email,
        'name':  user.name,
        'exp':   datetime.utcnow() + timedelta(minutes=15),
        'iat':   datetime.utcnow(),
        'type':  'access',
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm='HS256')
```

The frontend `hooks.server.ts` reads the decoded user from the refresh response and puts it in `event.locals.user`. The shape must match what the frontend expects:

```python
class UserSummary(BaseModel):
    id:       str
    email:    str
    name:     str
    # initials and color are computed by the frontend from name — do not store them
```

Avatar initials and colour are computed client-side from the user's name — do not store these in the database or the token. The frontend derives initials from the first letter of each word in `name` and assigns a colour from a fixed palette based on a hash of the user ID.

---

### Redis usage — what goes in Redis

| Key pattern | Value | TTL | Purpose |
|---|---|---|---|
| `refresh:{user_id}:{token_id}` | `"valid"` | 30 days | Refresh token validity check |
| `blacklist:{jti}` | `"1"` | 15 min | Access token blacklist after logout |
| `diff:{vid_a}:{vid_b}` | JSON string | 24 hours | Cached version diffs |
| `ratelimit:{ip}:{endpoint}` | request count | 1 min | Rate limiting (see below) |

On logout: add the access token's `jti` (JWT ID — include this in every token) to the blacklist with a TTL matching the access token expiry. Delete the refresh token from Redis. The next request with that access token will be rejected even before it expires.

---

### Rate limiting — protect these endpoints specifically

Some endpoints are more sensitive than others. At minimum, rate-limit these before going to production:

| Endpoint | Limit | Why |
|---|---|---|
| `POST /auth/login` | 5 requests / min / IP | Brute force protection |
| `POST /auth/register` | 3 requests / min / IP | Spam account creation |
| `POST /auth/forgot-password` | 3 requests / min / IP | Email flooding |
| `POST /documents/:id/contributors` | 10 / min / user | Invite spam |
| `GET /public/documents` | 60 / min / IP | Feed scraping |

Use `slowapi` (a FastAPI-compatible wrapper around `limits`):

```bash
pip install slowapi
```

```python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@router.post('/auth/login')
@limiter.limit('5/minute')
async def login(request: Request, ...):
    ...
```

---

### CORS — lock it down before production

During development you may have CORS wide open. Before any public deployment, restrict it:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        'http://localhost:5173',        # SvelteKit dev server
        'https://limarr.com',      # production domain
    ],
    allow_credentials=True,            # required for cookies
    allow_methods=['GET', 'POST', 'PATCH', 'DELETE'],
    allow_headers=['Content-Type', 'Authorization'],
)
```

`allow_origins=['*']` with `allow_credentials=True` is rejected by browsers and will break authentication entirely. Always list explicit origins.

---

### Soft delete — what it means in practice

Documents are never hard-deleted from the database. When `DELETE /documents/:id` is called:

- Set `documents.deleted_at = datetime.utcnow()` and `documents.status = 'archived'`
- Exclude `deleted_at IS NOT NULL` documents from all list endpoints
- Keep a `GET /documents/deleted` endpoint so owners can recover them
- After 30 days with `deleted_at` set, a background task can hard-delete if needed

Cascade behaviour on delete:
- Proposals on a deleted document: keep them, exclude from active lists
- Published versions: keep them (they may have readers), mark as `unpublished` automatically
- Contributors: keep the relationship records for audit purposes

---

### Comments table — new in v3.0

This is the schema and endpoint set added for the comment threads feature described in Section 12. It is the only v3.0 frontend feature with real backend work attached — everything else (dark mode, focus mode, reading enhancements, the testimonial/features redesign) is presentational only and needs nothing from you.

**Table:**

```sql
CREATE TABLE comments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    proposal_id     UUID NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
    author_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text            TEXT NOT NULL CHECK (length(text) > 0 AND length(text) <= 2000),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved        BOOLEAN NOT NULL DEFAULT FALSE,
    resolved_at     TIMESTAMPTZ,
    resolved_by     UUID REFERENCES users(id) ON DELETE SET NULL,
    inline          BOOLEAN NOT NULL DEFAULT FALSE,
    line_number     INTEGER,
    parent_id       UUID REFERENCES comments(id) ON DELETE CASCADE,

    CONSTRAINT line_number_required_if_inline
        CHECK (inline = FALSE OR line_number IS NOT NULL)
);

CREATE INDEX idx_comments_proposal_id ON comments(proposal_id);
CREATE INDEX idx_comments_created_at ON comments(created_at);
CREATE INDEX idx_comments_resolved   ON comments(proposal_id, resolved) WHERE resolved = FALSE;
```

Note the `ON DELETE CASCADE` on `proposal_id` — comments cannot outlive their proposal. This is correct: a comment thread only makes sense in the context of the proposal it discusses, unlike contributors or versions which have independent value once a document is deleted.

`inline` and `line_number` exist in the schema now but the prototype's UI does not yet render inline-anchored comments — every comment in the current frontend is a general discussion comment (`inline: false`). Build the database column and the validation constraint now so you don't need a migration later, but you don't need to build the line-anchoring UI logic until the frontend actually asks for it. Same applies to `parent_id` — nested replies are schema-ready but not yet rendered.

**Pydantic models:**

```python
class CommentCreate(BaseModel):
    text:         str = Field(..., min_length=1, max_length=2000)
    inline:       bool = False
    line_number:  int | None = None
    parent_id:    str | None = None

    @field_validator('line_number')
    @classmethod
    def line_number_required_if_inline(cls, v, info):
        if info.data.get('inline') and v is None:
            raise ValueError('line_number is required when inline is true')
        return v

class CommentUpdate(BaseModel):
    text:      str | None = Field(None, min_length=1, max_length=2000)
    resolved:  bool | None = None

class CommentResponse(BaseModel):
    id:               str
    proposal_id:      str
    author_id:        str
    author_name:      str
    author_initials:  str
    author_color:     str
    text:             str
    created_at:       datetime
    updated_at:       datetime
    resolved:         bool
    resolved_at:      datetime | None
    resolved_by:      str | None
    inline:           bool
    line_number:      int | None
    parent_id:        str | None
    # age is NOT computed server-side — see note below
```

**Do not store or compute `age` ("3h ago") server-side as a persisted string.** Return `created_at` as a proper ISO 8601 timestamp and let the frontend compute the relative string client-side. A pre-computed "3h ago" string goes stale the moment a few hours pass and the response is cached anywhere — `created_at` never goes stale because it's an absolute timestamp. This mirrors the same reasoning already applied to `word_count` elsewhere in this document, but runs the opposite direction: word count is expensive to compute and rarely changes, so you cache it; relative time is cheap to compute and changes constantly, so you don't.

**Endpoints:**

```python
@router.get('/proposals/{proposal_id}/comments')
async def list_comments(
    proposal_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await verify_proposal_access(proposal_id, current_user.id, db)
    comments = await get_comments_for_proposal(proposal_id, db)
    resolved_count = sum(1 for c in comments if c.resolved)
    return {
        'comments': comments,
        'total': len(comments),
        'resolved_count': resolved_count,
    }


@router.post('/proposals/{proposal_id}/comments', status_code=201)
async def create_comment(
    proposal_id: str,
    body: CommentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await verify_proposal_access(proposal_id, current_user.id, db)

    if body.parent_id:
        parent = await get_comment_or_404(body.parent_id, db)
        if parent.proposal_id != proposal_id:
            raise HTTPException(400, 'parent_id must reference a comment on the same proposal')

    comment = Comment(
        proposal_id=proposal_id,
        author_id=current_user.id,
        text=body.text,
        inline=body.inline,
        line_number=body.line_number,
        parent_id=body.parent_id,
    )
    db.add(comment)
    await db.commit()
    await db.refresh(comment)
    return comment


@router.patch('/proposals/{proposal_id}/comments/{comment_id}')
async def update_comment(
    proposal_id: str,
    comment_id: str,
    body: CommentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    comment = await get_comment_or_404(comment_id, db)
    proposal = await get_proposal_or_404(proposal_id, db)
    document = await get_document_or_404(proposal.document_id, db)

    if body.text is not None:
        if comment.author_id != current_user.id:
            raise HTTPException(403, 'Only the comment author can edit its text')
        comment.text = body.text
        comment.updated_at = datetime.utcnow()

    if body.resolved is not None:
        if document.owner_id != current_user.id:
            raise HTTPException(403, 'Only the document owner can resolve comments')
        comment.resolved = body.resolved
        if body.resolved:
            comment.resolved_at = datetime.utcnow()
            comment.resolved_by = current_user.id
        else:
            comment.resolved_at = None
            comment.resolved_by = None

    await db.commit()
    await db.refresh(comment)
    return comment


@router.delete('/proposals/{proposal_id}/comments/{comment_id}', status_code=204)
async def delete_comment(
    proposal_id: str,
    comment_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    comment = await get_comment_or_404(comment_id, db)
    proposal = await get_proposal_or_404(proposal_id, db)
    document = await get_document_or_404(proposal.document_id, db)

    if comment.author_id != current_user.id and document.owner_id != current_user.id:
        raise HTTPException(403, 'Only the comment author or document owner can delete this comment')

    await db.delete(comment)  # cascades if it has replies, per the FK constraint
    await db.commit()
```

**Authorisation matrix** — implement these checks exactly, they match what the frontend Section 12 documents and assumes:

| Action | Comment author | Document owner | Other contributor | Reader |
|---|---|---|---|---|
| View comments | ✓ | ✓ | ✓ | ✗ |
| Create comment | ✓ | ✓ | ✓ | ✗ |
| Edit own comment text | ✓ | ✗ | ✗ | ✗ |
| Delete own comment | ✓ | ✓ | ✗ | ✗ |
| Mark resolved/unresolved | ✗ | ✓ | ✗ | ✗ |
| Delete any comment | ✗ | ✓ | ✗ | ✗ |

**N+1 warning on the proposals list endpoint:** `GET /documents/:id/proposals` must NOT eagerly load every comment for every proposal — return `comment_count` and `resolved_count` as aggregates instead, with an empty `comments` array. Use a subquery or a `GROUP BY` count rather than loading full comment rows:

```python
from sqlalchemy import func, select

count_subquery = (
    select(
        Comment.proposal_id,
        func.count(Comment.id).label('comment_count'),
        func.count(Comment.id).filter(Comment.resolved == True).label('resolved_count'),
    )
    .group_by(Comment.proposal_id)
    .subquery()
)
```

**Auto-resolve on merge:** when `PATCH /proposals/:id/accept` is called, accept an optional `resolve_comments` flag (default `true`) that marks every open comment on that proposal as resolved, attributing the resolution to the document owner who performed the merge:

```python
@router.patch('/proposals/{proposal_id}/accept')
async def accept_proposal(
    proposal_id: str,
    resolve_comments: bool = True,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # ...existing merge logic from Section "Proposal merge"...

    if resolve_comments:
        await db.execute(
            update(Comment)
            .where(Comment.proposal_id == proposal_id, Comment.resolved == False)
            .values(resolved=True, resolved_at=datetime.utcnow(), resolved_by=current_user.id)
        )

    await db.commit()
    return proposal
```

---

### Alembic migrations — ordering reminder

You hit this during PresTrack development. The same issues apply here:

- Foreign keys must be created after the tables they reference — check the order in every migration
- `draft_version_id` and `published_version_id` on `documents` both reference `versions` — `versions` table must exist before these columns are added
- The new `comments` table references both `proposals` and `users`, and self-references via `parent_id` — `proposals` and `users` must exist first, and the self-referencing FK needs `parent_id` to be nullable from the start since the first comment in any thread has no parent
- Use `nullable=True` initially when adding FK columns to existing tables, then backfill, then add `NOT NULL` constraint in a separate migration if needed
- Always run `alembic upgrade head` in a clean environment before committing a migration

---

### Things to implement before the frontend integrates

Work through this list in order. The frontend cannot integrate until items 1–6 are done. Items 7–8 are new in v3.0 and block the comment thread feature specifically, but not the rest of the app:

1. **Auth endpoints** — register, login, refresh, logout, Google OAuth callback
2. **Document CRUD** — create, read, update, soft delete, list
3. **Version endpoints** — create snapshot, list, publish, unpublish
4. **Diff endpoint** — `GET /documents/:id/versions/:a/diff/:b` returning `DiffLine[]`
5. **Public reader endpoints** — `GET /public/documents` and `GET /public/documents/:id` with pre-computed excerpts
6. **Proposal endpoints** — create, list, accept, reject
7. **Comments table and endpoints** — create the table, implement CRUD, wire authorisation matrix, add `comment_count`/`resolved_count` aggregates to the proposals list endpoint
8. **Comment auto-resolve on merge** — the `resolve_comments` flag on `PATCH /proposals/:id/accept`
9. **Contributor endpoints** — add, list, revoke
10. **Word count** — stored on document, updated on every PATCH
11. **Rate limiting** on auth endpoints — and now also on comment creation, see below
12. **CORS** locked to explicit origins
13. **Redis** — refresh token storage, access token blacklisting, diff caching
14. **Alembic migrations** — verified in a clean environment, including the new `comments` table

Items 10–14 can be done in parallel with the frontend build but must be complete before any production deployment.

**One addition to the rate limiting table from earlier in this document:** add `POST /proposals/:id/comments` at a sensible limit (e.g. `20/minute/user`) — comment creation is a lighter-weight write than document mutations but still worth protecting against spam or runaway client bugs that retry on failure.
