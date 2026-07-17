export function initialsFromName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

// Monochrome identity: every avatar is the single brand accent, distinguished
// by initials rather than a per-person hue.
export function colorFromId(_id: string): string {
  return 'var(--accent)';
}
