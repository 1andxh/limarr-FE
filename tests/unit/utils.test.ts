import { describe, expect, it } from 'vitest';
import { colorFromId, initialsFromName } from '../../src/lib/utils/avatar';
import { markdownToSafeHtml } from '../../src/lib/utils/markdown';
import { safeRedirectPath } from '../../src/lib/utils/redirect';
import { estimateReadTime, relativeTime } from '../../src/lib/utils/time';

describe('avatar helpers', () => {
  it('derives initials from a display name', () => {
    expect(initialsFromName('Tunde Mensah')).toBe('TM');
    expect(initialsFromName('Amara')).toBe('A');
  });

  it('returns a stable palette color', () => {
    expect(colorFromId('user-amara')).toBe(colorFromId('user-amara'));
  });
});

describe('time helpers', () => {
  it('formats relative time and estimated reading time', () => {
    expect(relativeTime('2026-07-03T11:00:00.000Z', new Date('2026-07-03T12:00:00.000Z'))).toBe(
      '1 hour ago'
    );
    expect(estimateReadTime(226)).toBe('2 min read');
  });
});

describe('redirect safety', () => {
  it('allows only same-origin relative redirects', () => {
    expect(safeRedirectPath('/app/doc')).toBe('/app/doc');
    expect(safeRedirectPath('//evil.test')).toBe('/app');
    expect(safeRedirectPath('https://evil.test')).toBe('/app');
  });
});

describe('markdown sanitization', () => {
  it('strips unsafe HTML while preserving markdown output', async () => {
    const html = await markdownToSafeHtml('# Hello\n\n<script>alert(1)</script>\n\n[Link](/read)');
    expect(html).toContain('<h1>Hello</h1>');
    expect(html).toContain('href="/read"');
    expect(html).not.toContain('<script>');
  });
});
