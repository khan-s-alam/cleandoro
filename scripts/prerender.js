/**
 * Build step 3 of 3 – runs on YOUR computer during `npm run build`.
 * Renders every route to a static HTML file inside dist/ so that:
 *   - Google and social networks see full content + meta tags without JavaScript
 *   - Hostinger can serve plain files (no Node.js needed on the server)
 * Also generates sitemap.xml, robots.txt and 404.html.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const { render, getStaticRoutes, site, isPlaceholderNumber } = await import(
  pathToFileURL(path.join(ssrDir, 'entry-server.js')).href
);

const siteUrl = site.siteUrl.replace(/\/+$/, '');

function writePage(url, outFile, { clientRender = false } = {}) {
  const { html, head } = render(url);
  let page = template.replace('<!--app-head-->', head).replace('<!--app-html-->', html);
  // The 404 page is served for many different URLs, so the browser re-renders
  // it for the actual URL instead of hydrating (avoids hydration mismatches).
  if (clientRender) page = page.replace('<div id="root">', '<div id="root" data-render="client">');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, page);
}

const routes = getStaticRoutes();
for (const route of routes) {
  const out = route.path === '/' ? path.join(distDir, 'index.html') : path.join(distDir, route.path, 'index.html');
  writePage(route.path, out);
  console.log(`  ✓ ${route.path}`);
}
writePage('/404', path.join(distDir, '404.html'), { clientRender: true });
console.log('  ✓ 404.html');

// sitemap.xml
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${siteUrl}${r.path === '/' ? '/' : r.path}</loc>
    <lastmod>${r.lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority.toFixed(1)}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap);

// robots.txt
fs.writeFileSync(
  path.join(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
);

fs.rmSync(ssrDir, { recursive: true, force: true });

console.log(`\nPre-rendered ${routes.length} pages + 404, sitemap.xml and robots.txt into dist/`);
if (isPlaceholderNumber) {
  console.warn('\n⚠  WhatsApp number is still the placeholder. Update src/data/whatsapp.json before going live.');
}
if (/cleandoro\.com/.test(siteUrl)) {
  console.warn(`⚠  siteUrl is "${siteUrl}". If your domain is different, update src/data/site.json and rebuild.`);
}
