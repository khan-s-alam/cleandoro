import { Router } from 'express';
import pool from '../db/pool.js';
import { parseTags, processHeadings, wrapTableOverflow } from '../utils/content.js';

const router = Router();

const PUBLISHED_CONDITION = `(p.status = 'published' OR (p.status = 'scheduled' AND p.scheduled_at IS NOT NULL AND p.scheduled_at <= NOW()))`;

function mapPublicPost(row, { includeContent = false } = {}) {
  const tags = parseTags(row.tags);
  const dateValue = row.published_at || row.scheduled_at || row.created_at;
  const isoDate = dateValue ? new Date(dateValue).toISOString().slice(0, 10) : '1970-01-01';
  const updatedDate = row.updated_at ? new Date(row.updated_at).toISOString().slice(0, 10) : isoDate;

  const base = {
    id: row.id,
    slug: row.slug,
    path: `/blog/${row.slug}`,
    title: row.title,
    description: row.excerpt || '',
    excerpt: row.excerpt || '',
    date: isoDate,
    updated: updatedDate,
    publishedAt: row.published_at || row.scheduled_at || row.created_at,
    author: row.author_name || 'CleanDoro Team',
    image: row.featured_image || '/images/brand/og-default.jpg',
    imageAlt: row.featured_image_alt || row.title || '',
    category: row.category_name || 'Cleaning Tips',
    categorySlug: row.category_slug || '',
    subcategory: row.subcategory_name || null,
    subcategorySlug: row.subcategory_slug || null,
    tags,
    isFeatured: Boolean(row.is_featured),
    readingTime: Number(row.reading_time || 1),
    wordCount: Number(row.word_count || 0),
    viewsCount: Number(row.views_count || 0),
    seo: {
      title: row.seo_title || row.title,
      description: row.seo_description || row.excerpt || '',
      keywords: row.seo_keywords || tags.join(', '),
      canonicalUrl: row.canonical_url || '',
      ogImage: row.og_image || '',
      noindex: Boolean(row.noindex),
    },
  };

  if (includeContent) {
    const withTables = wrapTableOverflow(row.content_html || '');
    const { html, headings } = processHeadings(withTables);
    base.html = html;
    base.headings = headings;
  }

  return base;
}

