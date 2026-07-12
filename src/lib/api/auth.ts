import { env } from '$env/dynamic/private';
import type { UserSummary } from '$lib/types';
import { mockUser } from './mock';

export async function login(email: string, password: string, fetcher = fetch) {
  if (env.USE_MOCKS !== 'false') {
    if (!email || password.length < 8) throw new Error('Invalid credentials');
    return { user: mockUser, refreshToken: 'mock-refresh-token' };
  }

  const res = await fetcher(`${env.API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) throw new Error('Invalid credentials');
  const data = await res.json();
  return { user: data.user as UserSummary, refreshToken: data.refresh_token as string };
}

export async function register(email: string, password: string, name: string, fetcher = fetch) {
  if (env.USE_MOCKS !== 'false') {
    return { user: { id: 'user-new', email, name }, refreshToken: 'mock-refresh-token' };
  }

  const res = await fetcher(`${env.API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name })
  });
  if (!res.ok) throw new Error('Could not register');
  const data = await res.json();
  return { user: data.user as UserSummary, refreshToken: data.refresh_token as string };
}

export async function refreshSession(refreshToken: string, fetcher = fetch) {
  if (env.USE_MOCKS !== 'false') {
    if (!refreshToken) return null;
    return { user: mockUser, accessToken: 'mock-access-token' };
  }

  const res = await fetcher(`${env.API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { Cookie: `refresh_token=${refreshToken}` }
  });
  if (!res.ok) return null;
  const data = await res.json();
  return { user: data.user as UserSummary, accessToken: data.access_token as string };
}
