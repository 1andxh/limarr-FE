import { error } from '@sveltejs/kit';
import { getPublicArticle } from '$api/reader';
import { markdownToSafeHtml, stripLeadingHeading } from '$lib/utils/markdown';

export const load = async ({ params }) => {
  try {
    const article = await getPublicArticle(params.id);
    const contentHtml = await markdownToSafeHtml(stripLeadingHeading(article.content));
    return { article, contentHtml };
  } catch {
    throw error(404, 'Article not found');
  }
};
