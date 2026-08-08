<script lang="ts">
  import { onMount } from 'svelte';
  import { enhance } from '$app/forms';
  import Icon from '$components/ui/Icon.svelte';
  import ConfirmDialog from '$components/ui/ConfirmDialog.svelte';
  import { toasts } from '$stores/toast';
  import type { Document } from '$lib/types';

  let { document: doc } = $props<{ document: Document }>();

  let menuOpen = $state(false);
  let menuEl: HTMLDivElement;
  let deleteModalOpen = $state(false);
  let deleting = $state(false);

  function closeMenu() {
    menuOpen = false;
  }

  onMount(() => {
    const onClick = (event: MouseEvent) => {
      if (menuOpen && menuEl && !menuEl.contains(event.target as Node)) closeMenu();
    };
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu();
    };
    window.addEventListener('click', onClick);
    window.addEventListener('keydown', onKeydown);
    return () => {
      window.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeydown);
    };
  });

  function submitAction(successMessage: string) {
    return () => {
      return async ({
        result,
        update
      }: {
        result: { type: string; data?: { error?: string } };
        update: () => Promise<void>;
      }) => {
        if (result.type === 'success') {
          toasts.push(successMessage, 'success');
        } else if (result.type === 'failure') {
          toasts.push(result.data?.error ?? 'That action could not be completed.', 'danger');
        }
        closeMenu();
        await update();
      };
    };
  }
</script>

<div class="doc-actions-menu" bind:this={menuEl}>
  <button
    class="icon-btn icon-btn-quiet"
    type="button"
    aria-label="Document actions"
    aria-haspopup="true"
    aria-expanded={menuOpen}
    onclick={() => (menuOpen = !menuOpen)}
  >
    <Icon name="more" size={16} />
  </button>
  {#if menuOpen}
    <div class="doc-actions-dropdown">
      {#if doc.archived}
        <form method="POST" action="?/unarchive" use:enhance={submitAction('Document unarchived')}>
          <button class="doc-actions-dropdown-item" type="submit">Unarchive</button>
        </form>
      {:else}
        <form method="POST" action="?/archive" use:enhance={submitAction('Document archived')}>
          <button class="doc-actions-dropdown-item" type="submit">Archive</button>
        </form>
        {#if doc.locked}
          <form method="POST" action="?/unlock" use:enhance={submitAction('Document unlocked')}>
            <button class="doc-actions-dropdown-item" type="submit">Unlock</button>
          </form>
        {:else}
          <form method="POST" action="?/lock" use:enhance={submitAction('Document locked')}>
            <button class="doc-actions-dropdown-item" type="submit">Lock</button>
          </form>
        {/if}
      {/if}
      <div class="doc-actions-dropdown-sep"></div>
      <button
        class="doc-actions-dropdown-item doc-actions-dropdown-item-danger"
        type="button"
        onclick={() => {
          closeMenu();
          deleteModalOpen = true;
        }}
      >
        Delete document
      </button>
    </div>
  {/if}
</div>

<ConfirmDialog
  bind:open={deleteModalOpen}
  title="Delete this document?"
  message={`“${doc.title}” and all of its versions will be permanently deleted. This can't be undone.`}
>
  <form
    method="POST"
    action="?/delete"
    use:enhance={() => {
      deleting = true;
      return async ({ result, update }) => {
        if (result.type === 'failure') {
          deleting = false;
          const message =
            typeof result.data?.error === 'string'
              ? result.data.error
              : 'That action could not be completed.';
          toasts.push(message, 'danger');
        } else if (result.type === 'redirect') {
          deleteModalOpen = false;
          toasts.push('Document deleted', 'success');
        }
        await update();
      };
    }}
  >
    <button class="btn btn-danger" type="submit" disabled={deleting}>
      {deleting ? 'Deleting…' : 'Delete document'}
    </button>
  </form>
</ConfirmDialog>
