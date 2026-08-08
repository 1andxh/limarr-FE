import { env } from '$env/dynamic/private';
import { colorFromId, initialsFromName } from '$lib/utils/avatar';
import type { ContributionRequest, Contributor } from '$lib/types';
import { apiFetch } from './client';
import {
  contributionRequests as mockContributionRequests,
  contributors as mockContributors,
  mockInvite,
  mockUser
} from './mock';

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

function toContributionRequest(data: {
  id: string;
  document_id: string;
  requester_id: string;
  email: string;
  name: string;
  initials: string;
  color: string;
  message: string | null;
  created_at: string;
}): ContributionRequest {
  return {
    id: data.id,
    documentId: data.document_id,
    requesterId: data.requester_id,
    email: data.email,
    name: data.name,
    initials: data.initials,
    color: data.color,
    message: data.message,
    createdAt: data.created_at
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

export async function requestContribution(
  docId: string,
  message: string | null,
  accessToken?: string,
  fetcher = fetch
): Promise<ContributionRequest> {
  if (env.USE_MOCKS !== 'false') {
    const request: ContributionRequest = {
      id: `request-${crypto.randomUUID()}`,
      documentId: docId,
      requesterId: mockUser.id,
      email: mockUser.email,
      name: mockUser.name,
      initials: initialsFromName(mockUser.name),
      color: colorFromId(mockUser.id),
      message,
      createdAt: new Date().toISOString()
    };
    mockContributionRequests.push(request);
    return request;
  }

  const data = await apiFetch(
    `/api/documents/${docId}/contribution-requests`,
    { method: 'POST', accessToken, body: JSON.stringify({ message }) },
    fetcher
  );
  return toContributionRequest(data);
}

export async function listContributionRequests(
  docId: string,
  accessToken?: string,
  fetcher = fetch
): Promise<ContributionRequest[]> {
  if (env.USE_MOCKS !== 'false') {
    return mockContributionRequests.filter((request) => request.documentId === docId);
  }

  const data = await apiFetch(
    `/api/documents/${docId}/contribution-requests`,
    { accessToken },
    fetcher
  );
  return data.map(toContributionRequest);
}

export async function approveContributionRequest(
  docId: string,
  requestId: string,
  accessToken?: string,
  fetcher = fetch
): Promise<Contributor> {
  if (env.USE_MOCKS !== 'false') {
    const index = mockContributionRequests.findIndex((item) => item.id === requestId);
    const request = mockContributionRequests[index];
    if (index >= 0) mockContributionRequests.splice(index, 1);
    const contributor: Contributor = {
      id: request?.requesterId ?? `user-${requestId}`,
      email: request?.email ?? 'requester@example.com',
      name: request?.name ?? 'Requester',
      initials: request?.initials ?? initialsFromName('Requester'),
      color: request?.color ?? colorFromId(requestId),
      role: 'contributor',
      joinedAt: new Date().toISOString()
    };
    mockContributors.push(contributor);
    return contributor;
  }

  const data = await apiFetch(
    `/api/documents/${docId}/contribution-requests/${requestId}/approve`,
    { method: 'POST', accessToken },
    fetcher
  );
  return toContributor(data);
}

export async function declineContributionRequest(
  docId: string,
  requestId: string,
  accessToken?: string,
  fetcher = fetch
): Promise<void> {
  if (env.USE_MOCKS !== 'false') {
    const index = mockContributionRequests.findIndex((item) => item.id === requestId);
    if (index >= 0) mockContributionRequests.splice(index, 1);
    return;
  }

  await apiFetch(
    `/api/documents/${docId}/contribution-requests/${requestId}/decline`,
    { method: 'POST', accessToken },
    fetcher
  );
}
