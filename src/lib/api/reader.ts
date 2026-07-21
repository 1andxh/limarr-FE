import { env } from '$env/dynamic/private';
import type { PublicArticle } from '$lib/types';
import { apiFetch } from './client';
import { articles as mockArticles } from './mock';

function toArticle(data: {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  tag: string;
  author_id: string;
  author_name: string;
  author_initials: string;
  author_color: string;
  published_at: string;
  version: string;
  word_count: number;
}): PublicArticle {
  return {
    id: data.id,
    title: data.title,
    excerpt: data.excerpt,
    content: data.content,
    tag: data.tag,
    authorId: data.author_id,
    authorName: data.author_name,
    authorInitials: data.author_initials,
    authorColor: data.author_color,
    publishedAt: data.published_at,
    version: data.version,
    wordCount: data.word_count
  };
}

export async function listPublicArticles(fetcher = fetch): Promise<PublicArticle[]> {
  if (env.USE_MOCKS !== 'false') return mockArticles;

  const data = await apiFetch('/api/documents/', {}, fetcher);
  return data.map(toArticle);
}

export async function getPublicArticle(id: string, fetcher = fetch): Promise<PublicArticle> {
  if (env.USE_MOCKS !== 'false') {
    const article = mockArticles.find((item) => item.id === id);
    if (!article) throw new Error('Article not found');
    return article;
  }

  const data = await apiFetch(`/api/documents/${id}/public`, {}, fetcher);
  return toArticle(data);
}
