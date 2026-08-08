<script lang="ts">
  import type { Contributor, Document, Version } from '$lib/types';
  import { relativeTime } from '$lib/utils/time';
  import Avatar from '$components/ui/Avatar.svelte';

  let {
    document: doc,
    versions,
    contributors,
    openProposalCount,
    docId
  } = $props<{
    document: Document;
    versions: Version[];
    contributors: Contributor[];
    openProposalCount: number;
    docId: string;
  }>();

  const recentVersions = $derived(versions.slice(0, 3));
</script>

<aside class="side-panel">
  <div class="panel-card">
    <div class="panel-card-head">Draft state</div>
    <div class="panel-card-body">
      <div class="version-entry">
        <div class="version-meta">
          <div class="version-msg">Visibility</div>
        </div>
        <span class="visibility-pill {doc.visibility}">{doc.visibility}</span>
      </div>
      <div class="version-entry">
        <div class="version-meta">
          <div class="version-msg">Updated</div>
          <div class="version-date">{relativeTime(doc.updatedAt)}</div>
        </div>
      </div>
      <form method="POST" action="?/publish" style="margin-top: 12px">
        <input type="hidden" name="versionId" value={doc.draftVersionId} />
        <button
          class="btn btn-accent"
          style="width: 100%; justify-content: center"
          type="submit"
          disabled={!doc.draftVersionId || doc.archived}
        >
          Publish snapshot
        </button>
      </form>
    </div>
  </div>

  <div class="panel-card">
    <div class="panel-card-head">Recent Versions</div>
    <div class="panel-card-body">
      {#each recentVersions as version (version.id)}
        <div class="version-entry">
          <span class="version-num" class:published={version.published}>{version.label}</span>
          <div class="version-meta">
            <div class="version-msg">{version.message}</div>
            <div class="version-date">{relativeTime(version.createdAt)}</div>
          </div>
        </div>
      {/each}
      <a
        class="btn-sm btn-sm-ghost shell-link"
        style="width: 100%; text-align: center; justify-content: center; margin-top: 8px"
        href={`/app/${docId}/versions`}>View all versions →</a
      >
    </div>
  </div>

  <div class="panel-card">
    <div class="panel-card-head">Contributors</div>
    <div class="panel-card-body">
      {#each contributors as contributor (contributor.id)}
        <div class="contrib-entry">
          <Avatar seed={contributor.id} label={contributor.name} />
          <span style="font-family: var(--font-sans); font-size: 13px">{contributor.name}</span>
        </div>
      {/each}
    </div>
  </div>

  <div class="panel-card">
    <div class="panel-card-head">Open Proposals</div>
    <div class="panel-card-body" style="padding: 10px 14px">
      <div
        style="font-family: var(--font-mono); font-size: 12px; color: var(--accent); margin-bottom: 4px"
      >
        {openProposalCount} open proposal{openProposalCount === 1 ? '' : 's'}
      </div>
      <a
        class="btn-sm btn-sm-ghost shell-link"
        style="width: 100%; text-align: center; justify-content: center"
        href={`/app/${docId}/proposals`}>Review all →</a
      >
    </div>
  </div>
</aside>
