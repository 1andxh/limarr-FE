export function safeRedirectPath(value: string | null, fallback = '/app'): string {
  if (!value) return fallback;
  return value.startsWith('/') && !value.startsWith('//') ? value : fallback;
}
