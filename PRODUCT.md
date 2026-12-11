# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Writers who revise carefully and want other people's help without losing control of their text: essayists, researchers and writers working on longer pieces, plus the trusted contributors they invite. Readers of published pieces need no account.

## Product Purpose

Limarr brings pull requests to prose. A writer drafts in an editor, saves named versions, publishes a clean copy for readers, and invites contributors who propose changes that the owner reviews line by line before they are merged into the draft. Success is a writer accepting outside edits without fearing for their draft.

## Positioning

Version control and review for writing: every change is a visible, reversible proposal, and nothing reaches the draft or the published page without the owner's sign-off.

## Operating Context

- Workspace (`/app`): a documents sidebar, and per document the Editor, Proposals, Versions and Contributors tabs, with a draft-state panel for saving and publishing.
- Reader (`/read`, `/read/[id]`): published pieces at clean public URLs. Its current look is kept as it is.
- Homepage (`/`), plus sign-in, register, reset password, verify and invite pages.
- Light and dark themes, switched by a toggle.

## Capabilities and Constraints

- Named version snapshots; the working draft and the published version are kept separate.
- Contributors are invited by email, can read and propose changes, and cannot publish.
- Proposals show a line-by-line diff with comment threads; the owner accepts or rejects.
- Documents can be published, locked or archived, and are public or private per document.
- Stack: SvelteKit 2 (Svelte 5), TypeScript, Tiptap editor; FastAPI backend. Runs on built-in mock data when `USE_MOCKS` is on.

## Brand Commitments

- Name: Limarr. Domain: limarr.com.

## Evidence on Hand

- The product itself and its mock data.
- No real testimonials, customers or usage numbers. Earlier homepage quotes were placeholders and are removed; none may be invented, and sample content must read as sample content.

## Product Principles

- The writer stays in control: nothing changes without their say.
- Show changes plainly: what was removed, what was added, by whom, and when.
- The workspace is a quiet tool; the writing is the loudest thing on the screen.

## Accessibility & Inclusion

- WCAG AA in both themes: 4.5:1 text contrast, visible focus, full keyboard use, reduced motion honoured.
- Additions and deletions are never shown by colour alone.
