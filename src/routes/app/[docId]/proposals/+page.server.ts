import { fail } from '@sveltejs/kit';
import { getDocument } from '$api/documents';
import { addComment, listProposals, resolveComment, updateProposalStatus } from '$api/proposals';

export const load = async ({ params }) => {
  return {
    document: await getDocument(params.docId),
    proposals: await listProposals(params.docId)
  };
};

export const actions = {
  accept: async ({ request }) => {
    const data = await request.formData();
    await updateProposalStatus(String(data.get('proposalId')), 'merged');
    return { accepted: true };
  },
  reject: async ({ request }) => {
    const data = await request.formData();
    await updateProposalStatus(String(data.get('proposalId')), 'rejected');
    return { rejected: true };
  },
  addComment: async ({ request }) => {
    const data = await request.formData();
    const proposalId = String(data.get('proposalId') ?? '');
    const text = String(data.get('text') ?? '').trim();
    if (!text) return fail(400, { error: 'Comment cannot be empty.' });
    if (text.length > 2000) return fail(400, { error: 'Comment is too long.' });
    return { comment: await addComment(proposalId, text) };
  },
  resolveComment: async ({ request }) => {
    const data = await request.formData();
    const proposalId = String(data.get('proposalId') ?? '');
    const commentId = String(data.get('commentId') ?? '');
    const resolved = data.get('resolved') === 'true';
    return { comment: await resolveComment(proposalId, commentId, resolved) };
  }
};
