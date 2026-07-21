import { json } from '@sveltejs/kit';
import { listComments } from '$api/proposals';

export const GET = async ({ params, locals, fetch }) => {
  return json(await listComments(params.docId, params.proposalId, locals.accessToken, fetch));
};
