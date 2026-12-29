import sanitizeHtml from 'sanitize-html';
import slugify from 'slugify';

export function makeSlug(text, fallback = 'item') {
  return (
    slugify(String(text || ''), {
      lower: true,
      strict: true,
      trim: true,
    }) || fallback
  );
}

export function sanitizeBlogHtml(dirty = '') {
  return sanitizeHtml(dirty, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      'img',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'u',
      's',
      'span',
      'figure',
      'figcaption',
      'table',
      'thead',
      'tbody',
      'tfoot',
      'tr',
      'th',
      'td',
      'hr',
      'pre',
      'code',
      'blockquote',
      'div',
    ]),
    allowedAttributes: {
      '*': ['class', 'id', 'style'],
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      th: ['colspan', 'rowspan', 'scope'],
      td: ['colspan', 'rowspan'],
      code: ['class'],
    },
    allowedStyles: {
      '*': {
        'text-align': [/^left$/, /^right$/, /^center$/, /^justify$/],
      },
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const next = { ...attribs };
        if (next.target === '_blank') {
          next.rel = 'noopener noreferrer';
        }
        return { tagName, attribs: next };
      },
    },
  });
}

export function stripHtml(html = '') {
  return String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function computeReadingStats(html = '') {
  const text = stripHtml(html);
  const wordCount = text ? text.split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.round(wordCount / 200));
  return { wordCount, readingTime };
}

/**
 * Adds stable `id` attributes to h2/h3 headings if missing and returns
 * the enriched HTML plus a headings list for Table of Contents rendering.
 */
export function processHeadings(html = '') {
  const headings = [];
  const usedIds = new Map();

  const processedHtml = String(html).replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (full, depthStr, attrs, inner) => {
      const depth = Number(depthStr);
      const text = stripHtml(inner);
      if (!text) return full;

      const existingId = /\bid=["']([^"']+)["']/i.exec(attrs);
      let id = existingId ? existingId[1] : makeSlug(text, 'section');

      const count = usedIds.get(id) || 0;
      usedIds.set(id, count + 1);
      if (count > 0) id = `${id}-${count + 1}`;

      headings.push({ depth, id, text });

      if (existingId) {
        return `<h${depth}${attrs.replace(/\bid=["'][^"']+["']/i, `id="${id}"`)}>${inner}</h${depth}>`;
      }
      return `<h${depth}${attrs} id="${id}">${inner}</h${depth}>`;
    },
  );

  return { html: processedHtml, headings };
}

export function parseTags(raw) {
  if (Array.isArray(raw)) {
    return [...new Set(raw.map((t) => String(t).trim()).filter(Boolean))];
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return parseTags(parsed);
      } catch {
        // fall through to comma split
      }
    }
    return [...new Set(trimmed.split(',').map((t) => t.trim()).filter(Boolean))];
  }
  return [];
}

export function toMysqlDatetime(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

export function wrapTableOverflow(html = '') {
  return String(html).replace(
    /<table\b[^>]*>[\s\S]*?<\/table>/gi,
    (tableHtml) => `<div class="table-wrap">${tableHtml}</div>`,
  );
}

