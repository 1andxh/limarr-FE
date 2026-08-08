import type {
  Comment,
  ContributionRequest,
  Contributor,
  DiffLine,
  Document,
  Proposal,
  PublicArticle,
  UserSummary,
  Version,
  VersionDiff
} from '$lib/types';
import { colorFromId, initialsFromName } from '$lib/utils/avatar';
import { relativeTime } from '$lib/utils/time';

const now = Date.now();
const hoursAgo = (hours: number) => new Date(now - hours * 60 * 60 * 1000).toISOString();
const daysAgo = (days: number) => new Date(now - days * 24 * 60 * 60 * 1000).toISOString();

export const mockUser: UserSummary = {
  id: 'user-amara',
  email: 'amara@example.com',
  name: 'Amara K.'
};

export const documents: Document[] = [
  {
    id: 'doc-dreams',
    title: 'The architecture of dreams',
    content:
      "# The architecture of dreams\n\nFreud would have answers. His answers were too neat. I prefer ~~the tidy explanation~~ the rougher one — the one that admits it doesn't fully know why the mind does this.\n\n## A house with no architect\n\nEvery dream has a room that changes when you look away. That is not a failure of memory. It is the point.\n\n## The useful fracture\n\nA draft is not unlike a dream. It keeps arranging itself until the shape can survive daylight. Which might be why I keep circling back to this paragraph and not the one that actually",
    visibility: 'shared',
    ownerId: mockUser.id,
    updatedAt: hoursAgo(3),
    wordCount: 1560,
    locked: false,
    archived: false,
    draftVersionId: null,
    publishedVersionId: 'v4'
  },
  {
    id: 'doc-rivers',
    title: 'Cities that remember water',
    content:
      '# Cities that remember water\n\nA city never forgets the river it buried. The streets keep a faint curve where the water once insisted.',
    visibility: 'public',
    ownerId: mockUser.id,
    updatedAt: daysAgo(2),
    wordCount: 920,
    locked: false,
    archived: false,
    draftVersionId: null,
    publishedVersionId: null
  }
];

export const articles: PublicArticle[] = [
  {
    id: 'dreams',
    title: 'The architecture of dreams',
    excerpt:
      'A meditation on how the sleeping mind builds rooms, revisions, and necessary fictions out of what daylight cannot hold.',
    content:
      '# The architecture of dreams\n\nFreud would have answers. His answers were too neat. I prefer the rougher version: that some part of the mind builds what the waking mind cannot afford to.\n\n## A house with no architect\n\nEvery dream has a room that changes when you look away. That is not a failure of memory. It is the point.\n\n## The useful fracture\n\nA draft is not unlike a dream. It keeps arranging itself until the shape can survive daylight.',
    tag: 'Essay',
    authorId: mockUser.id,
    authorName: 'Amara K.',
    authorInitials: initialsFromName('Amara K.'),
    authorColor: colorFromId(mockUser.id),
    publishedAt: daysAgo(4),
    version: 'v4',
    wordCount: 1560
  },
  {
    id: 'water',
    title: 'Cities that remember water',
    excerpt:
      'Even when rivers are buried under concrete, streets and neighborhoods keep the memory of their old paths.',
    content:
      '# Cities that remember water\n\nA city never forgets the river it buried. The streets keep a faint curve where the water once insisted.',
    tag: 'Urbanism',
    authorId: 'user-tunde',
    authorName: 'Tunde M.',
    authorInitials: initialsFromName('Tunde M.'),
    authorColor: colorFromId('user-tunde'),
    publishedAt: daysAgo(9),
    version: 'v2',
    wordCount: 920
  },
  {
    id: 'salt',
    title: 'Salt, memory, and the small rituals of food',
    excerpt:
      'The meals we inherit are less like recipes than maps: a pinch here, a warning there, a story folded into heat.',
    content:
      '# Salt, memory, and the small rituals of food\n\nRecipes pretend to be instructions, but most family cooking is a conversation with ghosts.\n\n## Measured by hand\n\nA palmful is a measurement when the hand belongs to someone who has practiced hunger and celebration.',
    tag: 'Culture',
    authorId: 'user-remi',
    authorName: 'Remi O.',
    authorInitials: initialsFromName('Remi O.'),
    authorColor: colorFromId('user-remi'),
    publishedAt: daysAgo(12),
    version: 'v1',
    wordCount: 1240
  }
];

export const diffLines: DiffLine[] = [
  { t: 'hdr', n: null, text: '@@ Opening section @@' },
  { t: 'ctx', n: '12', text: 'Freud would have answers. His answers were too neat.' },
  { t: 'del', n: '13', text: 'I prefer the rawer version.' },
  {
    t: 'add',
    n: '13',
    text: 'I prefer the rougher version, the one that refuses clean explanation.'
  },
  { t: 'ctx', n: '14', text: 'Some part of the mind builds what waking life cannot afford.' }
];

