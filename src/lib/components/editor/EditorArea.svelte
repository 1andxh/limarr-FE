<script lang="ts">
  import { browser } from '$app/environment';
  import { onDestroy, onMount, untrack } from 'svelte';
  import { Editor } from '@tiptap/core';
  import CharacterCount from '@tiptap/extension-character-count';
  import StarterKit from '@tiptap/starter-kit';
  import Underline from '@tiptap/extension-underline';
  import { Markdown } from 'tiptap-markdown';
  import Icon from '$components/ui/Icon.svelte';
  import ConfirmDialog from '$components/ui/ConfirmDialog.svelte';
  import DocumentActionsMenu from '$components/editor/DocumentActionsMenu.svelte';
  import { relativeTime } from '$lib/utils/time';
  import type { Document } from '$lib/types';

  let { document: doc } = $props<{ document: Document }>();

  let element: HTMLDivElement;
  let editor: Editor | null = null;
  let markdown = $state('');
  let title = $state(untrack(() => doc.title));
  let focusMode = $state(false);
  let wordCount = $state(0);
  let activeMarks = $state<Record<string, boolean>>({});
  let tipsOpen = $state(false);
  let saveModalOpen = $state(false);
  let addingMessage = $state(false);
  let saveMessage = $state('');
  let formEl: HTMLFormElement;
  let saveMessageInputEl = $state<HTMLInputElement | null>(null);

  $effect(() => {
    if (addingMessage) saveMessageInputEl?.focus();
  });

  const isDirty = $derived(title !== doc.title || markdown !== doc.content);
  const isEditable = $derived(!doc.locked && !doc.archived);
  const readOnlyReason = $derived(
    doc.archived ? 'Archived — unarchive to edit.' : doc.locked ? 'Locked — unlock to edit.' : ''
  );
  const blockTypeLabel = $derived(
    activeMarks.h1
      ? 'Heading 1'
      : activeMarks.h2
        ? 'Heading 2'
        : activeMarks.blockquote
          ? 'Quote'
          : 'Paragraph'
  );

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
      extensions: [
        StarterKit.configure({ code: false, codeBlock: false }),
        Underline,
        Markdown,
        CharacterCount
      ],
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

<form
  bind:this={formEl}
  class:focus-mode={focusMode}
  class="editor-form editor-wrap"
  method="POST"
  action="?/save"
>
  <h1 class="sr-only">Editing: {title || 'Untitled document'}</h1>
  <div class="doc-header">
    <div class="doc-header-row">
      <input class="doc-title" name="title" bind:value={title} aria-label="Document title" />
      <div class="doc-header-actions">
        <button
          class="btn secondary btn-quiet"
          type="button"
          disabled={!isDirty || !isEditable}
          onclick={() => (saveModalOpen = true)}
        >
          Save draft
        </button>
        <DocumentActionsMenu document={doc} />
      </div>
    </div>
    <div class="doc-meta-row">
      {#if doc.locked}<span class="pill pill-locked">Locked</span>{/if}
      {#if doc.archived}<span class="pill pill-archived">Archived</span>{/if}
      <div class="doc-stats">
        <span>Updated {relativeTime(doc.updatedAt)}</span>
      </div>
    </div>
    {#if readOnlyReason}<p class="doc-readonly-note">{readOnlyReason}</p>{/if}
  </div>

  <input type="hidden" name="content" value={markdown} />
  <input type="hidden" name="message" value={saveMessage} />
  <div class="editor-area">
    <div class="editor-toolbar">
      <button
        class="toolbar-btn"
        class:active={activeMarks.bold}
        type="button"
        aria-label="Bold"
        onclick={() => editor?.chain().focus().toggleBold().run()}
      >
        <Icon name="bold" size={14} />
      </button>
      <button
        class="toolbar-btn"
        class:active={activeMarks.italic}
        type="button"
        aria-label="Italic"
        onclick={() => editor?.chain().focus().toggleItalic().run()}
      >
        <Icon name="italic" size={14} />
      </button>
      <button
        class="toolbar-btn"
        class:active={activeMarks.underline}
        type="button"
        aria-label="Underline"
        onclick={() => editor?.chain().focus().toggleUnderline().run()}
      >
        <Icon name="underline" size={14} />
      </button>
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
        type="button"
        aria-label="Paragraph"
        disabled={activeMarks.paragraph}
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
      <div class="toolbar-sep"></div>
      <button
        class="toolbar-btn"
        type="button"
        aria-label="Editor tips"
        onclick={() => (tipsOpen = true)}>Tips</button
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
    </div>
    <div bind:this={element} class="editor-body tiptap-host"></div>
    <div class="editor-status-bar">
      <span class="editor-status-save" class:dirty={isDirty}
        >{isDirty ? 'Unsaved changes' : 'Saved'}</span
      >
      <span class="editor-status-block">{blockTypeLabel}</span>
      <span class="editor-status-words">{wordCount.toLocaleString()} words</span>
    </div>
  </div>
</form>

<ConfirmDialog bind:open={tipsOpen} title="Editor tips" hideCancel>
  {#snippet body()}
    <ul class="editor-tips-list">
      <li><strong>Enter</strong> starts a new paragraph.</li>
      <li><strong>Shift+Enter</strong> adds a line break within the same paragraph.</li>
      <li>
        Formatting like headings applies to the whole paragraph you're in, not just your selection.
      </li>
      <li><strong>Ctrl/Cmd+Shift+F</strong> toggles focus mode.</li>
    </ul>
  {/snippet}
  <button type="button" class="btn primary" onclick={() => (tipsOpen = false)}>Got it</button>
</ConfirmDialog>

<ConfirmDialog bind:open={saveModalOpen} title="Save this draft?">
  {#snippet body()}
    {#if addingMessage}
      <label class="save-message-label" for="save-message-input">Message (optional)</label>
      <input
        id="save-message-input"
        class="save-message-input"
        bind:this={saveMessageInputEl}
        bind:value={saveMessage}
      />
    {/if}
  {/snippet}
  {#if !addingMessage}
    <button type="button" class="btn secondary" onclick={() => (addingMessage = true)}
      >Add message</button
    >
  {/if}
  <button
    type="button"
    class="btn primary"
    onclick={() => {
      saveModalOpen = false;
      formEl.requestSubmit();
    }}
  >
    {addingMessage ? 'Save with message' : 'Just save'}
  </button>
</ConfirmDialog>
