import { env } from '$env/dynamic/private';
import type { Version, VersionDiff } from '$lib/types';
import { apiFetch } from './client';
import { mockUser, versionDiff as mockVersionDiff, versions as mockVersions } from './mock';

function toVersion(data: {
  id: string;
  label: string | null;
  message: string | null;
  author_name: string;
  created_at: string;
  published: boolean;
  additions: number;
  deletions: number;
}): Version {
  return {
    id: data.id,
    label: data.label ?? '',
    message: data.message ?? '',
    authorName: data.author_name,
    createdAt: data.created_at,
    published: data.published,
    additions: data.additions,
    deletions: data.deletions
  };
}

export async function listVersions(
  docId: string,
  accessToken?: string,
  fetcher = fetch
): Promise<Version[]> {
  if (env.USE_MOCKS !== 'false') return mockVersions;

  const data = await apiFetch(`/api/documents/${docId}/versions`, { accessToken }, fetcher);
  return data.map(toVersion);
}

export async function getVersionDiff(
  docId: string,
  versionId: string,
  accessToken?: string,
  fetcher = fetch
): Promise<VersionDiff> {
  if (env.USE_MOCKS !== 'false') return mockVersionDiff;

  return apiFetch(`/api/documents/${docId}/versions/${versionId}/diff`, { accessToken }, fetcher);
}

export async function createVersion(
  docId: string,
  content: string,
  message: string | undefined,
  accessToken?: string,
  fetcher = fetch
): Promise<void> {
  if (env.USE_MOCKS !== 'false') {
    mockVersions.unshift({
      id: crypto.randomUUID(),
      label: `v${mockVersions.length + 1}`,
      message: message ?? '',
      authorName: mockUser.name,
      createdAt: new Date().toISOString(),
      published: false,
      additions: 0,
      deletions: 0
    });
    return;
  }

  await apiFetch(
    `/api/documents/${docId}/versions`,
    { method: 'POST', accessToken, body: JSON.stringify({ content, message }) },
    fetcher
  );
}

export async function publishVersion(
  docId: string,
  versionId: string,
  accessToken?: string,
  fetcher = fetch
): Promise<void> {
  if (env.USE_MOCKS !== 'false') {
    mockVersions.forEach((version) => (version.published = version.id === versionId));
    return;
  }

  await apiFetch(
    `/api/documents/${docId}/publish`,
    { method: 'POST', accessToken, body: JSON.stringify({ version_id: versionId }) },
    fetcher
  );
}
