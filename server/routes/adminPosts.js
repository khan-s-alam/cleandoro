import { Router } from 'express';
import pool from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import {
  computeReadingStats,
  makeSlug,
  parseTags,
  sanitizeBlogHtml,
  toMysqlDatetime,
} from '../utils/content.js';

const router = Router();
router.use(requireAuth);

const VALID_STATUSES = new Set(['draft', 'published', 'scheduled', 'archived']);

function mapAdminPost(row) {
  return {
    ...row,
    tags: parseTags(row.tags),
    is_featured: Boolean(row.is_featured),
    noindex: Boolean(row.noindex),
    reading_time: Number(row.reading_time || 1),
    word_count: Number(row.word_count || 0),
    views_count: Number(row.views_count || 0),
    content_json:
      typeof row.content_json === 'string'
        ? (() => {
            try {
              return JSON.parse(row.content_json);
            } catch {
              return null;
            }
          })()
        : row.content_json || null,
  };
}

router.post('/uploads/image', uploadImage.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please select an image file to upload.' });
  }
  const url = `/uploads/blog/${req.file.filename}`;
  return res.status(201).json({
    url,
    filename: req.file.filename,
    size: req.file.size,
  });
});

router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;
    const q = String(req.query.q || '').trim();
    const status = String(req.query.status || '').trim();
    const categoryId = Number.parseInt(req.query.categoryId, 10) || null;
    const subcategoryId = Number.parseInt(req.query.subcategoryId, 10) || null;
    const featured = req.query.featured;

    const where = [];
    const params = [];

    if (q) {
      where.push('(p.title LIKE ? OR p.slug LIKE ? OR p.excerpt LIKE ? OR p.author_name LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    if (status && VALID_STATUSES.has(status)) {
      where.push('p.status = ?');
      params.push(status);
    }
    if (categoryId) {
      where.push('p.category_id = ?');
      params.push(categoryId);
    }
    if (subcategoryId) {
      where.push('p.subcategory_id = ?');
      params.push(subcategoryId);
    }
    if (featured === '1' || featured === 'true') {
      where.push('p.is_featured = 1');
    } else if (featured === '0' || featured === 'false') {
      where.push('p.is_featured = 0');
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM blog_posts p ${whereSql}`,
      params,
    );

    const [rows] = await pool.execute(
      `SELECT
        p.id, p.category_id, p.subcategory_id, p.title, p.slug, p.excerpt,
        p.featured_image, p.featured_image_alt, p.author_name, p.tags,
        p.status, p.is_featured, p.published_at, p.scheduled_at,
        p.reading_time, p.word_count, p.views_count, p.noindex,
        p.created_at, p.updated_at,
        c.name AS category_name, c.slug AS category_slug,
        s.name AS subcategory_name, s.slug AS subcategory_slug
      FROM blog_posts p
      JOIN blog_categories c ON c.id = p.category_id
      LEFT JOIN blog_subcategories s ON s.id = p.subcategory_id
      ${whereSql}
      ORDER BY p.updated_at DESC, p.id DESC
      LIMIT ${limit} OFFSET ${offset}`,
      params,
    );

    res.json({
      posts: rows.map(mapAdminPost),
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

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: 'Invalid post id.' });

    const [rows] = await pool.execute(
      `SELECT
        p.*,
        c.name AS category_name,
        s.name AS subcategory_name
      FROM blog_posts p
      JOIN blog_categories c ON c.id = p.category_id
      LEFT JOIN blog_subcategories s ON s.id = p.subcategory_id
      WHERE p.id = ?
      LIMIT 1`,
      [id],
    );

    if (!rows.length) return res.status(404).json({ error: 'Post not found.' });
    res.json({ post: mapAdminPost(rows[0]) });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const categoryId = Number.parseInt(body.category_id, 10);
    const subcategoryId = body.subcategory_id ? Number.parseInt(body.subcategory_id, 10) : null;

    if (!title) return res.status(400).json({ error: 'Title is required.' });
    if (!categoryId) return res.status(400).json({ error: 'Category is required.' });

    const slug = makeSlug(body.slug || title, 'post');
    const status = VALID_STATUSES.has(body.status) ? body.status : 'draft';
    const contentHtml = sanitizeBlogHtml(body.content_html || '');
    const contentJson = body.content_json ? JSON.stringify(body.content_json) : null;
    const { wordCount, readingTime } = computeReadingStats(contentHtml);
    const tags = parseTags(body.tags);

    let publishedAt = toMysqlDatetime(body.published_at);
    let scheduledAt = toMysqlDatetime(body.scheduled_at);
    if (status === 'published' && !publishedAt) {
      publishedAt = toMysqlDatetime(new Date());
    }
    if (status === 'scheduled' && !scheduledAt) {
      return res.status(400).json({ error: 'Scheduled date & time is required for scheduled posts.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO blog_posts (
        category_id, subcategory_id, title, slug, excerpt, content_html, content_json,
        featured_image, featured_image_alt, author_name, tags,
        status, is_featured, published_at, scheduled_at,
        reading_time, word_count,
        seo_title, seo_description, seo_keywords, canonical_url, og_image, noindex,
        created_by, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        categoryId,
        subcategoryId,
        title,
        slug,
        String(body.excerpt || '').trim() || null,
        contentHtml,
        contentJson,
        String(body.featured_image || '').trim() || null,
        String(body.featured_image_alt || '').trim() || null,
        String(body.author_name || 'CleanDoro Team').trim(),
        JSON.stringify(tags),
        status,
        body.is_featured ? 1 : 0,
        publishedAt,
        scheduledAt,
        readingTime,
        wordCount,
        String(body.seo_title || '').trim() || null,
        String(body.seo_description || '').trim() || null,
        String(body.seo_keywords || '').trim() || null,
        String(body.canonical_url || '').trim() || null,
        String(body.og_image || '').trim() || null,
        body.noindex ? 1 : 0,
        req.admin.id,
        req.admin.id,
      ],
    );

    const [created] = await pool.execute('SELECT * FROM blog_posts WHERE id = ?', [result.insertId]);
    res.status(201).json({ post: mapAdminPost(created[0]) });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A blog post with that slug already exists.' });
    }
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: 'Invalid post id.' });

    const [existingRows] = await pool.execute('SELECT * FROM blog_posts WHERE id = ?', [id]);
    if (!existingRows.length) return res.status(404).json({ error: 'Post not found.' });
    const existing = existingRows[0];

    const body = req.body || {};
    const title = String(body.title ?? existing.title).trim();
    const categoryId = body.category_id !== undefined ? Number.parseInt(body.category_id, 10) : existing.category_id;
    const subcategoryId = body.subcategory_id !== undefined
      ? (body.subcategory_id ? Number.parseInt(body.subcategory_id, 10) : null)
      : existing.subcategory_id;

    if (!title) return res.status(400).json({ error: 'Title is required.' });
    if (!categoryId) return res.status(400).json({ error: 'Category is required.' });

    const slug = makeSlug(body.slug || title, 'post');
    const status = body.status && VALID_STATUSES.has(body.status) ? body.status : existing.status;
    const contentHtml = body.content_html !== undefined
      ? sanitizeBlogHtml(body.content_html)
      : existing.content_html;
    const contentJson = body.content_json !== undefined
      ? (body.content_json ? JSON.stringify(body.content_json) : null)
      : (existing.content_json ? (typeof existing.content_json === 'string' ? existing.content_json : JSON.stringify(existing.content_json)) : null);
    const { wordCount, readingTime } = computeReadingStats(contentHtml);
    const tags = body.tags !== undefined ? parseTags(body.tags) : parseTags(existing.tags);

    let publishedAt = body.published_at !== undefined
      ? toMysqlDatetime(body.published_at)
      : toMysqlDatetime(existing.published_at);
    const scheduledAt = body.scheduled_at !== undefined
      ? toMysqlDatetime(body.scheduled_at)
      : toMysqlDatetime(existing.scheduled_at);

    if (status === 'published' && !publishedAt) {
      publishedAt = toMysqlDatetime(new Date());
    }
    if (status === 'scheduled' && !scheduledAt) {
      return res.status(400).json({ error: 'Scheduled date & time is required for scheduled posts.' });
    }

    await pool.execute(
      `UPDATE blog_posts SET
        category_id = ?, subcategory_id = ?, title = ?, slug = ?, excerpt = ?,
        content_html = ?, content_json = ?, featured_image = ?, featured_image_alt = ?,
        author_name = ?, tags = ?, status = ?, is_featured = ?,
        published_at = ?, scheduled_at = ?, reading_time = ?, word_count = ?,
        seo_title = ?, seo_description = ?, seo_keywords = ?, canonical_url = ?,
        og_image = ?, noindex = ?, updated_by = ?
      WHERE id = ?`,
      [
        categoryId,
        subcategoryId,
        title,
        slug,
        body.excerpt !== undefined ? (String(body.excerpt).trim() || null) : existing.excerpt,
        contentHtml,
        contentJson,
        body.featured_image !== undefined ? (String(body.featured_image).trim() || null) : existing.featured_image,
        body.featured_image_alt !== undefined ? (String(body.featured_image_alt).trim() || null) : existing.featured_image_alt,
        body.author_name !== undefined ? (String(body.author_name).trim() || 'CleanDoro Team') : existing.author_name,
        JSON.stringify(tags),
        status,
        body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : existing.is_featured,
        publishedAt,
        scheduledAt,
        readingTime,
        wordCount,
        body.seo_title !== undefined ? (String(body.seo_title).trim() || null) : existing.seo_title,
        body.seo_description !== undefined ? (String(body.seo_description).trim() || null) : existing.seo_description,
        body.seo_keywords !== undefined ? (String(body.seo_keywords).trim() || null) : existing.seo_keywords,
        body.canonical_url !== undefined ? (String(body.canonical_url).trim() || null) : existing.canonical_url,
        body.og_image !== undefined ? (String(body.og_image).trim() || null) : existing.og_image,
        body.noindex !== undefined ? (body.noindex ? 1 : 0) : existing.noindex,
        req.admin.id,
        id,
      ],
    );

    const [updated] = await pool.execute('SELECT * FROM blog_posts WHERE id = ?', [id]);
    res.json({ post: mapAdminPost(updated[0]) });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A blog post with that slug already exists.' });
    }
    return next(err);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    const status = String(req.body?.status || '').trim();
    if (!id || !VALID_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Valid post id and status are required.' });
    }

    const [result] = await pool.execute(
      `UPDATE blog_posts
       SET status = ?,
           published_at = CASE WHEN ? = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END,
           updated_by = ?
       WHERE id = ?`,
      [status, status, req.admin.id, id],
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Post not found.' });

    res.json({ ok: true, status });
  } catch (err) {
    return next(err);
  }
});

router.post('/bulk', async (req, res, next) => {
  try {
    const action = String(req.body?.action || '').trim();
    const ids = Array.isArray(req.body?.ids)
      ? req.body.ids.map((x) => Number.parseInt(x, 10)).filter((x) => Number.isInteger(x) && x > 0)
      : [];

    if (!ids.length) return res.status(400).json({ error: 'Select at least one post.' });
    const placeholders = ids.map(() => '?').join(',');

    if (action === 'delete') {
      await pool.execute(`DELETE FROM blog_posts WHERE id IN (${placeholders})`, ids);
      return res.json({ ok: true, affected: ids.length });
    }

    if (VALID_STATUSES.has(action)) {
      await pool.execute(
        `UPDATE blog_posts
         SET status = ?,
             published_at = CASE WHEN ? = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END,
             updated_by = ?
         WHERE id IN (${placeholders})`,
        [action, action, req.admin.id, ...ids],
      );
      return res.json({ ok: true, affected: ids.length });
    }

    return res.status(400).json({ error: 'Unsupported bulk action.' });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: 'Invalid post id.' });

    const [result] = await pool.execute('DELETE FROM blog_posts WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Post not found.' });
    res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;

