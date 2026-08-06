<script lang="ts">
  import { browser } from '$app/environment';
  import { onDestroy, onMount, untrack } from 'svelte';
  import { Editor } from '@tiptap/core';
  import CharacterCount from '@tiptap/extension-character-count';
  import StarterKit from '@tiptap/starter-kit';
  import Underline from '@tiptap/extension-underline';
  import { Markdown } from 'tiptap-markdown';
  import Icon from '$components/ui/Icon.svelte';
  import { relativeTime } from '$lib/utils/time';
  import type { Document } from '$lib/types';

  let { document: doc, saved = false } = $props<{ document: Document; saved?: boolean }>();

  function visibilityPill(visibility: Document['visibility']): string {
    if (visibility === 'public') return 'pill-published';
    if (visibility === 'shared') return 'pill-draft';
    return 'pill-private';
  }

  let element: HTMLDivElement;
  let editor: Editor | null = null;
  let markdown = $state('');
  let title = $state(untrack(() => doc.title));
  let focusMode = $state(false);
  let wordCount = $state(0);
  let activeMarks = $state<Record<string, boolean>>({});

  function toggleFocus() {
    focusMode = !focusMode;
    setTimeout(() => editor?.commands.focus(), 0);
  }

  function syncEditorState() {
    if (!editor) return;
    const storage = editor.storage as { markdown?: { getMarkdown?: () => string } };
    markdown = storage.markdown?.getMarkdown?.() ?? editor.getText();
    wordCount = editor.storage.characterCount.words();
    activeMarks = {
      bold: editor.isActive('bold'),
      italic: editor.isActive('italic'),
      underline: editor.isActive('underline'),
      h1: editor.isActive('heading', { level: 1 }),
      h2: editor.isActive('heading', { level: 2 }),
      paragraph: editor.isActive('paragraph'),
      blockquote: editor.isActive('blockquote')
    };
  }

  onMount(() => {
    if (!browser) return;
    markdown = doc.content;
    editor = new Editor({
      element,
      extensions: [StarterKit, Underline, Markdown, CharacterCount],
      content: doc.content,
      onUpdate: syncEditorState,
      onSelectionUpdate: syncEditorState
    });
    syncEditorState();

    const onKeydown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'f') {
        event.preventDefault();
        toggleFocus();
      }
      if (event.key === 'Escape' && focusMode) focusMode = false;
    };
    window.addEventListener('keydown', onKeydown);
    return () => window.removeEventListener('keydown', onKeydown);
  });

  onDestroy(() => editor?.destroy());
</script>

<div class:active={focusMode} class="focus-mode-overlay"></div>
<div class:active={focusMode} class="focus-mode-toolbar">
  <span class="focus-mode-hint">Focus Mode</span>
  <div class="toolbar-sep"></div>
  <button class="btn-sm btn-sm-ghost" type="button" onclick={toggleFocus}>Exit Focus</button>
</div>

<form class:focus-mode={focusMode} class="editor-form editor-wrap" method="POST" action="?/save">
  <h1 class="sr-only">Editing: {title || 'Untitled document'}</h1>
  <div class="doc-header">
    <div class="doc-header-row">
      <input class="doc-title" name="title" bind:value={title} aria-label="Document title" />
      <div class="doc-header-actions">
        {#if saved}<span class="pill pill-published">Saved</span>{/if}
        <button class="btn secondary btn-quiet" type="submit">Save draft</button>
      </div>
    </div>
    <div class="doc-meta-row">
      <span class={`pill ${visibilityPill(doc.visibility)}`}>{doc.visibility}</span>
      {#if doc.locked}<span class="pill pill-locked">Locked</span>{/if}
      <div class="doc-stats">
        <span>{wordCount.toLocaleString()} words</span>
        <span>Updated {relativeTime(doc.updatedAt)}</span>
      </div>
    </div>
  </div>

  <input type="hidden" name="content" value={markdown} />
  <div class="editor-area">
    <div class="editor-toolbar">
      <button
        class="toolbar-btn"
        class:active={activeMarks.bold}
        type="button"
        aria-label="Bold"
        onclick={() => editor?.chain().focus().toggleBold().run()}><strong>B</strong></button
      >
      <button
        class="toolbar-btn"
        class:active={activeMarks.italic}
        type="button"
        aria-label="Italic"
        onclick={() => editor?.chain().focus().toggleItalic().run()}><em>I</em></button
      >
      <button
        class="toolbar-btn"
        class:active={activeMarks.underline}
        type="button"
        aria-label="Underline"
        style="text-decoration: underline"
        onclick={() => editor?.chain().focus().toggleUnderline().run()}>U</button
      >
      <div class="toolbar-sep"></div>
      <button
        class="toolbar-btn"
        class:active={activeMarks.h1}
        type="button"
        aria-label="Heading 1"
        onclick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}>H1</button
      >
      <button
        class="toolbar-btn"
        class:active={activeMarks.h2}
        type="button"
        aria-label="Heading 2"
        onclick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button
      >
      <button
        class="toolbar-btn"
        class:active={activeMarks.paragraph}
        type="button"
        aria-label="Paragraph"
        onclick={() => editor?.chain().focus().setParagraph().run()}>¶</button
      >
      <div class="toolbar-sep"></div>
      <button
        class="toolbar-btn"
        class:active={activeMarks.blockquote}
        type="button"
        aria-label="Quote"
        onclick={() => editor?.chain().focus().toggleBlockquote().run()}>" "</button
      >
      <button
        class="toolbar-btn"
        type="button"
        aria-label="Insert em dash"
        onclick={() => editor?.chain().focus().insertContent('—').run()}>—</button
      >
      <div style="flex: 1"></div>
      <button
        class="icon-btn icon-btn-quiet"
        type="button"
        aria-label="Focus mode"
        title="Focus mode (Ctrl+Shift+F)"
        onclick={toggleFocus}
      >
        <Icon name="maximize" size={14} />
      </button>
      <span class="editor-toolbar-wordcount">{wordCount.toLocaleString()} words</span>
    </div>
    <div bind:this={element} class="editor-body tiptap-host"></div>
  </div>
</form>
