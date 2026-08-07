import type { Handle } from '@sveltejs/kit';
import { fetchMe, refreshSession } from '$api/auth';
import {
  clearAuthCookies,
  setAccessTokenCookie,
  setRefreshTokenCookie
} from '$lib/server/authCookie';

export const handle: Handle = async ({ event, resolve }) => {
  const accessToken = event.cookies.get('access_token');
  let authenticated = false;

  if (accessToken) {
    try {
      event.locals.user = await fetchMe(accessToken, event.fetch);
      event.locals.accessToken = accessToken;
      authenticated = true;
    } catch {
      // Cached access token didn't work (expired server-side, revoked,
      // etc) -- fall through and try a full refresh below instead of
      // failing outright.
    }
  }

  if (!authenticated) {
    const refreshToken = event.cookies.get('refresh_token');
    if (refreshToken) {
      const session = await refreshSession(refreshToken, event.fetch);
      if (session) {
        event.locals.accessToken = session.accessToken;
        event.locals.user = session.user;
        setAccessTokenCookie(event.cookies, session.accessToken);
        setRefreshTokenCookie(event.cookies, session.refreshToken);
      } else {
        clearAuthCookies(event.cookies);
        event.locals.user = null;
      }
    }
  }

  const response = await resolve(event);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.delete('X-Powered-By');
  return response;
};
