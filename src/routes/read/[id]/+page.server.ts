import { error, fail } from '@sveltejs/kit';
import { ApiError } from '$api/client';
import { requestContribution } from '$api/contributors';
import { getPublicArticle } from '$api/reader';
import { markdownToSafeHtml, stripLeadingHeading } from '$lib/utils/markdown';

export const load = async ({ params, locals, fetch }) => {
  try {
    const article = await getPublicArticle(params.id, fetch);
    const contentHtml = await markdownToSafeHtml(stripLeadingHeading(article.content));
    const viewerIsAuthor = locals.user?.id === article.authorId;
    return { article, contentHtml, loggedIn: !!locals.user, viewerIsAuthor };
  } catch (err) {
    if (err instanceof ApiError && err.status !== 404) throw err;
    throw error(404, 'Article not found');
  }
};

export const actions = {
  requestCollaboration: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const message = String(data.get('message') ?? '').trim();

    try {
      await requestContribution(params.id, message || null, locals.accessToken, fetch);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        return fail(409, {
          error: "You're already connected to this document, or already have a pending request."
        });
      }
      if (err instanceof ApiError) {
        return fail(400, { error: 'That request could not be sent.' });
      }
      throw err;
    }

    return { requested: true };
  }
};
