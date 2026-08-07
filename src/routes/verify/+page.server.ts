import { ApiError } from '$api/client';
import { verifyEmail } from '$api/auth';

export const load = async ({ url, fetch }) => {
  const token = url.searchParams.get('token');
  if (!token) return { verified: false, error: 'This verification link is missing its token.' };

  try {
    const message = await verifyEmail(token, fetch);
    return { verified: true, message, error: null };
  } catch (err) {
    if (err instanceof ApiError) {
      return { verified: false, error: 'This verification link is invalid or has expired.' };
    }
    throw err;
  }
};
