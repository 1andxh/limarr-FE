import type { PublicArticle } from '$lib/types';
import { articles } from './mock';

export async function listPublicArticles(): Promise<PublicArticle[]> {
  return articles;
}

export async function getPublicArticle(id: string): Promise<PublicArticle> {
  const article = articles.find((item) => item.id === id);
  if (!article) throw new Error('Article not found');
  return article;
}
