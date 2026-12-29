import { getServices } from './services/catalog';
import { getPosts } from './services/blog';
import { legalPages } from './services/legal';

/**
 * Every URL that should exist as a pre-rendered HTML file and appear in
 * sitemap.xml. Service and blog URLs are generated from content files,
 * so new services/posts are picked up automatically on the next build.
 */
export function getStaticRoutes() {
  const today = new Date().toISOString().slice(0, 10);
  const posts = getPosts();
  const latestPost = posts[0]?.date || today;
  return [
    { path: '/', changefreq: 'weekly', priority: 1.0, lastmod: today },
    { path: '/services', changefreq: 'weekly', priority: 0.9, lastmod: today },
    ...getServices().map((s) => ({ path: s.path, changefreq: 'monthly', priority: 0.8, lastmod: today })),
    { path: '/pricing', changefreq: 'weekly', priority: 0.9, lastmod: today },
    { path: '/about', changefreq: 'monthly', priority: 0.6, lastmod: today },
    { path: '/blog', changefreq: 'weekly', priority: 0.7, lastmod: latestPost },
    ...posts.map((p) => ({ path: p.path, changefreq: 'monthly', priority: 0.6, lastmod: p.updated || p.date })),
    { path: '/contact', changefreq: 'monthly', priority: 0.7, lastmod: today },
    { path: '/privacy-policy', changefreq: 'yearly', priority: 0.2, lastmod: legalPages.privacy.data.updated || today },
    { path: '/terms-and-conditions', changefreq: 'yearly', priority: 0.2, lastmod: legalPages.terms.data.updated || today },
  ];
}