router.get('/categories', async (_req, res, next) => {
  try {
    const [categories] = await pool.execute(
      `SELECT
        c.id, c.name, c.slug, c.description, c.sort_order,
        COUNT(DISTINCT p.id) AS post_count
      FROM blog_categories c
      LEFT JOIN blog_posts p
        ON p.category_id = c.id AND ${PUBLISHED_CONDITION}
      WHERE c.is_active = 1
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.name ASC`,
    );

    const [subcategories] = await pool.execute(
      `SELECT
        s.id, s.category_id, s.name, s.slug, s.description, s.sort_order,
        COUNT(DISTINCT p.id) AS post_count
      FROM blog_subcategories s
      LEFT JOIN blog_posts p
        ON p.subcategory_id = s.id AND ${PUBLISHED_CONDITION}
      WHERE s.is_active = 1
      GROUP BY s.id
      ORDER BY s.sort_order ASC, s.name ASC`,
    );

    const subByCat = new Map();
    for (const s of subcategories) {
      const list = subByCat.get(s.category_id) || [];
      list.push({
        id: s.id,
        categoryId: s.category_id,
        name: s.name,
        slug: s.slug,
        description: s.description || '',
        postCount: Number(s.post_count || 0),
      });
      subByCat.set(s.category_id, list);
    }

    res.json({
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description || '',
        postCount: Number(c.post_count || 0),
        subcategories: subByCat.get(c.id) || [],
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/posts', async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
    const offset = (page - 1) * limit;
    const category = String(req.query.category || '').trim();
    const subcategory = String(req.query.subcategory || '').trim();
    const tag = String(req.query.tag || '').trim();
    const q = String(req.query.q || '').trim();
    const featured = req.query.featured;

    const where = [PUBLISHED_CONDITION];
    const params = [];

    if (category) {
      where.push('c.slug = ?');
      params.push(category);
    }
    if (subcategory) {
      where.push('s.slug = ?');
      params.push(subcategory);
    }
    if (tag) {
      where.push('JSON_SEARCH(LOWER(CAST(p.tags AS CHAR)), "one", LOWER(?)) IS NOT NULL');
      params.push(tag);
    }
    if (q) {
      where.push('(p.title LIKE ? OR p.excerpt LIKE ? OR c.name LIKE ? OR COALESCE(s.name, "") LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    if (featured === '1' || featured === 'true') {
      where.push('p.is_featured = 1');
    }

    const whereSql = where.join(' AND ');

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total
       FROM blog_posts p
       JOIN blog_categories c ON c.id = p.category_id
       LEFT JOIN blog_subcategories s ON s.id = p.subcategory_id
       WHERE ${whereSql}`,
      params,
    );

    const [rows] = await pool.execute(
      `SELECT
        p.id, p.title, p.slug, p.excerpt, p.featured_image, p.featured_image_alt,
        p.author_name, p.tags, p.status, p.is_featured, p.published_at, p.scheduled_at,
        p.reading_time, p.word_count, p.views_count, p.seo_title, p.seo_description,
        p.seo_keywords, p.canonical_url, p.og_image, p.noindex, p.created_at, p.updated_at,
        c.name AS category_name, c.slug AS category_slug,
        s.name AS subcategory_name, s.slug AS subcategory_slug
       FROM blog_posts p
       JOIN blog_categories c ON c.id = p.category_id
       LEFT JOIN blog_subcategories s ON s.id = p.subcategory_id
       WHERE ${whereSql}
       ORDER BY p.is_featured DESC, COALESCE(p.published_at, p.scheduled_at, p.created_at) DESC, p.id DESC
       LIMIT ${limit} OFFSET ${offset}`,
      params,
    );

    res.json({
      posts: rows.map((row) => mapPublicPost(row)),
      pagination: {
        page,
        limit,
        total: Number(total || 0),
        totalPages: Math.max(1, Math.ceil(Number(total || 0) / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/posts/:slug', async (req, res, next) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const [rows] = await pool.execute(
      `SELECT
        p.*,
        c.name AS category_name, c.slug AS category_slug,
        s.name AS subcategory_name, s.slug AS subcategory_slug
       FROM blog_posts p
       JOIN blog_categories c ON c.id = p.category_id
       LEFT JOIN blog_subcategories s ON s.id = p.subcategory_id
       WHERE p.slug = ? AND ${PUBLISHED_CONDITION}
       LIMIT 1`,
      [slug],
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Article not found.' });
    }

    const row = rows[0];
    await pool.execute('UPDATE blog_posts SET views_count = views_count + 1 WHERE id = ?', [row.id]);
    row.views_count = Number(row.views_count || 0) + 1;

    const post = mapPublicPost(row, { includeContent: true });

    const [relatedRows] = await pool.execute(
      `SELECT
        p.id, p.title, p.slug, p.excerpt, p.featured_image, p.featured_image_alt,
        p.author_name, p.tags, p.status, p.is_featured, p.published_at, p.scheduled_at,
        p.reading_time, p.word_count, p.views_count, p.seo_title, p.seo_description,
        p.seo_keywords, p.canonical_url, p.og_image, p.noindex, p.created_at, p.updated_at,
        c.name AS category_name, c.slug AS category_slug,
        s.name AS subcategory_name, s.slug AS subcategory_slug
       FROM blog_posts p
       JOIN blog_categories c ON c.id = p.category_id
       LEFT JOIN blog_subcategories s ON s.id = p.subcategory_id
       WHERE p.id <> ? AND ${PUBLISHED_CONDITION}
       ORDER BY
         (p.category_id = ?) DESC,
         (p.subcategory_id IS NOT NULL AND p.subcategory_id = ?) DESC,
         COALESCE(p.published_at, p.scheduled_at, p.created_at) DESC
       LIMIT 6`,
      [row.id, row.category_id, row.subcategory_id || 0],
    );

    const related = relatedRows
      .map((r) => {
        const mapped = mapPublicPost(r);
        const sharedTags = mapped.tags.filter((t) => post.tags.includes(t)).length;
        const score =
          (r.category_id === row.category_id ? 3 : 0) +
          (row.subcategory_id && r.subcategory_id === row.subcategory_id ? 2 : 0) +
          sharedTags;
        return { post: mapped, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.post);

    res.json({ post, related });
  } catch (err) {
    next(err);
  }
});

export default router;

