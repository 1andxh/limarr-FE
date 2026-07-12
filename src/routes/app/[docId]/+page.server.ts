import { fail } from '@sveltejs/kit';
import { getDocument } from '$api/documents';
import { listVersions } from '$api/versions';
import { listContributors } from '$api/contributors';
import { listProposals } from '$api/proposals';

export const load = async ({ params }) => {
  const [document, versions, contributors, proposals] = await Promise.all([
    getDocument(params.docId),
    listVersions(),
    listContributors(),
    listProposals(params.docId)
  ]);
  return {
    document,
    versions,
    contributors,
    openProposalCount: proposals.filter((proposal) => proposal.status === 'open').length
  };
};

export const actions = {
  save: async ({ request }) => {
    const data = await request.formData();
    const title = String(data.get('title') ?? '').trim();
    const content = String(data.get('content') ?? '');
    if (!title || !content) return fail(400, { error: 'Title and content are required.' });
    return { saved: true };
  },
  publish: async () => {
    return { published: true };
  }
};
