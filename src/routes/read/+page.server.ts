import { listPublicArticles } from '$api/reader';

export const load = async ({ url, fetch }) => {
  const articles = await listPublicArticles(fetch);
  const activeTag = url.searchParams.get('tag') ?? 'All';
  const tags = ['All', ...Array.from(new Set(articles.map((article) => article.tag)))];
  const filtered =
    activeTag === 'All' ? articles : articles.filter((article) => article.tag === activeTag);
  return { articles: filtered, tags, activeTag };
};
