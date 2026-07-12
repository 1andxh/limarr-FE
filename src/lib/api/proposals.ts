import type { Comment, Proposal } from '$lib/types';
import { colorFromId, initialsFromName } from '$lib/utils/avatar';
import { relativeTime } from '$lib/utils/time';
import { comments, mockUser, proposals } from './mock';

export async function listProposals(documentId: string): Promise<Proposal[]> {
  return proposals.filter((proposal) => proposal.documentId === documentId);
}

export async function listComments(proposalId: string): Promise<{
  comments: Comment[];
  total: number;
  resolvedCount: number;
}> {
  const rows = comments.filter((comment) => comment.proposalId === proposalId);
  return {
    comments: rows.map((comment) => ({ ...comment, age: relativeTime(comment.createdAt) })),
    total: rows.length,
    resolvedCount: rows.filter((comment) => comment.resolved).length
  };
}

export async function addComment(proposalId: string, text: string): Promise<Comment> {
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
  comments.push(comment);
  const proposal = proposals.find((item) => item.id === proposalId);
  if (proposal) proposal.commentCount += 1;
  return comment;
}

export async function resolveComment(proposalId: string, commentId: string, resolved: boolean) {
  const comment = comments.find((item) => item.proposalId === proposalId && item.id === commentId);
  if (!comment) throw new Error('Comment not found');
  comment.resolved = resolved;
  comment.resolvedAt = resolved ? new Date().toISOString() : null;
  comment.resolvedBy = resolved ? mockUser.id : null;
  const proposal = proposals.find((item) => item.id === proposalId);
  if (proposal) {
    proposal.resolvedCount = comments.filter(
      (item) => item.proposalId === proposalId && item.resolved
    ).length;
  }
  return comment;
}

export async function updateProposalStatus(id: string, status: Proposal['status']) {
  const proposal = proposals.find((item) => item.id === id);
  if (!proposal) throw new Error('Proposal not found');
  proposal.status = status;
  return proposal;
}
