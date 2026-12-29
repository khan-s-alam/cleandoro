import { Router } from 'express';
import pool from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { makeSlug } from '../utils/content.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT
        c.*,
        COUNT(DISTINCT p.id) AS post_count,
        COUNT(DISTINCT s.id) AS subcategory_count
      FROM blog_categories c
      LEFT JOIN blog_posts p ON p.category_id = c.id
      LEFT JOIN blog_subcategories s ON s.category_id = c.id
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.name ASC`,
    );

    res.json({
      categories: rows.map((r) => ({
        ...r,
        is_active: Boolean(r.is_active),
        post_count: Number(r.post_count || 0),
        subcategory_count: Number(r.subcategory_count || 0),
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Category name is required.' });

    const slug = makeSlug(req.body?.slug || name, 'category');
    const description = String(req.body?.description || '').trim() || null;
    const sortOrder = Number.parseInt(req.body?.sort_order, 10) || 0;
    const isActive = req.body?.is_active === false || req.body?.is_active === 0 ? 0 : 1;

    const [result] = await pool.execute(
      'INSERT INTO blog_categories (name, slug, description, sort_order, is_active) VALUES (?, ?, ?, ?, ?)',
      [name, slug, description, sortOrder, isActive],
    );

    const [created] = await pool.execute('SELECT * FROM blog_categories WHERE id = ?', [result.insertId]);
    res.status(201).json({ category: { ...created[0], is_active: Boolean(created[0].is_active) } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A category with that slug already exists.' });
    }
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: 'Invalid category id.' });

    const [existing] = await pool.execute('SELECT * FROM blog_categories WHERE id = ?', [id]);
    if (!existing.length) return res.status(404).json({ error: 'Category not found.' });

    const name = String(req.body?.name ?? existing[0].name).trim();
    if (!name) return res.status(400).json({ error: 'Category name is required.' });

    const slug = makeSlug(req.body?.slug || name, 'category');
    const description = req.body?.description !== undefined
      ? (String(req.body.description).trim() || null)
      : existing[0].description;
    const sortOrder = req.body?.sort_order !== undefined
      ? Number.parseInt(req.body.sort_order, 10) || 0
      : existing[0].sort_order;
    const isActive = req.body?.is_active !== undefined
      ? (req.body.is_active ? 1 : 0)
      : existing[0].is_active;

    await pool.execute(
      'UPDATE blog_categories SET name = ?, slug = ?, description = ?, sort_order = ?, is_active = ? WHERE id = ?',
      [name, slug, description, sortOrder, isActive, id],
    );

    const [updated] = await pool.execute('SELECT * FROM blog_categories WHERE id = ?', [id]);
    res.json({ category: { ...updated[0], is_active: Boolean(updated[0].is_active) } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A category with that slug already exists.' });
    }
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: 'Invalid category id.' });

    const [[{ postCount }]] = await pool.execute(
      'SELECT COUNT(*) AS postCount FROM blog_posts WHERE category_id = ?',
      [id],
    );
    if (postCount > 0) {
      return res.status(409).json({
        error: `Cannot delete category because ${postCount} blog post(s) use it. Move or delete those posts first.`,
      });
    }

    const [[{ subCount }]] = await pool.execute(
      'SELECT COUNT(*) AS subCount FROM blog_subcategories WHERE category_id = ?',
      [id],
    );
    if (subCount > 0) {
      return res.status(409).json({
        error: `Cannot delete category because it has ${subCount} subcategory(ies). Delete them first.`,
      });
    }

    const [result] = await pool.execute('DELETE FROM blog_categories WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Category not found.' });

    res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;

