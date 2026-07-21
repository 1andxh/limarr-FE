import { env } from '$env/dynamic/private';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch(
  path: string,
  options: RequestInit & { accessToken?: string } = {},
  fetcher: typeof fetch = fetch
) {
  const { accessToken, headers, ...rest } = options;

  const res = await fetcher(`${env.API_BASE}${path}`, {
    ...rest,
    headers: {
      ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers
    }
  });

  if (!res.ok) {
    throw new ApiError(res.status, `Request to ${path} failed with status ${res.status}`);
  }

  if (res.status === 204) return undefined;

  return res.json();
}
