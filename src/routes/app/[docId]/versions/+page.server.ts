import { listVersions } from '$api/versions';

export const load = async ({ params, locals, fetch }) => {
  return {
    docId: params.docId,
    versions: await listVersions(params.docId, locals.accessToken, fetch)
  };
};

export const actions = {
  snapshot: async () => ({ snapshot: true }),
  publish: async () => ({ published: true })
};
