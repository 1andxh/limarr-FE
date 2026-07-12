const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

export function relativeTime(value: string, now = new Date()): string {
  const then = new Date(value);
  const seconds = Math.round((then.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(seconds);

  if (abs < 60) return rtf.format(seconds, 'second');
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), 'minute');
  if (abs < 86_400) return rtf.format(Math.round(seconds / 3600), 'hour');
  if (abs < 2_592_000) return rtf.format(Math.round(seconds / 86_400), 'day');
  return rtf.format(Math.round(seconds / 2_592_000), 'month');
}

export function estimateReadTime(words: number): string {
  const minutes = Math.max(1, Math.ceil(words / 225));
  return `${minutes} min read`;
}
