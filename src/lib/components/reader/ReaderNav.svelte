<script lang="ts">
  import { page } from '$app/stores';
  import PaperNav from '$components/home/PaperNav.svelte';
</script>

<PaperNav signedIn={!!$page.data.user} />
