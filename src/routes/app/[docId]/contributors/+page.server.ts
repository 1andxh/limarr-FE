import { fail } from '@sveltejs/kit';
import { inviteContributor, listContributors, revokeContributor } from '$api/contributors';
import { listProposals } from '$api/proposals';

export const load = async ({ params }) => {
  const [contributors, proposals] = await Promise.all([
    listContributors(),
    listProposals(params.docId)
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
    }))
  };
};

export const actions = {
  invite: async ({ request }) => {
    const data = await request.formData();
    const email = String(data.get('email') ?? '').trim();
    if (!email.includes('@')) return fail(400, { error: 'Enter a valid email.' });
    return { contributor: await inviteContributor(email) };
  },
  revoke: async ({ request }) => {
    const data = await request.formData();
    await revokeContributor(String(data.get('id')));
    return { revoked: true };
  }
};
