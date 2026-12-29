# CleanDoro – Website

Professional, SEO-ready website for **CleanDoro Cleaning Services**.
React + Vite + Tailwind CSS frontend with a **Node.js + Express + MySQL Blog Management System** (admin login, categories, subcategories, TipTap rich editor, SEO options). WhatsApp is the enquiry / booking channel for services.

| Doc | What's inside |
| --- | --- |
| [docs/BLOG-CMS-SETUP.md](docs/BLOG-CMS-SETUP.md) | **Local & production server setup** for React + Express API + MySQL + Blog Admin |
| [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md) | Change prices, add/disable services, update WhatsApp number, edit business info |
| [docs/DEPLOYMENT-HOSTINGER.md](docs/DEPLOYMENT-HOSTINGER.md) | Static-only deployment guide (legacy) + go-live checklist |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How it works, folder structure, SEO approach |

## Quick start

Requires **Node.js 20.19+ or 22.12+** and **MySQL** (e.g., XAMPP).

```bash
npm install          # once
npm run db:setup     # once: creates MySQL DB, tables, admin user & imports static blogs
npm run dev:all      # starts Express API (:3001) + React/Vite (:5173) together
npm run validate     # check JSON / content files for mistakes
npm run build        # production frontend build -> dist/
npm run preview      # test dist/ locally
```

> **Note:** Running only `npm run dev` starts just the React frontend and will show `502` / `ECONNREFUSED` on `/api/*` unless `npm run dev:api` is also running. Use `npm run dev:all` to start both. See [docs/BLOG-CMS-SETUP.md](docs/BLOG-CMS-SETUP.md) for full local and server deployment instructions (Nginx + PM2 + MySQL).

## Before going live (must do)

1. `src/data/whatsapp.json` → set your real WhatsApp number (`phoneNumber`, digits only, e.g. `919812345678`).
2. `src/data/site.json` → set `siteUrl` to your real domain.
3. `src/data/business.json` → phone, email, address, city, service areas, social links.
4. `src/data/pricing.json` → confirm your real prices (current prices are examples).
5. `src/data/testimonials.json` → replace sample reviews with real ones (or remove them).
6. Replace illustration images in `public/images/services/` and `public/images/blog/` with real photos when available.
7. Review `src/content/legal/*.md` (privacy policy & terms) – ideally with a legal advisor.

## Tech

React 19 · Vite 8 · Tailwind CSS 4 · React Router 7 · Lucide icons · Markdown blog (compiled at build time) · build-time pre-rendering for SEO.
