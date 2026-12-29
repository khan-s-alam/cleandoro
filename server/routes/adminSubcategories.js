import { Router } from 'express';
import pool from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { makeSlug } from '../utils/content.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const categoryId = Number.parseInt(req.query.categoryId, 10) || null;
    const where = categoryId ? 'WHERE s.category_id = ?' : '';
    const params = categoryId ? [categoryId] : [];

    const [rows] = await pool.execute(
      `SELECT
        s.*,
        c.name AS category_name,
        c.slug AS category_slug,
        COUNT(DISTINCT p.id) AS post_count
      FROM blog_subcategories s
      JOIN blog_categories c ON c.id = s.category_id
      LEFT JOIN blog_posts p ON p.subcategory_id = s.id
      ${where}
      GROUP BY s.id
      ORDER BY c.sort_order ASC, c.name ASC, s.sort_order ASC, s.name ASC`,
      params,
    );

    res.json({
      subcategories: rows.map((r) => ({
        ...r,
        is_active: Boolean(r.is_active),
        post_count: Number(r.post_count || 0),
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const categoryId = Number.parseInt(req.body?.category_id, 10);
    const name = String(req.body?.name || '').trim();
    if (!categoryId) return res.status(400).json({ error: 'Parent category is required.' });
    if (!name) return res.status(400).json({ error: 'Subcategory name is required.' });

    const slug = makeSlug(req.body?.slug || name, 'subcategory');
    const description = String(req.body?.description || '').trim() || null;
    const sortOrder = Number.parseInt(req.body?.sort_order, 10) || 0;
    const isActive = req.body?.is_active === false || req.body?.is_active === 0 ? 0 : 1;

    const [cat] = await pool.execute('SELECT id FROM blog_categories WHERE id = ?', [categoryId]);
    if (!cat.length) return res.status(400).json({ error: 'Selected parent category does not exist.' });

    const [result] = await pool.execute(
      'INSERT INTO blog_subcategories (category_id, name, slug, description, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?)',
      [categoryId, name, slug, description, sortOrder, isActive],
    );

    const [created] = await pool.execute(
      `SELECT s.*, c.name AS category_name
       FROM blog_subcategories s
       JOIN blog_categories c ON c.id = s.category_id
       WHERE s.id = ?`,
      [result.insertId],
    );

    res.status(201).json({ subcategory: { ...created[0], is_active: Boolean(created[0].is_active) } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A subcategory with that slug already exists in this category.' });
    }
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: 'Invalid subcategory id.' });

    const [existing] = await pool.execute('SELECT * FROM blog_subcategories WHERE id = ?', [id]);
    if (!existing.length) return res.status(404).json({ error: 'Subcategory not found.' });

    const categoryId = req.body?.category_id !== undefined
      ? Number.parseInt(req.body.category_id, 10)
      : existing[0].category_id;
    const name = String(req.body?.name ?? existing[0].name).trim();
    if (!categoryId) return res.status(400).json({ error: 'Parent category is required.' });
    if (!name) return res.status(400).json({ error: 'Subcategory name is required.' });

    const slug = makeSlug(req.body?.slug || name, 'subcategory');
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
      'UPDATE blog_subcategories SET category_id = ?, name = ?, slug = ?, description = ?, sort_order = ?, is_active = ? WHERE id = ?',
      [categoryId, name, slug, description, sortOrder, isActive, id],
    );

    const [updated] = await pool.execute(
      `SELECT s.*, c.name AS category_name
       FROM blog_subcategories s
       JOIN blog_categories c ON c.id = s.category_id
       WHERE s.id = ?`,
      [id],
    );

    res.json({ subcategory: { ...updated[0], is_active: Boolean(updated[0].is_active) } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A subcategory with that slug already exists in this category.' });
    }
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: 'Invalid subcategory id.' });

    const [result] = await pool.execute('DELETE FROM blog_subcategories WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Subcategory not found.' });

    res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;

