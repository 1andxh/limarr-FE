import { fail } from '@sveltejs/kit';
import { ApiError } from '$api/client';
import { getDocument } from '$api/documents';
import {
  addComment,
  createProposal,
  listProposals,
  mergeProposal,
  resolveComment,
  updateProposalState
} from '$api/proposals';

export const load = async ({ params, locals, fetch }) => {
  return {
    document: await getDocument(params.docId, locals.accessToken, fetch),
    proposals: await listProposals(params.docId, locals.accessToken, fetch)
  };
};

export const actions = {
  create: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const title = String(data.get('title') ?? '').trim();
    const description = String(data.get('description') ?? '').trim();
    const content = String(data.get('content') ?? '').trim();
    if (!title || !content) return fail(400, { error: 'Title and content are required.' });

    await createProposal(params.docId, title, description, content, locals.accessToken, fetch);
    return { created: true };
  },
  accept: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const proposalId = String(data.get('proposalId'));
    try {
      await updateProposalState(params.docId, proposalId, 'accepted', locals.accessToken, fetch);
    } catch (err) {
      if (!(err instanceof ApiError && err.status === 400)) throw err;
    }
    await mergeProposal(params.docId, proposalId, locals.accessToken, fetch);
    return { accepted: true };
  },
  reject: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const proposalId = String(data.get('proposalId'));
    await updateProposalState(params.docId, proposalId, 'rejected', locals.accessToken, fetch);
    return { rejected: true };
  },
  addComment: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const proposalId = String(data.get('proposalId') ?? '');
    const text = String(data.get('text') ?? '').trim();
    if (!text) return fail(400, { error: 'Comment cannot be empty.' });
    if (text.length > 2000) return fail(400, { error: 'Comment is too long.' });
    return {
      comment: await addComment(params.docId, proposalId, text, locals.accessToken, fetch)
    };
  },
  resolveComment: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const proposalId = String(data.get('proposalId') ?? '');
    const commentId = String(data.get('commentId') ?? '');
    const resolved = data.get('resolved') === 'true';
    return {
      comment: await resolveComment(
        params.docId,
        proposalId,
        commentId,
        resolved,
        locals.accessToken,
        fetch
      )
    };
  }
};
