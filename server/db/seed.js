import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { marked } from 'marked';
import slugify from 'slugify';
import { parseFrontmatter } from '../../plugins/frontmatter.js';
import pool from './pool.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..');
const blogDir = path.join(rootDir, 'src', 'content', 'blog');

const toSlug = (text) =>
  slugify(String(text || ''), { lower: true, strict: true, trim: true }) || 'item';

const stripTags = (html = '') =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const DEFAULT_SUBCATEGORIES = {
  'home-cleaning': [
    { name: 'Checklists', description: 'Step-by-step cleaning checklists for every room.' },
    { name: 'Seasonal Cleaning', description: 'Festive and seasonal home refresh plans.' },
  ],
  'bathroom-cleaning': [
    { name: 'Stain Removal', description: 'Remove hard water stains, soap scum, and grout dirt.' },
    { name: 'Maintenance', description: 'Keep bathrooms fresh between deep cleans.' },
  ],
  'kitchen-cleaning': [
    { name: 'Hygiene Tips', description: 'Daily and weekly kitchen hygiene routines.' },
    { name: 'Grease & Chimney', description: 'Tackling stubborn oil and backsplash buildup.' },
  ],
  'sofa-cleaning': [
    { name: 'Fabric Care', description: 'Everyday upholstery and sofa maintenance guides.' },
  ],
  'water-tank': [
    { name: 'Maintenance', description: 'Water tank safety and cleaning schedules.' },
  ],
};

function guessSubcategory(categorySlug, slug) {
  if (slug.includes('checklist')) return 'Checklists';
  if (slug.includes('festive')) return 'Seasonal Cleaning';
  if (slug.includes('stain')) return 'Stain Removal';
  if (slug.includes('hygiene')) return 'Hygiene Tips';
  if (slug.includes('sofa')) return 'Fabric Care';
  if (slug.includes('water-tank')) return 'Maintenance';
  const list = DEFAULT_SUBCATEGORIES[categorySlug];
  return list?.[0]?.name || null;
}

async function seedAdmin() {
  const name = process.env.ADMIN_NAME || 'CleanDoro Admin';
  const email = (process.env.ADMIN_EMAIL || 'admin@cleandoro.com').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

  const [existing] = await pool.execute('SELECT id FROM admins WHERE email = ?', [email]);
  if (existing.length > 0) {
    console.log(`Admin already exists: ${email} (id=${existing[0].id})`);
    return existing[0].id;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [result] = await pool.execute(
    'INSERT INTO admins (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)',
    [name, email, passwordHash, 'admin'],
  );
  console.log(`Created admin user: ${email} (id=${result.insertId})`);
  return result.insertId;
}

async function ensureCategory(name, sortOrder = 0) {
  const slug = toSlug(name);
  const [existing] = await pool.execute('SELECT id FROM blog_categories WHERE slug = ?', [slug]);
  if (existing.length > 0) return { id: existing[0].id, slug };

  const [result] = await pool.execute(
    'INSERT INTO blog_categories (name, slug, description, sort_order, is_active) VALUES (?, ?, ?, ?, 1)',
    [name, slug, `Articles and guides about ${name.toLowerCase()}.`, sortOrder],
  );
  console.log(`Created category: ${name}`);
  return { id: result.insertId, slug };
}

async function ensureSubcategory(categoryId, name, description = '', sortOrder = 0) {
  const slug = toSlug(name);
  const [existing] = await pool.execute(
    'SELECT id FROM blog_subcategories WHERE category_id = ? AND slug = ?',
    [categoryId, slug],
  );
  if (existing.length > 0) return existing[0].id;

  const [result] = await pool.execute(
    'INSERT INTO blog_subcategories (category_id, name, slug, description, sort_order, is_active) VALUES (?, ?, ?, ?, ?, 1)',
    [categoryId, name, slug, description || `${name} guides and tips.`, sortOrder],
  );
  console.log(`Created subcategory: ${name} (category_id=${categoryId})`);
  return result.insertId;
}

async function seedPosts(adminId) {
  const files = fs.readdirSync(blogDir).filter((f) => f.endsWith('.md')).sort();
  let inserted = 0;
  let skipped = 0;
  let categoryOrder = 1;

  for (const file of files) {
    const slug = file.replace(/\.md$/, '');
    const raw = fs.readFileSync(path.join(blogDir, file), 'utf8');
    const { data, body } = parseFrontmatter(raw);

    const [existing] = await pool.execute('SELECT id FROM blog_posts WHERE slug = ?', [slug]);
    if (existing.length > 0) {
      skipped += 1;
      continue;
    }

    const categoryName = data.category || 'Cleaning Tips';
    const category = await ensureCategory(categoryName, categoryOrder);
    categoryOrder += 1;

    const presets = DEFAULT_SUBCATEGORIES[category.slug] || [];
    let subOrder = 1;
    for (const preset of presets) {
      await ensureSubcategory(category.id, preset.name, preset.description, subOrder);
      subOrder += 1;
    }

    const subName = guessSubcategory(category.slug, slug);
    const subcategoryId = subName
      ? await ensureSubcategory(category.id, subName, '', 1)
      : null;

    const contentHtml = marked.parse(body, { gfm: true });
    const plainText = stripTags(contentHtml);
    const wordCount = plainText ? plainText.split(/\s+/).length : 0;
    const readingTime = Math.max(1, Math.round(wordCount / 200));
    const tags = Array.isArray(data.tags) ? data.tags : [];
    const publishedDate = data.date ? `${data.date} 09:00:00` : null;
    const status = data.draft === true ? 'draft' : 'published';
    const isFeatured = slug === 'deep-cleaning-checklist-for-indian-homes' ? 1 : 0;

    await pool.execute(
      `INSERT INTO blog_posts (
        category_id, subcategory_id, title, slug, excerpt, content_html,
        featured_image, featured_image_alt, author_name, tags,
        status, is_featured, published_at, reading_time, word_count,
        seo_title, seo_description, seo_keywords, og_image,
        created_by, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        category.id,
        subcategoryId,
        data.title || slug,
        slug,
        data.description || '',
        contentHtml,
        data.image || '/images/brand/og-default.jpg',
        data.imageAlt || data.title || '',
        data.author || 'CleanDoro Team',
        JSON.stringify(tags),
        status,
        isFeatured,
        publishedDate,
        readingTime,
        wordCount,
        data.title || slug,
        data.description || '',
        tags.join(', '),
        data.image && !String(data.image).endsWith('.svg') ? data.image : null,
        adminId,
        adminId,
      ],
    );
    inserted += 1;
    console.log(`Imported post: ${slug}`);
  }

  console.log(`Seed complete. Inserted: ${inserted}, Skipped (already existed): ${skipped}.`);
}

async function run() {
  try {
    const adminId = await seedAdmin();
    await seedPosts(adminId);
  } finally {
    await pool.end();
  }
}

run().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});

