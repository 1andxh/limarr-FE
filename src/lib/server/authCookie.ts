import type { Cookies } from '@sveltejs/kit';

const BASE_OPTIONS = {
  httpOnly: true,
  secure: false,
  sameSite: 'strict' as const,
  path: '/'
};

// Kept a little shorter than the backend's actual 30-minute access token
// lifetime (writewinged/src/auth/utils.py, ACCESS_TOKEN_EXPIRY) so the
// cookie always expires before the token it holds could be rejected as
// expired server-side.
const ACCESS_TOKEN_MAX_AGE = 60 * 25;
const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 30;

export function setAccessTokenCookie(cookies: Cookies, token: string) {
  cookies.set('access_token', token, { ...BASE_OPTIONS, maxAge: ACCESS_TOKEN_MAX_AGE });
}

export function setRefreshTokenCookie(cookies: Cookies, token: string) {
  cookies.set('refresh_token', token, { ...BASE_OPTIONS, maxAge: REFRESH_TOKEN_MAX_AGE });
}

export function clearAuthCookies(cookies: Cookies) {
  cookies.delete('access_token', { path: '/' });
  cookies.delete('refresh_token', { path: '/' });
}
