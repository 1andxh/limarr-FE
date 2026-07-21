import { env } from '$env/dynamic/private';
import { colorFromId, initialsFromName } from '$lib/utils/avatar';
import type { Contributor } from '$lib/types';
import { apiFetch } from './client';
import { contributors as mockContributors } from './mock';

function toContributor(data: {
  id: string;
  email: string;
  name: string;
  initials: string;
  color: string;
  role: string;
  joined_at: string;
}): Contributor {
  return {
    id: data.id,
    email: data.email,
    name: data.name,
    initials: data.initials,
    color: data.color,
    role: data.role as Contributor['role'],
    joinedAt: data.joined_at
  };
}

export async function listContributors(
  docId: string,
  accessToken?: string,
  fetcher = fetch
): Promise<Contributor[]> {
  if (env.USE_MOCKS !== 'false') return mockContributors;

  const data = await apiFetch(`/api/documents/${docId}/contributors`, { accessToken }, fetcher);
  return data.map(toContributor);
}

export async function inviteContributor(
  docId: string,
  email: string,
  accessToken?: string,
  fetcher = fetch
): Promise<Contributor> {
  if (env.USE_MOCKS !== 'false') {
    const name = email.split('@')[0].replace(/[._-]+/g, ' ');
    const id = `user-${email}`;
    const contributor: Contributor = {
      id,
      email,
      name,
      initials: initialsFromName(name),
      color: colorFromId(id),
      role: 'contributor',
      joinedAt: new Date().toISOString()
    };
    mockContributors.push(contributor);
    return contributor;
  }

  const data = await apiFetch(
    `/api/documents/${docId}/contributors`,
    { method: 'POST', accessToken, body: JSON.stringify({ email }) },
    fetcher
  );
  return toContributor(data);
}

export async function revokeContributor(
  docId: string,
  id: string,
  accessToken?: string,
  fetcher = fetch
): Promise<void> {
  if (env.USE_MOCKS !== 'false') {
    const index = mockContributors.findIndex((item) => item.id === id && item.role !== 'owner');
    if (index >= 0) mockContributors.splice(index, 1);
    return;
  }

  await apiFetch(
    `/api/documents/${docId}/contributors/${id}`,
    { method: 'DELETE', accessToken },
    fetcher
  );
}
