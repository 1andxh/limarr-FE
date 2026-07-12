import { listPublicArticles } from '$api/reader';

export const load = async ({ url }) => {
  const articles = await listPublicArticles();
  const activeTag = url.searchParams.get('tag') ?? 'All';
  const tags = ['All', ...Array.from(new Set(articles.map((article) => article.tag)))];
  const filtered =
    activeTag === 'All' ? articles : articles.filter((article) => article.tag === activeTag);
  return { articles: filtered, allArticles: articles, tags, activeTag };
};
