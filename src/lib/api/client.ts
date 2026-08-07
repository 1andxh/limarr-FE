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

// Some per-document reads reject with an ApiError for documents in certain
// states (e.g. archived) — that's an expected outcome, not a failure, so
// callers that just need a list can fall back to empty instead of crashing.
export function orEmptyOnApiError<T>(promise: Promise<T[]>): Promise<T[]> {
  return promise.catch((err) => {
    if (err instanceof ApiError) return [];
    throw err;
  });
}
