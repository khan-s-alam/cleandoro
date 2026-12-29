import { Marked } from 'marked';
import { parseFrontmatter } from './frontmatter.js';

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

/**
 * Vite plugin: turns `*.md` files into JS modules at build time.
 *   import post from './my-post.md'
 *   post.data      -> front-matter object
 *   post.html      -> rendered HTML (no Markdown parser shipped to the browser)
 *   post.headings  -> [{ id, text, depth }] for tables of contents
 *   post.wordCount -> used for reading time
 */
export default function markdownPlugin() {
  return {
    name: 'cleandoro-markdown',
    enforce: 'pre',
    transform(source, id) {
      if (!id.endsWith('.md')) return null;
      const { data, body } = parseFrontmatter(source);
      const headings = [];
      const marked = new Marked({
        gfm: true,
        renderer: {
          heading({ tokens, depth }) {
            const text = this.parser.parseInline(tokens);
            const idAttr = slugify(text);
            if (depth <= 3) headings.push({ id: idAttr, text: text.replace(/<[^>]+>/g, ''), depth });
            return `<h${depth} id="${idAttr}">${text}</h${depth}>\n`;
          },
          link({ href, title, tokens }) {
            const text = this.parser.parseInline(tokens);
            const external = /^https?:\/\//.test(href);
            const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
            const t = title ? ` title="${title}"` : '';
            return `<a href="${href}"${t}${attrs}>${text}</a>`;
          },
        },
      });
      let html = marked.parse(body);
      html = html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, '</table></div>');
      const wordCount = body.split(/\s+/).filter(Boolean).length;
      const code = `export default ${JSON.stringify({ data, html, headings, wordCount })};`;
      return { code, map: null };
    },
  };
}
