import { fail, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { env } from '$env/dynamic/private';
import { login } from '$api/auth';
import {
  clearAuthCookies,
  setAccessTokenCookie,
  setRefreshTokenCookie
} from '$lib/server/authCookie';
import { safeRedirectPath } from '$lib/utils/redirect';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const load = async ({ locals, url }) => {
  if (locals.user) throw redirect(303, '/app');
  return {
    googleLoginUrl: `${env.API_BASE}/api/auth/google`,
    redirectTo: url.searchParams.get('redirectTo')
  };
};

export const actions = {
  login: async ({ request, cookies, fetch }) => {
    const raw = Object.fromEntries(await request.formData());
    const parsed = schema.safeParse(raw);
    if (!parsed.success) return fail(400, { error: 'Enter a valid email and password.' });

    try {
      const session = await login(parsed.data.email, parsed.data.password, fetch);
      setAccessTokenCookie(cookies, session.accessToken);
      setRefreshTokenCookie(cookies, session.refreshToken);
    } catch {
      return fail(401, { error: 'Invalid email or password.' });
    }

    // The form's action="?/login" shorthand resolves as a relative URL
    // against the current page, which replaces (drops) any existing query
    // string -- so redirectTo never survives on the request URL itself.
    // Carrying it as a hidden form field instead means it comes back in
    // the POST body, which isn't affected by that URL resolution.
    const redirectTo = typeof raw.redirectTo === 'string' ? raw.redirectTo : null;
    throw redirect(303, safeRedirectPath(redirectTo));
  },
  logout: async ({ cookies }) => {
    clearAuthCookies(cookies);
    throw redirect(303, '/');
  }
};
