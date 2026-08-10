import { fail, redirect } from '@sveltejs/kit';
import { ApiError, orEmptyOnApiError } from '$api/client';
import {
  archiveDocument,
  deleteDocument,
  getDocument,
  lockDocument,
  renameDocument,
  unarchiveDocument,
  unlockDocument
} from '$api/documents';
import { createVersion, listVersions, publishVersion } from '$api/versions';
import { listContributors } from '$api/contributors';
import { listProposals } from '$api/proposals';

async function runDocumentAction(action: () => Promise<void>) {
  try {
    await action();
    return null;
  } catch (err) {
    if (err instanceof ApiError) {
      return fail(err.status, {
        error:
          'That action could not be completed. The document may be in a different state than shown — try reloading.'
      });
    }
    throw err;
  }
}

export const load = async ({ params, locals, fetch }) => {
  const [document, versions, contributors, proposals] = await Promise.all([
    getDocument(params.docId, locals.accessToken, fetch),
    listVersions(params.docId, locals.accessToken, fetch),
    orEmptyOnApiError(listContributors(params.docId, locals.accessToken, fetch)),
    orEmptyOnApiError(listProposals(params.docId, locals.accessToken, fetch))
  ]);
  return {
    document,
    versions,
    contributors,
    openProposalCount: proposals.filter((proposal) => proposal.status === 'open').length
  };
};

export const actions = {
  save: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const title = String(data.get('title') ?? '').trim();
    const content = String(data.get('content') ?? '');
    const message = String(data.get('message') ?? '').trim();
    if (!title || !content) return fail(400, { error: 'Title and content are required.' });

    await Promise.all([
      renameDocument(params.docId, title, locals.accessToken, fetch),
      createVersion(params.docId, content, message || undefined, locals.accessToken, fetch)
    ]);
    return { saved: true };
  },
  publish: async ({ request, params, locals, fetch }) => {
    const data = await request.formData();
    const versionId = String(data.get('versionId') ?? '');
    if (!versionId) return fail(400, { error: 'No draft to publish.' });

    await publishVersion(params.docId, versionId, locals.accessToken, fetch);
    return { published: true };
  },
  archive: async ({ params, locals, fetch }) => {
    const failure = await runDocumentAction(() =>
      archiveDocument(params.docId, locals.accessToken, fetch)
    );
    return failure ?? { archived: true };
  },
  unarchive: async ({ params, locals, fetch }) => {
    const failure = await runDocumentAction(() =>
      unarchiveDocument(params.docId, locals.accessToken, fetch)
    );
    return failure ?? { unarchived: true };
  },
  lock: async ({ params, locals, fetch }) => {
    const failure = await runDocumentAction(() =>
      lockDocument(params.docId, locals.accessToken, fetch)
    );
    return failure ?? { locked: true };
  },
  unlock: async ({ params, locals, fetch }) => {
    const failure = await runDocumentAction(() =>
      unlockDocument(params.docId, locals.accessToken, fetch)
    );
    return failure ?? { unlocked: true };
  },
  delete: async ({ params, locals, fetch }) => {
    const failure = await runDocumentAction(() =>
      deleteDocument(params.docId, locals.accessToken, fetch)
    );
    if (failure) return failure;
    throw redirect(303, '/app');
  }
};
