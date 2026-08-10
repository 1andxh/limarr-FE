import { listVersions } from '$api/versions';

export const load = async ({ params, locals, fetch }) => {
  return {
    docId: params.docId,
    versions: await listVersions(params.docId, locals.accessToken, fetch)
  };
};
