import { fail } from '@sveltejs/kit';
import { ApiError } from '$api/client';
import {
  approveContributionRequest,
  declineContributionRequest,
  inviteContributor,
  listContributionRequests,
  listContributors,
  revokeContributor
} from '$api/contributors';
import { listProposals } from '$api/proposals';

export const load = async ({ params, locals, fetch }) => {
  const [contributors, proposals, requests] = await Promise.all([
    listContributors(params.docId, locals.accessToken, fetch),
    listProposals(params.docId, locals.accessToken, fetch),
    listContributionRequests(params.docId, locals.accessToken, fetch)
  ]);
  const proposalCounts = new Map<string, { open: number; merged: number }>();
  for (const proposal of proposals) {
    const counts = proposalCounts.get(proposal.authorId) ?? { open: 0, merged: 0 };
    if (proposal.status === 'open') counts.open += 1;
    if (proposal.status === 'merged') counts.merged += 1;
    proposalCounts.set(proposal.authorId, counts);
  }
  return {
    contributors: contributors.map((contributor) => ({
      ...contributor,
      proposalCounts: proposalCounts.get(contributor.id) ?? { open: 0, merged: 0 }
    })),
    requests
  };
};

export const actions = {
  invite: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const email = String(data.get('email') ?? '').trim();
    if (!email.includes('@')) return fail(400, { error: 'Enter a valid email.' });

    try {
      const { message, email: invitedEmail } = await inviteContributor(
        params.docId,
        email,
        locals.accessToken,
        fetch
      );
      return { invited: true, message, email: invitedEmail };
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        return fail(400, { error: 'No account found with that email.' });
      }
      if (err instanceof ApiError && err.status === 409) {
        return fail(409, { error: 'This person is already a contributor.' });
      }
      throw err;
    }
  },
  revoke: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    await revokeContributor(params.docId, String(data.get('id')), locals.accessToken, fetch);
    return { revoked: true };
  },
  approveRequest: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const requestId = String(data.get('id') ?? '');
    try {
      await approveContributionRequest(params.docId, requestId, locals.accessToken, fetch);
    } catch (err) {
      if (err instanceof ApiError) {
        return fail(400, { error: 'That request could not be approved — try reloading.' });
      }
      throw err;
    }
    return { approved: true };
  },
  declineRequest: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const requestId = String(data.get('id') ?? '');
    try {
      await declineContributionRequest(params.docId, requestId, locals.accessToken, fetch);
    } catch (err) {
      if (err instanceof ApiError) {
        return fail(400, { error: 'That request could not be declined — try reloading.' });
      }
      throw err;
    }
    return { declined: true };
  }
};
