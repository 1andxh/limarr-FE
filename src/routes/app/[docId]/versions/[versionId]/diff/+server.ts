import { json } from '@sveltejs/kit';
import { getVersionDiff } from '$api/versions';

export const GET = async ({ params, locals, fetch }) => {
  const diff = await getVersionDiff(params.docId, params.versionId, locals.accessToken, fetch);
  return json(diff);
};
