import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import pool from './db/pool.js';
import { uploadDir } from './middleware/upload.js';
import authRoutes from './routes/auth.js';
import publicBlogRoutes from './routes/publicBlog.js';
import adminDashboardRoutes from './routes/adminDashboard.js';
import adminCategoriesRoutes from './routes/adminCategories.js';
import adminSubcategoriesRoutes from './routes/adminSubcategories.js';
import adminPostsRoutes from './routes/adminPosts.js';
import { requireAuth } from './middleware/auth.js';
import { uploadImage } from './middleware/upload.js';

const app = express();
const port = Number(process.env.API_PORT || 3001);
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);
app.use(
  cors({
    origin: clientOrigin.split(',').map((s) => s.trim()),
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

app.use('/uploads/blog', express.static(uploadDir));

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'error', db: 'disconnected', message: err.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/blog', publicBlogRoutes);
app.use('/api/admin', adminDashboardRoutes);
app.use('/api/admin/categories', adminCategoriesRoutes);
app.use('/api/admin/subcategories', adminSubcategoriesRoutes);
app.use('/api/admin/posts', adminPostsRoutes);
app.post('/api/admin/uploads/image', requireAuth, uploadImage.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please select an image file to upload.' });
  }
  return res.status(201).json({
    url: `/uploads/blog/${req.file.filename}`,
    filename: req.file.filename,
    size: req.file.size,
  });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Image must be 5 MB or smaller.' });
  }
  console.error('[API Error]', err);
  const status = err.status || (err.message?.includes('Only JPG') ? 400 : 500);
  return res.status(status).json({
    error: status >= 500 ? 'Internal server error.' : err.message,
  });
});

app.listen(port, () => {
  console.log(`CleanDoro API listening on http://localhost:${port}`);
});
