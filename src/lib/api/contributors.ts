import { env } from '$env/dynamic/private';
import { colorFromId, initialsFromName } from '$lib/utils/avatar';
import type { Contributor } from '$lib/types';
import { apiFetch } from './client';
import { contributors as mockContributors, mockInvite } from './mock';

export type InviteSent = { message: string; email: string };

export type InvitePreview = {
  documentId: string;
  documentTitle: string;
  inviterName: string;
  inviteeEmail: string;
};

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

function toInvitePreview(data: {
  document_id: string;
  document_title: string;
  inviter_name: string;
  invitee_email: string;
}): InvitePreview {
  return {
    documentId: data.document_id,
    documentTitle: data.document_title,
    inviterName: data.inviter_name,
    inviteeEmail: data.invitee_email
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
): Promise<InviteSent> {
  if (env.USE_MOCKS !== 'false') {
    return { message: 'Invitation sent', email };
  }

  return apiFetch(
    `/api/documents/${docId}/contributors`,
    { method: 'POST', accessToken, body: JSON.stringify({ email }) },
    fetcher
  );
}

export async function previewInvitation(
  token: string,
  accessToken?: string,
  fetcher = fetch
): Promise<InvitePreview> {
  if (env.USE_MOCKS !== 'false') return mockInvite;

  const data = await apiFetch(`/api/invitations/${token}`, { accessToken }, fetcher);
  return toInvitePreview(data);
}

export async function acceptInvitation(
  token: string,
  accessToken?: string,
  fetcher = fetch
): Promise<Contributor> {
  if (env.USE_MOCKS !== 'false') {
    const { inviteeEmail: email } = mockInvite;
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
    `/api/invitations/${token}/accept`,
    { method: 'POST', accessToken },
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
