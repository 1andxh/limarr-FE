import { fail } from '@sveltejs/kit';
import { getDocument, renameDocument } from '$api/documents';
import { createVersion, listVersions, publishVersion } from '$api/versions';
import { listContributors } from '$api/contributors';
import { listProposals } from '$api/proposals';

export const load = async ({ params, locals, fetch }) => {
  const [document, versions, contributors, proposals] = await Promise.all([
    getDocument(params.docId, locals.accessToken, fetch),
    listVersions(params.docId, locals.accessToken, fetch),
    listContributors(params.docId, locals.accessToken, fetch),
    listProposals(params.docId, locals.accessToken, fetch)
  ]);
  return {
    document,
    versions,
    contributors,
    openProposalCount: proposals.filter((proposal) => proposal.status === 'open').length
  };
};

export const actions = {
  save: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const title = String(data.get('title') ?? '').trim();
    const content = String(data.get('content') ?? '');
    if (!title || !content) return fail(400, { error: 'Title and content are required.' });

    await Promise.all([
      renameDocument(params.docId, title, locals.accessToken, fetch),
      createVersion(params.docId, content, undefined, locals.accessToken, fetch)
    ]);
    return { saved: true };
  },
  publish: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const versionId = String(data.get('versionId') ?? '');
    if (!versionId) return fail(400, { error: 'No draft to publish.' });

    await publishVersion(params.docId, versionId, locals.accessToken, fetch);
    return { published: true };
  }
};
