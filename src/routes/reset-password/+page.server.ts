import { fail } from '@sveltejs/kit';
import { ApiError } from '$api/client';
import { resetPassword } from '$api/auth';

export const load = async ({ url }) => {
  const token = url.searchParams.get('token');
  if (!token) return { token: null, error: 'This password reset link is missing its token.' };
  return { token, error: null };
};

export const actions = {
  default: async ({ request, fetch }) => {
    const data = await request.formData();
    const token = String(data.get('token') ?? '');
    const password = String(data.get('password') ?? '');
    const confirmPassword = String(data.get('confirmPassword') ?? '');

    if (!token) {
      return fail(400, { token: null, error: 'This password reset link is missing its token.' });
    }
    if (password.length < 8) {
      return fail(400, { token, error: 'Password must be at least 8 characters.' });
    }
    if (password !== confirmPassword) {
      return fail(400, { token, error: 'Passwords do not match.' });
    }

    try {
      await resetPassword(token, password, confirmPassword, fetch);
    } catch (err) {
      if (err instanceof ApiError) {
        return fail(400, { token, error: 'This password reset link is invalid or has expired.' });
      }
      throw err;
    }

    return { success: true };
  }
};
