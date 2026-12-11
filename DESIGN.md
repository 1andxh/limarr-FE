---
name: Limarr
description: Writing you share for edits and approve line by line. Cream paper, a dark band with a pink rule, quiet type.
colors:
  bg: '#f5f2ea'
  bg-elevated: '#ede8dc'
  surface: '#fffdf8'
  ink: '#141414'
  ink-muted: '#4a453c'
  ink-faint: '#7d7566'
  border: '#ddd6c5'
  border-subtle: '#ebe6d8'
  accent: '#e0245e'
  accent-dark: '#ad1c49'
  accent-light: '#fbdce6'
  band: '#151515'
  band-ink: '#f5f2ea'
  band-muted: '#a9a294'
  bg-dark: '#141414'
  surface-dark: '#1a1a1a'
  ink-dark: '#f5f2ea'
  ink-muted-dark: '#a8a196'
  border-dark: '#2c2c2c'
  accent-on-dark: '#ff4778'
  band-dark: '#1d1d1d'
typography:
  display:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: 'clamp(44px, 7vw, 84px)'
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: '-0.045em'
  heading:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: 'clamp(28px, 3.4vw, 40px)'
    fontWeight: 600
    letterSpacing: '-0.035em'
  ui:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '14px-16px'
    fontWeight: 500
  prose:
    fontFamily: "'Source Serif 4', Georgia, serif"
    fontSize: '17px'
    lineHeight: 1.7
radius:
  control: '8px-10px'
  card: '12px-16px'
  pill: '999px'
---

# Limarr design system

The look is the reader's, refined: cream paper, the dark band with a pink
rule, and the writing in a serif. Shadcn and Cloudflare were inspiration
for restraint and finish (soft borders, one gentle shadow, precise type),
not layouts to copy. Pages carry very little: one idea, one real piece of
the product.

## Where it lives

| File                                       | What it holds                                                                                                                                           |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/styles/paper.css`                 | The `.pp` scope: font faces, band colours, shadow, buttons (`.pp-btn`, `is-dark`, `is-accent`, `is-small`), nav, footer, the load entrance (`.pp-rise`) |
| `src/lib/components/home/PaperNav.svelte`  | The shared nav (homepage, sign-in pages, reader)                                                                                                        |
| `src/lib/components/home/AuthShell.svelte` | The sign-in card and its form styles (`.pp-form`, `.pp-field`, `.pp-error`, `.pp-or`, `.pp-alt`)                                                        |
| `src/lib/styles/workspace.css`             | The workspace, scoped `.pp.app-layout`                                                                                                                  |
| `src/lib/styles/reader.css`                | The reader, scoped `.pp.reader`                                                                                                                         |
| `src/app.css`                              | The base tokens (`:root`, `html.dark`) and the older rules the two scoped files override                                                                |

`workspace.css` and `reader.css` work by redeclaring the shared tokens
(`--bg`, `--ink`, `--border`, `--accent`, the fonts) one class more
specifically than `app.css`, then rebuilding the pieces whose shape changed.
New workspace or reader rules belong in those files, not in `app.css`.

## Colour

- **Paper** `--bg` is the page; **surface** is cards, fields and panels.
- **Ink** is text and the dark button; **ink-muted** is secondary text.
  `ink-faint` is for numbers and dividers only, not sentences.
- **The band** (`--pp-band`) is the reader's dark strip with a 2px pink
  bottom rule: the reader's hero, the homepage close and footer, the
  reader's call-to-action box. It stays dark in both themes.
- **Pink** is rare: the main action in a dark band, Publish, the published
  version tag, counts, and changes. A change is never shown by colour
  alone: deletions are struck, additions are underlined, with a − or +
  sign where there is room.
- Dark mode is selected by `html.dark` and every surface follows it,
  including the workspace.

## Type

- Schibsted Grotesk for the interface, headings and buttons, in sentence
  case. No uppercase labels, no letter-spaced kickers.
- Source Serif 4 for the writing: the editor, article bodies, card titles
  and excerpts in the reader.
- Headlines are tight (`-0.035em` to `-0.045em`) and balanced
  (`text-wrap: balance`).

## Shape and depth

- 1px borders in `--border`; inner dividers in `--border-subtle`.
- Radii: 8-10px controls, 12-16px cards and panels, pills for chips and
  status.
- One shadow (`--pp-shadow` / `--shadow-md`), soft and low; no glows.

## Motion

- Content rises into place once on load (`.pp-rise`, 600ms, staggered
  70ms).
- The homepage headline keeps cycling through four lines (blur and fade,
  3.2s each). It holds while the pointer is over it or the tab is hidden,
  and a quiet Pause headline button stops it. The lines share one grid
  cell so nothing below moves.
- Buttons press to `scale(0.97)`; reader cards lift 2px on hover; the
  workspace tab underline grows in. Hover effects sit behind
  `(hover: hover) and (pointer: fine)`.
- `prefers-reduced-motion` removes movement: no entrance, no headline
  cycle.

## Copy

Plain words for writers, not developers ("Invite edits. Approve every
one.", not "pull requests"). No testimonials, customers or numbers that
are not real; sample content is clearly a sample.
