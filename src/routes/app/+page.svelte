<script lang="ts">
  let { form } = $props();
</script>

<div class="panel">
  <div class="panel-heading">
    <h1>Welcome</h1>
  </div>
  <p style="color: var(--ink-muted); margin-bottom: 20px">
    You don't have any documents yet. Create your first one to get started.
  </p>
  <form class="form-stack" method="POST" action="?/create" style="max-width: 360px">
    <div class="field">
      <label for="title">Title</label>
      <input id="title" name="title" placeholder="Untitled document" required />
    </div>
    <div class="field">
      <label for="category">Category</label>
      <select id="category" name="category">
        <option value="Essay">Essay</option>
        <option value="Fiction">Fiction</option>
        <option value="Ideas">Ideas</option>
        <option value="Culture">Culture</option>
        <option value="Urbanism">Urbanism</option>
      </select>
    </div>
    {#if form?.error}<p class="form-error">{form.error}</p>{/if}
    <button class="btn primary" type="submit">Create document</button>
  </form>
</div>
