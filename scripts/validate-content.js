/**
 * `npm run validate` – quick sanity check of the JSON content files
 * before building. Catches common editing mistakes (typos, missing ids,
 * invalid prices) with friendly messages.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = (f) => path.join(root, 'src', 'data', f);
const errors = [];
const warnings = [];

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(data(file), 'utf8'));
  } catch (e) {
    errors.push(`${file}: invalid JSON – ${e.message}`);
    return null;
  }
}

const pricing = readJson('pricing.json');
const services = readJson('services.json');
const whatsapp = readJson('whatsapp.json');
const site = readJson('site.json');
readJson('business.json');
readJson('faqs.json');
readJson('testimonials.json');
readJson('content.json');

if (Array.isArray(pricing)) {
  const ids = new Set();
  pricing.forEach((p, i) => {
    const where = `pricing.json item #${i + 1} (${p.id || 'no id'})`;
    if (!p.id || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) errors.push(`${where}: "id" must be lowercase words separated by dashes, e.g. "sofa-cleaning"`);
    if (ids.has(p.id)) errors.push(`${where}: duplicate id`);
    ids.add(p.id);
    if (!p.name) errors.push(`${where}: missing "name"`);
    if (typeof p.startingPrice !== 'number' || p.startingPrice < 0) errors.push(`${where}: "startingPrice" must be a number without quotes or ₹, e.g. 499`);
    (p.variants || []).forEach((v) => {
      if (typeof v.price !== 'number') errors.push(`${where}: variant "${v.label}" price must be a number`);
    });
    if (Array.isArray(services) && !services.find((s) => s.id === p.id)) warnings.push(`${where}: no matching entry in services.json (page will use basic details only)`);
  });
}
if (whatsapp && !/^\d{10,15}$/.test(String(whatsapp.phoneNumber))) errors.push('whatsapp.json: "phoneNumber" must be digits only with country code, e.g. 919812345678');
if (whatsapp && /^910+$/.test(String(whatsapp.phoneNumber))) warnings.push('whatsapp.json: phoneNumber is still the placeholder');
if (site && !/^https:\/\//.test(site.siteUrl)) warnings.push('site.json: siteUrl should start with https://');

const blogDir = path.join(root, 'src', 'content', 'blog');
for (const file of fs.readdirSync(blogDir).filter((f) => f.endsWith('.md'))) {
  const src = fs.readFileSync(path.join(blogDir, file), 'utf8');
  if (!/^---\r?\n[\s\S]*?\r?\n---/.test(src)) errors.push(`blog/${file}: missing front-matter block (--- ... ---)`);
  for (const key of ['title', 'description', 'date']) {
    if (!new RegExp(`^${key}:`, 'm').test(src)) errors.push(`blog/${file}: missing "${key}"`);
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(file)) errors.push(`blog/${file}: file name should be lowercase-with-dashes.md (it becomes the URL)`);
}

warnings.forEach((w) => console.warn(`⚠  ${w}`));
errors.forEach((e) => console.error(`✗  ${e}`));
if (errors.length) {
  console.error(`\n${errors.length} error(s) found. Fix them before building.`);
  process.exit(1);
}
console.log('✓ Content looks good.');
