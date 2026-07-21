import { fail, redirect } from '@sveltejs/kit';
import { createDocument } from '$api/documents';

export const load = async ({ parent }) => {
  const { documents } = await parent();
  if (documents.length > 0) {
    throw redirect(303, `/app/${documents[0].id}`);
  }
};

export const actions = {
  create: async ({ request, locals, fetch }) => {
    const data = await request.formData();
    const title = String(data.get('title') ?? '').trim();
    const category = String(data.get('category') ?? '').trim() || undefined;
    if (!title) return fail(400, { error: 'Title is required.' });

    const doc = await createDocument(title, category, locals.accessToken, fetch);
    throw redirect(303, `/app/${doc.id}`);
  }
};
