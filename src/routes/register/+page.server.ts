import { fail, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { env } from '$env/dynamic/private';
import { ApiError } from '$api/client';
import { register } from '$api/auth';
import { setAccessTokenCookie, setRefreshTokenCookie } from '$lib/server/authCookie';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8)
});

export const load = async ({ locals }) => {
  if (locals.user) throw redirect(303, '/app');
  return { googleLoginUrl: `${env.API_BASE}/api/auth/google` };
};

export const actions = {
  default: async ({ request, cookies, fetch }) => {
    const raw = Object.fromEntries(await request.formData());
    const parsed = schema.safeParse(raw);
    if (!parsed.success) return fail(400, { error: 'Complete every field to register.' });

    let result;
    try {
      result = await register(parsed.data.email, parsed.data.password, parsed.data.name, fetch);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        return fail(409, { error: 'An account with that email already exists.' });
      }
      throw err;
    }

    if (result.status === 'needs-verification') {
      return { needsVerification: true, email: parsed.data.email };
    }

    setAccessTokenCookie(cookies, result.accessToken);
    setRefreshTokenCookie(cookies, result.refreshToken);
    throw redirect(303, '/app');
  }
};
