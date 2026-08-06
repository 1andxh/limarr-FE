import { env } from '$env/dynamic/private';
import type { UserSummary } from '$lib/types';
import { apiFetch } from './client';
import { mockUser } from './mock';

async function fetchMe(accessToken: string, fetcher: typeof fetch): Promise<UserSummary> {
  const data = await apiFetch('/api/auth/me', { accessToken }, fetcher);
  return { id: data.id, email: data.email, name: data.username };
}

export async function login(email: string, password: string, fetcher = fetch) {
  if (env.USE_MOCKS !== 'false') {
    if (!email || password.length < 8) throw new Error('Invalid credentials');
    return { user: mockUser, refreshToken: 'mock-refresh-token' };
  }

  const data = await apiFetch(
    '/api/auth/login',
    { method: 'POST', body: JSON.stringify({ email, password }) },
    fetcher
  );
  const user = await fetchMe(data.access_token, fetcher);
  return { user, refreshToken: data.refresh_token as string };
}

export async function register(email: string, password: string, name: string, fetcher = fetch) {
  if (env.USE_MOCKS !== 'false') {
    return {
      status: 'verified' as const,
      user: { id: 'user-new', email, name },
      refreshToken: 'mock-refresh-token'
    };
  }

  await apiFetch(
    '/api/auth/signup',
    { method: 'POST', body: JSON.stringify({ username: name, email, password }) },
    fetcher
  );
  // The backend requires email verification before a new account can log in,
  // so signup can't be chained straight into a session the way mocks allow.
  return { status: 'needs-verification' as const };
}

export async function refreshSession(refreshToken: string, fetcher = fetch) {
  if (env.USE_MOCKS !== 'false') {
    if (!refreshToken) return null;
    return { user: mockUser, accessToken: 'mock-access-token' };
  }

  try {
    const data = await apiFetch(
      '/api/auth/refresh',
      { method: 'POST', body: JSON.stringify({ refresh_token: refreshToken }) },
      fetcher
    );
    const user = await fetchMe(data.access_token, fetcher);
    return { user, accessToken: data.access_token as string };
  } catch {
    return null;
  }
}
