import type { Document } from '$lib/types';
import { documents } from './mock';

export async function listDocuments(): Promise<Document[]> {
  return documents;
}

export async function getDocument(id: string): Promise<Document> {
  const doc = documents.find((item) => item.id === id);
  if (!doc) throw new Error('Document not found');
  return doc;
}

export async function firstDocumentId(): Promise<string> {
  return documents[0].id;
}
