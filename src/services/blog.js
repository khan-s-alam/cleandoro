import { apiRequest } from './api';
import { readingTime, toISODate } from '../utils/format';

/**
 * Static Markdown posts remain only as a fallback for build-time prerendering
 * when the live API/MySQL server is not running. In the browser, blog pages
 * fetch live data from `/api/blog/*`.
 */
const modules = import.meta.glob('../content/blog/*.md', { eager: true, import: 'default' });

const staticPosts = Object.entries(modules)
  .map(([file, mod]) => {
    const slug = file.split('/').pop().replace(/\.md$/, '');
    const { data, html, headings, wordCount } = mod;
    return {
      slug,
      path: `/blog/${slug}`,
      title: data.title || slug,
      description: data.description || '',
      date: toISODate(data.date) || '1970-01-01',
      updated: toISODate(data.updated || data.date),
      author: data.author || 'CleanDoro Team',
      image: data.image || '/images/brand/og-default.jpg',
      imageAlt: data.imageAlt || data.title || '',
      category: data.category || 'Cleaning Tips',
      categorySlug: String(data.category || 'cleaning-tips').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      subcategory: null,
      subcategorySlug: null,
      tags: Array.isArray(data.tags) ? data.tags : [],
      draft: data.draft === true,
      html,
      headings,
      readingTime: readingTime(wordCount),
    };
  })
  .filter((p) => !p.draft)
  .sort((a, b) => (a.date < b.date ? 1 : -1));

export const getPosts = () => staticPosts;

export const getPostBySlug = (slug) => staticPosts.find((p) => p.slug === slug) || null;

export function getRelatedPosts(post, limit = 3) {
  return staticPosts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      post: p,
      score:
        (p.category === post.category ? 3 : 0) + p.tags.filter((t) => post.tags.includes(t)).length,
    }))
    .sort((a, b) => b.score - a.score || (a.post.date < b.post.date ? 1 : -1))
    .slice(0, limit)
    .map((x) => x.post);
}

export const getCategories = () => [...new Set(staticPosts.map((p) => p.category))];

/* ---------------- Live API functions (MySQL backend) ---------------- */

export async function fetchBlogCategories() {
  const data = await apiRequest('/api/blog/categories');
  return data.categories || [];
}

export async function fetchBlogPosts({ category = '', subcategory = '', q = '', tag = '', page = 1, limit = 12 } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (category) params.set('category', category);
  if (subcategory) params.set('subcategory', subcategory);
  if (q) params.set('q', q);
  if (tag) params.set('tag', tag);
  return apiRequest(`/api/blog/posts?${params.toString()}`);
}

export async function fetchBlogPostBySlug(slug) {
  return apiRequest(`/api/blog/posts/${encodeURIComponent(slug)}`);
}
