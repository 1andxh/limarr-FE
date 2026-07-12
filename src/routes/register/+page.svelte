<script lang="ts">
  let { form } = $props();
</script>

<main class="auth-page">
  <section class="auth-panel">
    <h1>Create account</h1>
    <p>Start a Limarr workspace with mock-backed data.</p>
    <form class="form-stack" method="POST">
      <div class="field">
        <label for="name">Name</label><input id="name" name="name" required />
      </div>
      <div class="field">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" required />
      </div>
      <div class="field">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" minlength="8" required />
      </div>
      {#if form?.error}<p class="form-error">{form.error}</p>{/if}
      <button class="btn primary" type="submit">Register</button>
    </form>
    <p><a href="/login">Log in instead</a></p>
  </section>
</main>
