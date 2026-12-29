# Architecture

## Goals

Simple, cheap, fast, SEO-friendly, easy to edit, and ready to grow, without any server-side runtime today.

## Stack

| Concern | Choice | Why |
| --- | --- | --- |
| UI | React 19 + JavaScript | Requested; component reuse |
| Build | Vite 8 | Fast builds, simple config |
| Styling | Tailwind CSS 4 (`@theme` tokens from the logo colours) | Consistent design system, tiny CSS |
| Routing | React Router 7 (BrowserRouter / StaticRouter) | Clean SEO URLs |
| Icons | lucide-react (+ Simple Icons paths for WhatsApp/social) | Professional, tree-shaken |
| Fonts | Plus Jakarta Sans (self-hosted via @fontsource) | Premium look, no Google Fonts request |
| Content | JSON + Markdown files | Editable without code, no CMS/database |
| SEO | Build-time pre-rendering + per-page meta + JSON-LD | Google sees full HTML on every URL |

## Folder structure

```
cleandoro/
├── index.html                 HTML template (<!--app-head--> / <!--app-html--> filled at build)
├── vite.config.js
├── plugins/
│   ├── markdown.js            Vite plugin: .md → { data, html, headings } at build time
│   └── frontmatter.js         tiny front-matter parser
├── scripts/
│   ├── prerender.js           renders every route to static HTML + sitemap.xml + robots.txt + 404.html
│   ├── preview.js             local server that behaves like Hostinger (.htaccess rules)
│   └── validate-content.js    checks JSON / blog files
├── public/                    copied as-is to dist/
│   ├── .htaccess              Apache rules for Hostinger
│   ├── images/{brand,services,blog}/
│   └── favicon / manifest
├── docs/
└── src/
    ├── main.jsx               browser entry (hydrates pre-rendered HTML)
    ├── entry-server.jsx       build-time render entry (never deployed)
    ├── App.jsx                route table
    ├── routes.js              list of static URLs (from services + posts) for prerender/sitemap
    ├── layouts/MainLayout.jsx header, footer, floating WhatsApp, skip-link
    ├── pages/                 Home, About, Services, ServiceDetail, Pricing, Blog, BlogPost,
    │                          Contact, Legal (privacy/terms), NotFound
    ├── components/
    │   ├── layout/            Header, Footer, Logo, FloatingWhatsApp, ScrollToTop
    │   ├── home/              Hero, ServicesPreview, WhyChoose, HowItWorks, Testimonials,
    │   │                      ServiceAreas, FaqSection, BlogPreview
    │   ├── services/          ServiceCard
    │   ├── blog/              BlogCard
    │   ├── seo/               Seo, HeadContext
    │   └── ui/                WhatsAppButton, Button, SectionHeading, Reveal, Breadcrumbs,
    │                          PageHeader, FaqList, CtaBanner, Icon, BrandIcon
    ├── services/              data access layer (the only code that reads content files)
    │   ├── catalog.js         pricing.json + services.json → service objects
    │   ├── blog.js            Markdown posts → sorted post objects, related posts
    │   ├── whatsapp.js        wa.me link builder + message templates
    │   └── legal.js
    ├── data/                  site, business, whatsapp, pricing, services, faqs, testimonials, content (JSON)
    ├── content/{blog,legal}/  Markdown
    ├── utils/                 format (₹, dates), seo (head + schema.org builders), url, cn
    └── styles/index.css       Tailwind theme + global styles
```

## Data flow

```
pricing.json ─┐
services.json ┴─► services/catalog.js ─► pages & components
*.md ─► plugins/markdown.js (build) ─► services/blog.js ─► Blog pages
whatsapp.json ─► services/whatsapp.js ─► every WhatsApp button
```

Pages never import JSON prices directly. They call the `services/` layer. That layer is the seam for future upgrades.

## SEO implementation

- **Pre-rendered HTML** for all 22+ URLs (content visible without JS).
- **Unique `<title>` + meta description** per page (`<Seo>` component), title template in `site.json`.
- **Canonical URLs**, **Open Graph** + **Twitter** cards, `robots` meta (404 is `noindex`).
- **JSON-LD structured data**: `LocalBusiness` (every page), `WebSite`, `OfferCatalog`, `Service` + `Offer` (INR), `FAQPage`, `BlogPosting`, `Blog`, `BreadcrumbList`. Sample reviews are deliberately **not** marked up.
- **sitemap.xml** and **robots.txt** generated on every build from the real content.
- Semantic HTML (`header/nav/main/article/aside/footer`, one `h1` per page, breadcrumbs, `<time>`), alt text on all images, accessible FAQ (`<details>`), skip link, focus styles, reduced-motion support.
- Clean URLs without trailing slashes, HTTPS redirect and real 404 status via `.htaccess`.

## Performance

- ~118 KB gzipped JS, ~11 KB gzipped CSS, self-hosted variable font.
- Hashed assets cached for 1 year; HTML always revalidated.
- Images lazy-loaded below the fold with explicit dimensions (no layout shift).

## Future upgrade path (not implemented on purpose)

| Future need | How to add it without a rewrite |
| --- | --- |
| Admin dashboard / dynamic pricing | Move `pricing.json` behind an API; change `services/catalog.js` to fetch it. Pages stay the same. |
| Blog CMS | Use a headless CMS (e.g. Decap/Strapi/Sanity) that outputs Markdown/JSON at build time, or swap `services/blog.js` to fetch from its API. |
| Online booking | Add a `/book` route + form posting to a booking API; WhatsApp buttons can remain as a fallback. |
| Payments | Add Razorpay/Stripe checkout on the booking flow (needs a small backend for order creation/webhooks). |
| Customer management / backend APIs | Separate backend (Node, Java/Spring, etc.) on a VPS or serverless; this frontend calls it via `fetch`. |
| Hosting upgrade | The same `dist/` works on Netlify, Vercel, Cloudflare Pages or a VPS if ever needed. |
