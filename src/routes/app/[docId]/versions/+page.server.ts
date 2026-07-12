import { listVersions, getVersionDiff } from '$api/versions';

export const load = async () => {
  return { versions: await listVersions(), diff: await getVersionDiff() };
};

export const actions = {
  snapshot: async () => ({ snapshot: true }),
  publish: async () => ({ published: true })
};
