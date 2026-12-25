import DOMPurify from 'dompurify';

const purify = DOMPurify();

const ALLOWED_TAGS = [
  'p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'strong', 'em', 'b', 'i',
  'a', 'img', 'figure', 'figcaption', 'br', 'hr', 'span', 'div', 'table', 'thead',
  'tbody', 'tr', 'th', 'td', 'video', 'source',
];

const ALLOWED_ATTR = [
  'href', 'src', 'alt', 'title', 'target', 'rel', 'class', 'colspan', 'rowspan', 'type',
];

export function sanitizeArticleHtml(html: string): string {
  return purify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
  });
}
