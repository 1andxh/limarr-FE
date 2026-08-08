export type UserSummary = {
  id: string;
  email: string;
  name: string;
};

export type Visibility = 'private' | 'shared' | 'public';
export type ProposalStatus = 'open' | 'merged' | 'rejected';
export type DiffType = 'ctx' | 'add' | 'del' | 'hdr';

export type Document = {
  id: string;
  title: string;
  content: string;
  visibility: Visibility;
  ownerId: string;
  updatedAt: string;
  wordCount: number;
  locked: boolean;
  archived: boolean;
  draftVersionId: string | null;
  publishedVersionId: string | null;
};

export type PublicArticle = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  tag: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  authorColor: string;
  publishedAt: string;
  version: string;
  wordCount: number;
};

export type DiffLine = {
  t: DiffType;
  n: string | null;
  text: string;
};

export type Version = {
  id: string;
  label: string;
  message: string;
  authorName: string;
  createdAt: string;
  published: boolean;
  additions: number;
  deletions: number;
};

export type VersionDiff = {
  title: string;
  additions: number;
  deletions: number;
  lines: DiffLine[];
};

export type Comment = {
  id: string;
  proposalId: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  authorColor: string;
  text: string;
  age: string;
  createdAt: string;
  updatedAt: string;
  resolved: boolean;
  resolvedAt: string | null;
  resolvedBy: string | null;
  inline: boolean;
  lineNumber: number | null;
  parentId: string | null;
};

export type Proposal = {
  id: string;
  documentId: string;
  title: string;
  description: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  authorColor: string;
  age: string;
  createdAt: string;
  status: ProposalStatus;
  additions: number;
  deletions: number;
  diff: DiffLine[];
  comments: Comment[];
  commentCount: number;
  resolvedCount: number;
};

export type Contributor = {
  id: string;
  email: string;
  name: string;
  initials: string;
  color: string;
  role: 'owner' | 'contributor';
  joinedAt: string;
};

export type ContributionRequest = {
  id: string;
  documentId: string;
  requesterId: string;
  email: string;
  name: string;
  initials: string;
  color: string;
  message: string | null;
  createdAt: string;
};

export type Toast = {
  id: string;
  message: string;
  tone?: 'default' | 'success' | 'danger';
};
