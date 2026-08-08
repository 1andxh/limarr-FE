<script lang="ts">
  import { enhance } from '$app/forms';
  import ContributionRequestRow from '$components/contributors/ContributionRequestRow.svelte';
  import ContributorRow from '$components/contributors/ContributorRow.svelte';
  import { toasts } from '$stores/toast';

  let { data, form } = $props();
  let inviting = $state(false);
</script>

<div class="panel">
  {#if data.requests.length > 0}
    <div class="panel-heading">
      <h1>Pending requests</h1>
    </div>
    <div class="contrib-table" role="table">
      <div class="ct-row head" role="row">
        <div style="width: 32px" role="columnheader" aria-hidden="true"></div>
        <div class="ct-name" role="columnheader">Name</div>
        <div class="ct-email" role="columnheader">Email</div>
        <div style="width: 200px; font-size: 10px" role="columnheader">Message</div>
        <div style="width: 90px; font-size: 10px" role="columnheader">Requested</div>
        <div style="width: 150px" role="columnheader" aria-hidden="true"></div>
      </div>
      {#each data.requests as request (request.id)}
        <ContributionRequestRow {request} />
      {/each}
    </div>
  {/if}

  <div class="panel-heading">
    <h1>Contributors</h1>
    <form
      class="invite-form"
      method="POST"
      action="?/invite"
      use:enhance={({ formElement }) => {
        inviting = true;
        return async ({ result, update }) => {
          inviting = false;
          if (result.type === 'success' && result.data?.invited) {
            toasts.push(`Invitation sent to ${result.data.email}`, 'success');
            formElement.reset();
          }
          await update();
        };
      }}
    >
      <label class="sr-only" for="invite-email">Email address</label>
      <input id="invite-email" name="email" type="email" placeholder="name@example.com" required />
      <button class="btn primary" type="submit" disabled={inviting}>
        {inviting ? 'Inviting…' : 'Invite'}
      </button>
    </form>
  </div>
  {#if form?.error}<p class="form-error" role="alert">{form.error}</p>{/if}
  <div class="contrib-table" role="table">
    <div class="ct-row head" role="row">
      <div style="width: 32px" role="columnheader" aria-hidden="true"></div>
      <div class="ct-name" role="columnheader">Name</div>
      <div class="ct-email" role="columnheader">Email</div>
      <div style="width: 140px; font-size: 10px" role="columnheader">Proposals</div>
      <div style="width: 80px; font-size: 10px" role="columnheader">Status</div>
      <div style="width: 110px" role="columnheader" aria-hidden="true"></div>
    </div>
    {#each data.contributors as contributor (contributor.id)}
      <ContributorRow {contributor} />
    {:else}
      <div role="row">
        <div class="contrib-empty" role="cell">
          No contributors yet — invite someone above to get started.
        </div>
      </div>
    {/each}
  </div>
  <div class="contrib-permissions">
    <div class="contrib-permissions-title">Contributor permissions</div>
    <div class="contrib-permissions-body">
      Contributors can <strong>propose changes</strong> but cannot publish versions directly. All proposals
      require your explicit acceptance before they are merged into the draft. You can revoke access at
      any time.
    </div>
  </div>
</div>
