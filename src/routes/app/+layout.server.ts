import { redirect } from '@sveltejs/kit';
import { orEmptyOnApiError } from '$api/client';
import { listDocuments } from '$api/documents';
import { listProposals } from '$api/proposals';

export const load = async ({ locals, url, params, fetch }) => {
  if (!locals.user) throw redirect(303, `/login?redirectTo=${encodeURIComponent(url.pathname)}`);
  const documents = await listDocuments(locals.accessToken, fetch);
  const activeDocId = params.docId ?? documents[0]?.id;
  const proposals = activeDocId
    ? await orEmptyOnApiError(listProposals(activeDocId, locals.accessToken, fetch))
    : [];
  return { user: locals.user, documents, activeDocId, proposals };
};
