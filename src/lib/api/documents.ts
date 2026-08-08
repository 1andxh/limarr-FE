import { env } from '$env/dynamic/private';
import type { Document, Visibility } from '$lib/types';
import { apiFetch } from './client';
import { documents as mockDocuments, mockUser } from './mock';

function toDocument(data: {
  id: string;
  title: string;
  content: string;
  visibility: string;
  owner_id: string;
  updated_at: string;
  word_count: number;
  state: string;
  draft_version_id: string | null;
  published_version_id: string | null;
}): Document {
  return {
    id: data.id,
    title: data.title,
    content: data.content,
    visibility: data.visibility as Visibility,
    ownerId: data.owner_id,
    updatedAt: data.updated_at,
    wordCount: data.word_count,
    locked: data.state === 'locked',
    archived: data.state === 'archived',
    draftVersionId: data.draft_version_id,
    publishedVersionId: data.published_version_id
  };
}

export async function listDocuments(accessToken?: string, fetcher = fetch): Promise<Document[]> {
  if (env.USE_MOCKS !== 'false') return mockDocuments;

  const data = await apiFetch('/api/documents/me', { accessToken }, fetcher);
  return data.map(toDocument);
}

export async function listArchivedDocuments(
  accessToken?: string,
  fetcher = fetch
): Promise<Document[]> {
  if (env.USE_MOCKS !== 'false') return mockDocuments.filter((doc) => doc.archived);

  const data = await apiFetch('/api/documents/archive', { accessToken }, fetcher);
  return data.map(toDocument);
}

export async function getDocument(
  id: string,
  accessToken?: string,
  fetcher = fetch
): Promise<Document> {
  if (env.USE_MOCKS !== 'false') {
    const doc = mockDocuments.find((item) => item.id === id);
    if (!doc) throw new Error('Document not found');
    return doc;
  }

  const data = await apiFetch(`/api/documents/${id}`, { accessToken }, fetcher);
  return toDocument(data);
}

export async function createDocument(
  title: string,
  category: string | undefined,
  accessToken?: string,
  fetcher = fetch
): Promise<Document> {
  if (env.USE_MOCKS !== 'false') {
    const doc: Document = {
      id: crypto.randomUUID(),
      title,
      content: '',
      visibility: 'private',
      ownerId: mockUser.id,
      updatedAt: new Date().toISOString(),
      wordCount: 0,
      locked: false,
      archived: false,
      draftVersionId: null,
      publishedVersionId: null
    };
    mockDocuments.push(doc);
    return doc;
  }

  const data = await apiFetch(
    '/api/documents/',
    { method: 'POST', accessToken, body: JSON.stringify({ title, category }) },
    fetcher
  );
  return toDocument(data);
}

export async function renameDocument(
  id: string,
  title: string,
  accessToken?: string,
  fetcher = fetch
): Promise<void> {
  if (env.USE_MOCKS !== 'false') {
    const doc = mockDocuments.find((item) => item.id === id);
    if (doc) doc.title = title;
    return;
  }

  await apiFetch(
    `/api/documents/${id}/rename`,
    { method: 'PATCH', accessToken, body: JSON.stringify({ title }) },
    fetcher
  );
}

export async function archiveDocument(
  id: string,
  accessToken?: string,
  fetcher = fetch
): Promise<void> {
  if (env.USE_MOCKS !== 'false') {
    const doc = mockDocuments.find((item) => item.id === id);
    if (doc) doc.archived = true;
    return;
  }

  await apiFetch(`/api/documents/${id}/archive`, { method: 'POST', accessToken }, fetcher);
}

export async function unarchiveDocument(
  id: string,
  accessToken?: string,
  fetcher = fetch
): Promise<void> {
  if (env.USE_MOCKS !== 'false') {
    const doc = mockDocuments.find((item) => item.id === id);
    if (doc) doc.archived = false;
    return;
  }

  await apiFetch(`/api/documents/${id}/unarchive`, { method: 'POST', accessToken }, fetcher);
}

export async function lockDocument(
  id: string,
  accessToken?: string,
  fetcher = fetch
): Promise<void> {
  if (env.USE_MOCKS !== 'false') {
    const doc = mockDocuments.find((item) => item.id === id);
    if (doc) doc.locked = true;
    return;
  }

  await apiFetch(`/api/documents/${id}/lock`, { method: 'POST', accessToken }, fetcher);
}

export async function unlockDocument(
  id: string,
  accessToken?: string,
  fetcher = fetch
): Promise<void> {
  if (env.USE_MOCKS !== 'false') {
    const doc = mockDocuments.find((item) => item.id === id);
    if (doc) doc.locked = false;
    return;
  }

  await apiFetch(`/api/documents/${id}/unlock`, { method: 'POST', accessToken }, fetcher);
}

export async function deleteDocument(
  id: string,
  accessToken?: string,
  fetcher = fetch
): Promise<void> {
  if (env.USE_MOCKS !== 'false') {
    const index = mockDocuments.findIndex((item) => item.id === id);
    if (index !== -1) mockDocuments.splice(index, 1);
    return;
  }

  await apiFetch(`/api/documents/${id}`, { method: 'DELETE', accessToken }, fetcher);
}
