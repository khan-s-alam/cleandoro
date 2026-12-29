# CleanDoro – Website

Professional, SEO-ready website for **CleanDoro Cleaning Services**.
Static React + Vite + Tailwind CSS site. WhatsApp is the only enquiry / booking channel.
No backend, no database, no login, so it runs on **Hostinger Premium Shared Hosting** as plain files.

| Doc | What's inside |
| --- | --- |
| [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md) | Change prices, add/disable services, update WhatsApp number, publish blogs, edit business info |
| [docs/DEPLOYMENT-HOSTINGER.md](docs/DEPLOYMENT-HOSTINGER.md) | Step-by-step deployment to Hostinger + go-live checklist |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How it works, folder structure, SEO approach, future upgrade path |

## Quick start

Requires **Node.js 20.19+ or 22.12+** on your computer (not on the server).

```bash
npm install          # once
npm run dev          # local development at http://localhost:5173
npm run validate     # check JSON / blog files for mistakes
npm run build        # production build -> dist/
npm run preview      # test dist/ locally exactly like Hostinger serves it
```

Upload the **contents** of `dist/` into `public_html` on Hostinger. Done.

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
