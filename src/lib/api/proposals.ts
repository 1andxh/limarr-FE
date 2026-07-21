import { env } from '$env/dynamic/private';
import type { Comment, Proposal, ProposalStatus } from '$lib/types';
import { colorFromId, initialsFromName } from '$lib/utils/avatar';
import { relativeTime } from '$lib/utils/time';
import { apiFetch } from './client';
import { comments as mockComments, mockUser, proposals as mockProposals } from './mock';

function toStatus(state: string, mergedAt: string | null): ProposalStatus {
  if (mergedAt) return 'merged';
  if (state === 'rejected' || state === 'withdrawn') return 'rejected';
  return 'open';
}

function toProposal(data: {
  id: string;
  document_id: string;
  title: string | null;
  description: string | null;
  author_id: string;
  author_name: string;
  author_initials: string;
  author_color: string;
  state: string;
  created_at: string;
  merged_at: string | null;
  additions: number;
  deletions: number;
  lines: Proposal['diff'];
  comment_count: number;
  resolved_count: number;
}): Proposal {
  return {
    id: data.id,
    documentId: data.document_id,
    title: data.title ?? '',
    description: data.description ?? '',
    authorId: data.author_id,
    authorName: data.author_name,
    authorInitials: data.author_initials,
    authorColor: data.author_color,
    age: relativeTime(data.created_at),
    createdAt: data.created_at,
    status: toStatus(data.state, data.merged_at),
    additions: data.additions,
    deletions: data.deletions,
    diff: data.lines,
    comments: [],
    commentCount: data.comment_count,
    resolvedCount: data.resolved_count
  };
}

function toComment(data: {
  id: string;
  proposal_id: string;
  author_id: string;
  author_name: string;
  author_initials: string;
  author_color: string;
  text: string;
  created_at: string;
  updated_at: string;
  resolved: boolean;
  resolved_at: string | null;
  resolved_by: string | null;
  inline: boolean;
  line_number: number | null;
  parent_id: string | null;
}): Comment {
  return {
    id: data.id,
    proposalId: data.proposal_id,
    authorId: data.author_id,
    authorName: data.author_name,
    authorInitials: data.author_initials,
    authorColor: data.author_color,
    text: data.text,
    age: relativeTime(data.created_at),
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    resolved: data.resolved,
    resolvedAt: data.resolved_at,
    resolvedBy: data.resolved_by,
    inline: data.inline,
    lineNumber: data.line_number,
    parentId: data.parent_id
  };
}

export async function listProposals(
  docId: string,
  accessToken?: string,
  fetcher = fetch
): Promise<Proposal[]> {
  if (env.USE_MOCKS !== 'false') {
    return mockProposals.filter((proposal) => proposal.documentId === docId);
  }

  const data = await apiFetch(`/api/documents/${docId}/proposals`, { accessToken }, fetcher);
  return data.map(toProposal);
}

export async function createProposal(
  docId: string,
  title: string,
  description: string,
  content: string,
  accessToken?: string,
  fetcher = fetch
): Promise<Proposal> {
  if (env.USE_MOCKS !== 'false') {
    const proposal: Proposal = {
      id: crypto.randomUUID(),
      documentId: docId,
      title,
      description,
      authorId: mockUser.id,
      authorName: mockUser.name,
      authorInitials: initialsFromName(mockUser.name),
      authorColor: colorFromId(mockUser.id),
      age: relativeTime(new Date().toISOString()),
      createdAt: new Date().toISOString(),
      status: 'open',
      additions: 0,
      deletions: 0,
      diff: [],
      comments: [],
      commentCount: 0,
      resolvedCount: 0
    };
    mockProposals.unshift(proposal);
    return proposal;
  }

  const data = await apiFetch(
    `/api/documents/${docId}/proposals`,
    { method: 'POST', accessToken, body: JSON.stringify({ title, description, content }) },
    fetcher
  );
  return toProposal(data);
}

