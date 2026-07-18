<script lang="ts">
  import { theme } from '$stores/theme';
  import Icon from './Icon.svelte';
</script>

<button
  class="icon-btn theme-toggle"
  type="button"
  aria-label="Toggle theme"
  onclick={() => theme.toggle()}
>
  {#if $theme}
    <Icon name="sun" />
  {:else}
    <Icon name="moon" />
  {/if}
</button>
