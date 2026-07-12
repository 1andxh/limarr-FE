<script lang="ts">
  import type { UserSummary } from '$lib/types';
  import { initialsFromName, colorFromId } from '$lib/utils/avatar';
  import Avatar from '$components/ui/Avatar.svelte';
  import ThemeToggle from '$components/ui/ThemeToggle.svelte';

  let { user } = $props<{ user: UserSummary }>();
</script>

<header class="app-header">
  <a class="app-brand shell-link" href="/app">Limarr</a>
  <div class="app-header-actions">
    <a class="shell-link" href="/read">Reader</a>
    <ThemeToggle />
    <Avatar initials={initialsFromName(user.name)} color={colorFromId(user.id)} label={user.name} />
    <form method="POST" action="/login?/logout">
      <button class="btn secondary" type="submit">Log out</button>
    </form>
  </div>
</header>
