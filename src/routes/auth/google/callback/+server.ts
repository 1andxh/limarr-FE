import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, cookies }) => {
  const refreshToken = url.searchParams.get('refresh_token');
  if (!refreshToken) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login?error=oauth', 'Referrer-Policy': 'no-referrer' }
    });
  }

  cookies.set('refresh_token', refreshToken, {
    httpOnly: true,
    secure: false,
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24 * 30
  });

  return new Response(null, {
    status: 303,
    headers: { Location: '/app', 'Referrer-Policy': 'no-referrer' }
  });
};
