import { Router } from 'express';
import pool from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/stats', async (_req, res, next) => {
  try {
    const [[postStats]] = await pool.execute(
      `SELECT
        COUNT(*) AS total_posts,
        SUM(status = 'published') AS published_posts,
        SUM(status = 'draft') AS draft_posts,
        SUM(status = 'scheduled') AS scheduled_posts,
        SUM(status = 'archived') AS archived_posts,
        SUM(is_featured = 1) AS featured_posts,
        COALESCE(SUM(views_count), 0) AS total_views
      FROM blog_posts`,
    );

    const [[catStats]] = await pool.execute('SELECT COUNT(*) AS total_categories FROM blog_categories');
    const [[subStats]] = await pool.execute('SELECT COUNT(*) AS total_subcategories FROM blog_subcategories');

    const [recentPosts] = await pool.execute(
      `SELECT
        p.id, p.title, p.slug, p.status, p.is_featured, p.views_count,
        p.published_at, p.updated_at, p.reading_time,
        c.name AS category_name,
        s.name AS subcategory_name
      FROM blog_posts p
      JOIN blog_categories c ON c.id = p.category_id
      LEFT JOIN blog_subcategories s ON s.id = p.subcategory_id
      ORDER BY p.updated_at DESC
      LIMIT 6`,
    );

    res.json({
      stats: {
        totalPosts: Number(postStats.total_posts || 0),
        publishedPosts: Number(postStats.published_posts || 0),
        draftPosts: Number(postStats.draft_posts || 0),
        scheduledPosts: Number(postStats.scheduled_posts || 0),
        archivedPosts: Number(postStats.archived_posts || 0),
        featuredPosts: Number(postStats.featured_posts || 0),
        totalViews: Number(postStats.total_views || 0),
        totalCategories: Number(catStats.total_categories || 0),
        totalSubcategories: Number(subStats.total_subcategories || 0),
      },
      recentPosts,
    });
  } catch (err) {
    next(err);
  }
});

export default router;