export const comments: Comment[] = [
  {
    id: 'comment-1',
    proposalId: 'proposal-1',
    authorId: 'user-tunde',
    authorName: 'Tunde Mensah',
    authorInitials: initialsFromName('Tunde Mensah'),
    authorColor: colorFromId('user-tunde'),
    text: 'The rougher wording is stronger. It sounds less clinical and more like the rest of the essay.',
    age: relativeTime(hoursAgo(5)),
    createdAt: hoursAgo(5),
    updatedAt: hoursAgo(5),
    resolved: false,
    resolvedAt: null,
    resolvedBy: null,
    inline: false,
    lineNumber: null,
    parentId: null
  },
  {
    id: 'comment-2',
    proposalId: 'proposal-1',
    authorId: mockUser.id,
    authorName: mockUser.name,
    authorInitials: initialsFromName(mockUser.name),
    authorColor: colorFromId(mockUser.id),
    text: 'Agreed. I want to keep the sentence plain but less final.',
    age: relativeTime(hoursAgo(2)),
    createdAt: hoursAgo(2),
    updatedAt: hoursAgo(2),
    resolved: true,
    resolvedAt: hoursAgo(1),
    resolvedBy: mockUser.id,
    inline: false,
    lineNumber: null,
    parentId: null
  }
];

export const proposals: Proposal[] = [
  {
    id: 'proposal-1',
    documentId: 'doc-dreams',
    title: 'Soften the Freud transition',
    description: 'Reframes the opening transition so the essay feels less diagnostic.',
    authorId: 'user-tunde',
    authorName: 'Tunde Mensah',
    authorInitials: initialsFromName('Tunde Mensah'),
    authorColor: colorFromId('user-tunde'),
    age: relativeTime(hoursAgo(6)),
    createdAt: hoursAgo(6),
    status: 'open',
    additions: 1,
    deletions: 1,
    diff: diffLines,
    comments: [],
    commentCount: 2,
    resolvedCount: 1
  },
  {
    id: 'proposal-2',
    documentId: 'doc-dreams',
    title: 'Add a closing image',
    description: 'Adds a final paragraph tying drafts and dreams together.',
    authorId: 'user-remi',
    authorName: 'Remi Osei',
    authorInitials: initialsFromName('Remi Osei'),
    authorColor: colorFromId('user-remi'),
    age: relativeTime(daysAgo(1)),
    createdAt: daysAgo(1),
    status: 'merged',
    additions: 4,
    deletions: 0,
    diff: [{ t: 'add', n: '42', text: 'A draft, like a dream, asks to be returned to.' }],
    comments: [],
    commentCount: 0,
    resolvedCount: 0
  },
  {
    id: 'proposal-3',
    documentId: 'doc-dreams',
    title: 'Replace the opening metaphor',
    description: 'A larger tonal shift that made the first section too abstract.',
    authorId: 'user-kwame',
    authorName: 'Kwame A.',
    authorInitials: initialsFromName('Kwame A.'),
    authorColor: colorFromId('user-kwame'),
    age: relativeTime(daysAgo(2)),
    createdAt: daysAgo(2),
    status: 'rejected',
    additions: 7,
    deletions: 5,
    diff: [],
    comments: [],
    commentCount: 1,
    resolvedCount: 0
  }
];

export const versions: Version[] = [
  {
    id: 'v4',
    label: 'v4',
    message: 'Current public version',
    authorName: 'Amara K.',
    createdAt: daysAgo(4),
    published: true,
    additions: 18,
    deletions: 6
  },
  {
    id: 'v3',
    label: 'v3',
    message: 'Expanded middle section',
    authorName: 'Amara K.',
    createdAt: daysAgo(7),
    published: false,
    additions: 24,
    deletions: 9
  },
  {
    id: 'v2',
    label: 'v2',
    message: 'First reader-ready draft',
    authorName: 'Tunde Mensah',
    createdAt: daysAgo(14),
    published: false,
    additions: 41,
    deletions: 12
  }
];

export const contributors: Contributor[] = [
  {
    id: mockUser.id,
    email: mockUser.email,
    name: mockUser.name,
    initials: initialsFromName(mockUser.name),
    color: colorFromId(mockUser.id),
    role: 'owner',
    joinedAt: daysAgo(30)
  },
  {
    id: 'user-tunde',
    email: 'tunde@example.com',
    name: 'Tunde Mensah',
    initials: initialsFromName('Tunde Mensah'),
    color: colorFromId('user-tunde'),
    role: 'contributor',
    joinedAt: daysAgo(10)
  },
  {
    id: 'user-remi',
    email: 'remi@example.com',
    name: 'Remi Osei',
    initials: initialsFromName('Remi Osei'),
    color: colorFromId('user-remi'),
    role: 'contributor',
    joinedAt: daysAgo(6)
  }
];

export const contributionRequests: ContributionRequest[] = [];

export const versionDiff: VersionDiff = {
  title: 'v3 to v4',
  additions: 18,
  deletions: 6,
  lines: diffLines
};

export const mockInvite = {
  documentId: documents[0].id,
  documentTitle: documents[0].title,
  inviterName: mockUser.name,
  inviteeEmail: 'tunde@example.com'
};
