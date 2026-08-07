import { fail, redirect } from '@sveltejs/kit';
import { ApiError } from '$api/client';
import { acceptInvitation, previewInvitation } from '$api/contributors';

export const load = async ({ url, locals, fetch }) => {
  const token = url.searchParams.get('token');
  if (!token) return { token: null, error: 'This invitation link is missing its token.' };

  if (!locals.user) {
    throw redirect(303, `/login?redirectTo=${encodeURIComponent(url.pathname + url.search)}`);
  }

  try {
    const invite = await previewInvitation(token, locals.accessToken, fetch);
    return { token, invite, error: null };
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) {
      return { token, error: 'This invitation was sent to a different account.' };
    }
    if (err instanceof ApiError) {
      return { token, error: 'This invitation link is invalid or has expired.' };
    }
    throw err;
  }
};

export const actions = {
  accept: async ({ request, locals, fetch }) => {
    const data = await request.formData();
    const token = String(data.get('token') ?? '');
    const documentId = String(data.get('documentId') ?? '');
    if (!token) return fail(400, { error: 'Missing invitation token.' });

    try {
      await acceptInvitation(token, locals.accessToken, fetch);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        return fail(409, { error: 'You are already a contributor on this document.' });
      }
      if (err instanceof ApiError) {
        return fail(400, { error: 'This invitation link is invalid or has expired.' });
      }
      throw err;
    }

    return { accepted: true, documentId };
  }
};
