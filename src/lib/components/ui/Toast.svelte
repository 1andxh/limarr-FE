<script lang="ts">
  import { toasts } from '$stores/toast';
</script>

<div class="toast-stack" aria-live="polite">
  {#each $toasts as toast (toast.id)}
    <button class="toast {toast.tone}" type="button" onclick={() => toasts.dismiss(toast.id)}>
      {toast.message}
    </button>
  {/each}
</div>
