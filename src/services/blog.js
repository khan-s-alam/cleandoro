import { readingTime, toISODate } from '../utils/format';

/**
 * Blog posts are Markdown files in src/content/blog.
 * The file name becomes the URL: my-new-post.md -> /blog/my-new-post
 * Front-matter fields: title, description, date, author, image, imageAlt,
 * category, tags, draft (true hides the post).
 */
const modules = import.meta.glob('../content/blog/*.md', { eager: true, import: 'default' });

const posts = Object.entries(modules)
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
      tags: Array.isArray(data.tags) ? data.tags : [],
      draft: data.draft === true,
      html,
      headings,
      readingTime: readingTime(wordCount),
    };
  })
  .filter((p) => !p.draft)
  .sort((a, b) => (a.date < b.date ? 1 : -1));

export const getPosts = () => posts;

export const getPostBySlug = (slug) => posts.find((p) => p.slug === slug) || null;

/** Related posts: same category / shared tags first, then most recent. */
export function getRelatedPosts(post, limit = 3) {
  return posts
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

export const getCategories = () => [...new Set(posts.map((p) => p.category))];
