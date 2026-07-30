<script lang="ts">
  import { onMount } from 'svelte';
  import type { UserSummary } from '$lib/types';
  import { initialsFromName, colorFromId } from '$lib/utils/avatar';
  import Avatar from '$components/ui/Avatar.svelte';
  import Icon from '$components/ui/Icon.svelte';

  let { user } = $props<{ user: UserSummary }>();

  let menuOpen = $state(false);
  let menuEl: HTMLDivElement;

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
</script>

<header class="app-header">
  <a class="app-brand shell-link" href="/app">Limarr</a>
  <div class="app-header-actions">
    <a class="shell-link" href="/read">Reader</a>
    <div class="account-menu" bind:this={menuEl}>
      <button
        class="account-trigger"
        type="button"
        aria-haspopup="true"
        aria-expanded={menuOpen}
        onclick={() => (menuOpen = !menuOpen)}
      >
        <Avatar
          initials={initialsFromName(user.name)}
          color={colorFromId(user.id)}
          label={user.name}
        />
        <span class="account-trigger-caret"><Icon name="arrow" size={10} /></span>
      </button>
      {#if menuOpen}
        <div class="account-dropdown" role="menu">
          <div class="account-dropdown-identity">
            <div class="account-dropdown-name">{user.name}</div>
            <div class="account-dropdown-email">{user.email}</div>
          </div>
          <form method="POST" action="/login?/logout">
            <button class="account-dropdown-item" type="submit" role="menuitem">Log out</button>
          </form>
        </div>
      {/if}
    </div>
  </div>
</header>
