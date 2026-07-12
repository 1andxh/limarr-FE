import { colorFromId, initialsFromName } from '$lib/utils/avatar';
import type { Contributor } from '$lib/types';
import { contributors } from './mock';

export async function listContributors(): Promise<Contributor[]> {
  return contributors;
}

export async function inviteContributor(email: string) {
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
  contributors.push(contributor);
  return contributor;
}

export async function revokeContributor(id: string) {
  const index = contributors.findIndex((item) => item.id === id && item.role !== 'owner');
  if (index >= 0) contributors.splice(index, 1);
}
