import type { Handle } from '@sveltejs/kit';
import { refreshSession } from '$api/auth';

export const handle: Handle = async ({ event, resolve }) => {
  const refreshToken = event.cookies.get('refresh_token');

  if (refreshToken) {
    try {
      const session = await refreshSession(refreshToken, event.fetch);
      if (session) {
        event.locals.accessToken = session.accessToken;
        event.locals.user = session.user;
      } else {
        event.cookies.delete('refresh_token', { path: '/' });
      }
    } catch {
      event.locals.user = null;
    }
  }

  const response = await resolve(event);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.delete('X-Powered-By');
  return response;
};