export async function listComments(
  docId: string,
  proposalId: string,
  accessToken?: string,
  fetcher = fetch
): Promise<{
  comments: Comment[];
  total: number;
  resolvedCount: number;
}> {
  if (env.USE_MOCKS !== 'false') {
    const rows = mockComments.filter((comment) => comment.proposalId === proposalId);
    return {
      comments: rows.map((comment) => ({ ...comment, age: relativeTime(comment.createdAt) })),
      total: rows.length,
      resolvedCount: rows.filter((comment) => comment.resolved).length
    };
  }

  const data = await apiFetch(
    `/api/documents/${docId}/proposals/${proposalId}/comments`,
    { accessToken },
    fetcher
  );
  return {
    comments: data.comments.map(toComment),
    total: data.total,
    resolvedCount: data.resolved_count
  };
}

export async function addComment(
  docId: string,
  proposalId: string,
  text: string,
  accessToken?: string,
  fetcher = fetch
): Promise<Comment> {
  if (env.USE_MOCKS !== 'false') {
    const createdAt = new Date().toISOString();
    const comment: Comment = {
      id: crypto.randomUUID(),
      proposalId,
      authorId: mockUser.id,
      authorName: mockUser.name,
      authorInitials: initialsFromName(mockUser.name),
      authorColor: colorFromId(mockUser.id),
      text,
      age: relativeTime(createdAt),
      createdAt,
      updatedAt: createdAt,
      resolved: false,
      resolvedAt: null,
      resolvedBy: null,
      inline: false,
      lineNumber: null,
      parentId: null
    };
    mockComments.push(comment);
    const proposal = mockProposals.find((item) => item.id === proposalId);
    if (proposal) proposal.commentCount += 1;
    return comment;
  }

  const data = await apiFetch(
    `/api/documents/${docId}/proposals/${proposalId}/comments`,
    { method: 'POST', accessToken, body: JSON.stringify({ text }) },
    fetcher
  );
  return toComment(data);
}

export async function resolveComment(
  docId: string,
  proposalId: string,
  commentId: string,
  resolved: boolean,
  accessToken?: string,
  fetcher = fetch
): Promise<Comment> {
  if (env.USE_MOCKS !== 'false') {
    const comment = mockComments.find(
      (item) => item.proposalId === proposalId && item.id === commentId
    );
    if (!comment) throw new Error('Comment not found');
    comment.resolved = resolved;
    comment.resolvedAt = resolved ? new Date().toISOString() : null;
    comment.resolvedBy = resolved ? mockUser.id : null;
    const proposal = mockProposals.find((item) => item.id === proposalId);
    if (proposal) {
      proposal.resolvedCount = mockComments.filter(
        (item) => item.proposalId === proposalId && item.resolved
      ).length;
    }
    return comment;
  }

  const data = await apiFetch(
    `/api/documents/${docId}/proposals/${proposalId}/comments/${commentId}`,
    { method: 'PATCH', accessToken, body: JSON.stringify({ resolved }) },
    fetcher
  );
  return toComment(data);
}

export async function updateProposalState(
  docId: string,
  proposalId: string,
  state: 'accepted' | 'rejected',
  accessToken?: string,
  fetcher = fetch
): Promise<void> {
  if (env.USE_MOCKS !== 'false') {
    const proposal = mockProposals.find((item) => item.id === proposalId);
    if (!proposal) throw new Error('Proposal not found');
    proposal.status = state === 'accepted' ? 'merged' : 'rejected';
    return;
  }

  await apiFetch(
    `/api/documents/${docId}/proposals/${proposalId}/state`,
    { method: 'PATCH', accessToken, body: JSON.stringify({ state }) },
    fetcher
  );
}

export async function mergeProposal(
  docId: string,
  proposalId: string,
  accessToken?: string,
  fetcher = fetch
): Promise<void> {
  if (env.USE_MOCKS !== 'false') return;

  await apiFetch(
    `/api/documents/${docId}/proposals/${proposalId}/merge`,
    { method: 'POST', accessToken },
    fetcher
  );
}
