<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    open = $bindable(false),
    title,
    message = '',
    body,
    hideCancel = false,
    children
  } = $props<{
    open?: boolean;
    title: string;
    message?: string;
    body?: Snippet;
    hideCancel?: boolean;
    children: Snippet;
  }>();

  function close() {
    open = false;
  }

  function onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) close();
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const panel = (event.currentTarget as HTMLElement).querySelector('.modal-panel');
    if (!panel) return;
    const focusable = panel.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function autofocus(node: HTMLElement) {
    node.focus();
  }
</script>

{#if open}
  <div class="modal-backdrop" onclick={onBackdropClick} onkeydown={onKeydown} role="presentation">
    <div
      class="modal-panel"
      use:autofocus
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      tabindex="-1"
    >
      <h2 class="modal-title" id="confirm-dialog-title">{title}</h2>
      {#if body}{@render body()}{:else if message}<p class="modal-body">{message}</p>{/if}
      <div class="modal-actions">
        {#if !hideCancel}
          <button type="button" class="btn secondary" onclick={close}>Cancel</button>
        {/if}
        {@render children()}
      </div>
    </div>
  </div>
{/if}
