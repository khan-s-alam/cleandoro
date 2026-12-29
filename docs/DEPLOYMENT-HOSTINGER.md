# Deploying CleanDoro to Hostinger Premium Shared Hosting

The website is a **static site**: after `npm run build`, the `dist/` folder contains plain HTML, CSS, JS and images.
Hostinger's Apache web server serves these files directly. **No Node.js, PHP or database is needed on the server.**

## How it works on shared hosting

```
Your computer                                   Hostinger (public_html)
─────────────                                   ───────────────────────
npm run build                                   index.html             → /
  1. vite build      (client bundle)            services/index.html    → /services
  2. vite build --ssr (temporary)        ──►    services/sofa-cleaning/index.html
  3. prerender: every page → real HTML          blog/<post>/index.html
     + sitemap.xml, robots.txt, 404.html        assets/*.js, *.css (cache-forever, hashed)
                                                .htaccess  (HTTPS, clean URLs, 404, caching)
```

- Every page is a real HTML file with its own title, meta tags and structured data, which is ideal for Google.
- The JavaScript then “hydrates” the page so navigation is instant.
- `.htaccess` maps clean URLs (`/pricing`) to `pricing/index.html`, forces HTTPS, sends real 404s, enables gzip and browser caching.

## One-time setup

1. **Domain** – In hPanel, connect your domain to the hosting plan (Websites → Add website / Domains).
2. **SSL** – hPanel → Security → SSL → install the free SSL certificate for your domain (and `www`). Wait until it shows *Active*.
3. **Update config** on your computer:
   - `src/data/site.json` → `"siteUrl": "https://www.yourdomain.com"` (exact form you want: with or without `www`)
   - `src/data/whatsapp.json` → real `phoneNumber`
   - `src/data/business.json` → real details

## Every deployment

```bash
npm install        # first time only
npm run validate
npm run build
npm run preview    # optional: check http://localhost:4173
```

### Option A – File Manager (simplest)

1. On your computer, open the `dist` folder, select **everything inside it** (including the hidden `.htaccess` file) and compress it to `dist.zip`.
   - macOS: show hidden files with `Cmd + Shift + .` ; Windows: View → Show → Hidden items.
2. hPanel → **Files → File Manager** → open `public_html`.
3. Delete the old website files (first deploy: delete Hostinger's default `default.php` / `index.php` if present).
4. **Upload** `dist.zip` → right-click → **Extract** into `public_html` → delete the zip.
5. Check that `public_html` directly contains `index.html`, `.htaccess`, `assets/`, `services/`, `blog/` … (not a nested `dist/` folder).

### Option B – FTP (FileZilla)

hPanel → Files → FTP Accounts gives host, username, password. Connect with FileZilla, open `public_html` on the right, and upload the **contents** of `dist/`. Enable *Server → Force showing hidden files* so `.htaccess` is uploaded.

### Option C – Git (optional, later)

hPanel → Advanced → Git can pull a repository into `public_html`. Because Hostinger shared hosting can't run `npm run build`, you would commit the built `dist/` output to a separate branch. Option A/B is simpler for now.

## After going live

1. Visit `https://yourdomain.com`, `/services`, a service page, `/blog`, a blog post, and a wrong URL like `/xyz` (should show the 404 page).
2. Click a few WhatsApp buttons on mobile and desktop and check the number + message.
3. Open `https://yourdomain.com/sitemap.xml` and `/robots.txt`.
4. **Google Search Console** (search.google.com/search-console) → add your domain → submit `https://yourdomain.com/sitemap.xml`.
5. **Google Business Profile** – create/verify your listing with the same name, phone and area as `business.json` (very important for local SEO). Add its URL to `googleBusinessProfileUrl`/social links.
6. Test structured data with Google's Rich Results Test (search.google.com/test/rich-results).
7. Test speed with PageSpeed Insights (pagespeed.web.dev).

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `/services` shows 404 but `/` works | `.htaccess` was not uploaded. Enable hidden files and upload it to `public_html`. |
| Old version still showing | Hard refresh (Ctrl/Cmd + Shift + R). hPanel → Performance → clear cache / CDN cache if enabled. |
| Redirect loop after enabling HTTPS | In `.htaccess` comment out the two “Force HTTPS” lines and use hPanel → Security → SSL → *Force HTTPS* instead. |
| Site is in a sub-folder (`domain.com/site/`) | Set `base: '/site/'` in `vite.config.js`, update `siteUrl`, update `.htaccess` `RewriteBase` and the `ErrorDocument` path, rebuild. |
| WhatsApp opens wrong number | Fix `phoneNumber` in `src/data/whatsapp.json`, rebuild, re-upload. |
| Want `www` always | Uncomment the “force www” lines in `public/.htaccess` and make `siteUrl` use `www`. |
