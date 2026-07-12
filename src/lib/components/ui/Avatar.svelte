<script lang="ts">
  let {
    initials,
    color,
    label = initials
  } = $props<{
    initials: string;
    color: string;
    label?: string;
  }>();
</script>

<span class="avatar" style:background={color} aria-label={label}>{initials}</span>
