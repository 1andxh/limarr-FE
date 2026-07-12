import DOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';
import { marked } from 'marked';

const window = new JSDOM('').window;
const purify = DOMPurify(window);

// Article documents conventionally open with a `# Title` line that duplicates
// the title already rendered by the page chrome — drop it so it isn't shown twice.
export function stripLeadingHeading(markdown: string): string {
  return markdown.replace(/^\s*#\s+.+\r?\n+/, '');
}

export async function markdownToSafeHtml(markdown: string): Promise<string> {
  const rawHtml = await marked(markdown);
  return purify.sanitize(rawHtml, {
    ALLOWED_TAGS: [
      'p',
      'h1',
      'h2',
      'h3',
      'h4',
      'blockquote',
      'ul',
      'ol',
      'li',
      'strong',
      'em',
      'a',
      'code',
      'pre',
      'br',
      'hr'
    ],
    ALLOWED_ATTR: ['href']
  });
}
