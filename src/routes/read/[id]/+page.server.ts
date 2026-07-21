import { error } from '@sveltejs/kit';
import { ApiError } from '$api/client';
import { getPublicArticle } from '$api/reader';
import { markdownToSafeHtml, stripLeadingHeading } from '$lib/utils/markdown';

export const load = async ({ params, fetch }) => {
  try {
    const article = await getPublicArticle(params.id, fetch);
    const contentHtml = await markdownToSafeHtml(stripLeadingHeading(article.content));
    return { article, contentHtml };
  } catch (err) {
    if (err instanceof ApiError && err.status !== 404) throw err;
    throw error(404, 'Article not found');
  }
};
