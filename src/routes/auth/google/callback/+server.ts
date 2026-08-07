import { setAccessTokenCookie, setRefreshTokenCookie } from '$lib/server/authCookie';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, cookies }) => {
  const refreshToken = url.searchParams.get('refresh_token');
  const accessToken = url.searchParams.get('access_token');
  if (!refreshToken || !accessToken) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login?error=oauth', 'Referrer-Policy': 'no-referrer' }
    });
  }

  setAccessTokenCookie(cookies, accessToken);
  setRefreshTokenCookie(cookies, refreshToken);

  return new Response(null, {
    status: 303,
    headers: { Location: '/app', 'Referrer-Policy': 'no-referrer' }
  });
};
