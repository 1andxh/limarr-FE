import { json } from '@sveltejs/kit';
import { listComments } from '$api/proposals';

export const GET = async ({ params }) => {
  return json(await listComments(params.proposalId));
};
