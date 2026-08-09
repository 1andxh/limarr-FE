# Limarr — frontend

A collaborative, version-controlled writing platform: draft in a real editor, save named versions, publish clean copies for readers, and review contributor proposals line-by-line before they land in your draft.

Built with SvelteKit 2 (Svelte 5 runes) + TypeScript, talking to a separate FastAPI + PostgreSQL backend ([`writewinged`](https://github.com/1andxh) — not in this repo).

## Getting started

```bash
npm install
npm run dev
```

By default the app runs entirely on **mock data** — no backend required. This is the fastest way to look at or work on the UI.

### Running against the real backend

Copy `.env.example` to `.env` and fill in:

```
API_BASE=http://localhost:8000   # or wherever the FastAPI backend is running
USE_MOCKS=false
PUBLIC_GOOGLE_CLIENT_ID=         # optional, only needed for Google OAuth
```

Every module under `src/lib/api/` branches on `USE_MOCKS`: with mocks off, calls go through `src/lib/api/client.ts` (a small fetch wrapper handling Bearer auth, JSON, and 204 responses) to the real API instead of the in-memory mock data in `src/lib/api/mock.ts`.

## Scripts

| Command                             | Does                                  |
| ----------------------------------- | ------------------------------------- |
| `npm run dev`                       | Start the dev server                  |
| `npm run check`                     | Type-check (`svelte-check`)           |
| `npm run lint` / `npm run format`   | Prettier + ESLint check / autofix     |
| `npm run build` / `npm run preview` | Production build / preview it locally |
| `npm run test:unit`                 | Vitest unit tests                     |
| `npm run test:e2e`                  | Playwright end-to-end tests           |

## Project structure

```
src/
├── lib/
│   ├── api/          # One module per domain (documents, versions, proposals,
│   │                 # contributors, reader, auth) — each mock-backed by default,
│   │                 # real-backed when USE_MOCKS=false
│   ├── components/    # landing/, reader/, editor/, proposals/, versions/,
│   │                 # contributors/, layout/, ui/
│   └── stores/        # theme, toast
└── routes/
    ├── read/[id]      # Public reader — no auth
    ├── login, register
    └── app/[docId]/   # Editor, versions, proposals, contributors — auth required
        ├── versions/[versionId]/diff/+server.ts     # per-version diff proxy
        └── proposals/[proposalId]/comments/+server.ts  # comment thread proxy
```

`SVELTEKIT_HANDOFF.md` has the full design system (colour tokens, typography, component-by-component spec) this was originally built from.

## Backend integration status

The API layer is wired against the real backend across all six domains (auth, documents, versions, proposals, contributors, reader) — see the commit history for the specifics of what each domain needed on both sides. A few things worth knowing if you're picking this up:

- **Mocks remain the default** (`USE_MOCKS=true`) — real-backend mode needs the FastAPI service and a Postgres database running.
- Live end-to-end testing against a real backend surfaced a backend-side bug where a freshly signed-up user can't immediately log in — tracked separately, not a frontend issue.
- A handful of gaps found during wiring (document creation, proposal creation, category tagging) had no UI at all before this pass and were added as minimal flows rather than left mocked-only.
