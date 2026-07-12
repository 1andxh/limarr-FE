import { redirect } from '@sveltejs/kit';
import { firstDocumentId } from '$api/documents';

export const load = async () => {
  throw redirect(303, `/app/${await firstDocumentId()}`);
};
