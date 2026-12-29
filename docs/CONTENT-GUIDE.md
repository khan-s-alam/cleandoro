# Content Guide – everyday edits without touching React code

All editable content lives in two places:

```
src/data/            ← JSON configuration (prices, services, WhatsApp, business info, FAQs, copy)
src/content/blog/    ← blog posts (one Markdown file per post)
src/content/legal/   ← privacy policy and terms (Markdown)
public/images/       ← images (services, blog, brand)
```

After any change: `npm run validate` → `npm run build` → upload `dist/` (see DEPLOYMENT-HOSTINGER.md).

> JSON tips: keep the double quotes, separate items with commas, no comma after the last item.
> Numbers (prices) have **no quotes and no ₹ symbol**. `npm run validate` catches most mistakes.

---

## 1. Change a price

Edit **`src/data/pricing.json`**. This is the single source of truth for all prices; nothing is hardcoded in components.

```json
{
  "id": "bathroom-cleaning",
  "name": "Bathroom Cleaning",
  "startingPrice": 549,                 ← change this
  "priceUnit": "per bathroom",
  "description": "Professional bathroom cleaning service",
  "isActive": true,
  "variants": [
    { "label": "1 Bathroom", "price": 549 },
    { "label": "2 Bathrooms", "price": 949 }
  ]
}
```

The new price automatically appears on the home page, services page, service detail page, pricing page, page titles ("From ₹549"), Google structured data and the hero "Services from" badge (lowest active price).

| Field | Meaning |
| --- | --- |
| `id` | URL of the service: `/services/bathroom-cleaning`. Lowercase-with-dashes. Don't change it after launch (breaks Google links). |
| `name` | Display name, also used in the WhatsApp message |
| `startingPrice` | Number in ₹ |
| `priceUnit` | Optional small text after the price (“per visit”, “for 3 seats”) |
| `description` | One-liner on the pricing page |
| `isActive` | `false` hides the service everywhere (menus, pages, sitemap) |
| `isPopular` | Optional `true` shows a “Most popular” badge |
| `variants` | Optional price table (e.g. 1 BHK / 2 BHK). Use `[]` for none. |

The **order** of items in `pricing.json` is the order shown on the website.

## 2. Disable / enable a service

Set `"isActive": false` in `pricing.json`. Rebuild. The service disappears from all pages, the footer and sitemap; its URL returns a 404 page.

## 3. Add a new service

1. Add an entry to **`src/data/pricing.json`** (new unique `id`, e.g. `"carpet-cleaning"`).
2. Add the details to **`src/data/services.json`** with the **same `id`**:

```json
{
  "id": "carpet-cleaning",
  "icon": "Sparkles",
  "image": "/images/services/carpet-cleaning.jpg",
  "imageAlt": "Carpet being cleaned by CleanDoro",
  "shortDescription": "Shown on service cards (1–2 sentences).",
  "overview": "Longer paragraph for the service page.",
  "includes": ["Item 1", "Item 2"],
  "idealFor": ["Homes with pets"],
  "duration": "1 – 2 hours",
  "faqs": [{ "question": "…?", "answer": "…" }],
  "whatsappMessage": ""
}
```

3. Put the image in `public/images/services/` (JPG/WebP, about 1200×800 px, under 200 KB).
4. Build. The page `/services/carpet-cleaning` is created automatically and added to the sitemap.

`icon` names available: `House`, `Sparkles`, `Bath`, `CookingPot`, `Sofa`, `Building2`, `Droplets`, `SprayCan`, `ShieldCheck`, `Leaf` and others listed in `src/components/ui/Icon.jsx` (add new Lucide icons there).
If you skip step 2, the service still works with basic details.

## 4. Update the WhatsApp number and messages

Edit **`src/data/whatsapp.json`**:

```json
{
  "phoneNumber": "919812345678",
  "defaultMessage": "Hello CleanDoro, I would like to know more about your cleaning services.",
  "serviceMessageTemplate": "Hello CleanDoro, I am interested in your {service} service. Please share more details and pricing.",
  "pricingMessageTemplate": "…",
  "contactMessageTemplate": "…",
  "floatingButton": { "enabled": true, "label": "Chat on WhatsApp", "message": "…" }
}
```

- `phoneNumber`: country code + number, **digits only** (India = `91` + 10-digit number). No `+`, spaces or dashes.
- `{service}` is replaced by the service name, so every service gets its own pre-filled message.
- To give one service a fully custom message, set `whatsappMessage` for it in `services.json`.
- Messages are URL-encoded automatically; any text, emoji or line break is safe.
- Links use `https://wa.me/…`, which opens the WhatsApp app on phones and WhatsApp Web/Desktop on computers.

## 5. Publish a blog post

1. Create a new file in **`src/content/blog/`**. The file name becomes the URL:
   `monsoon-cleaning-tips.md` → `https://yourdomain.com/blog/monsoon-cleaning-tips`
2. Start it with this header (front-matter), then write the article in Markdown:

```markdown
---
title: Monsoon Cleaning Tips for a Fresh, Damp-Free Home
description: One or two sentences for Google results and social sharing (120–160 characters).
date: 2027-01-15
author: CleanDoro Team
image: /images/blog/monsoon-cleaning.jpg
imageAlt: Clean living room on a rainy day
category: Home Cleaning
tags: [monsoon, damp, home care]
---

Intro paragraph…

## A section heading

- bullet point
- another point

> A highlighted tip.
```

3. Add the featured image to `public/images/blog/` (about 1200×800 px).
4. `npm run build` and upload. The post appears on the blog list (newest first), gets related articles, a table of contents, SEO tags, structured data and a sitemap entry automatically.

Optional fields: `updated: 2027-02-01` (last modified date) and `draft: true` (hidden until you remove it).
Markdown basics: `## Heading`, `**bold**`, `[link text](/services/deep-home-cleaning)`, `- list`, `1. numbered`, `> quote`, tables.

To edit or remove a post, edit or delete its `.md` file. (Avoid renaming published posts; it changes the URL.)

## 6. Business info, service areas, hours, social links

**`src/data/business.json`** – phone, email, address, opening hours, service city + areas, social profile URLs (empty = hidden). Used in the footer, contact page and Google “LocalBusiness” data.

## 7. Homepage / About copy, FAQs, reviews

- `src/data/content.json` – hero headline, “Why choose us”, “How it works”, About page story/mission/values, pricing notes.
- `src/data/faqs.json` – FAQ list (also published as FAQ structured data).
- `src/data/testimonials.json` – reviews. Sample ones have `"isSample": true` and show a “Sample” label. Replace with genuine reviews and set `"isSample": false`. Never publish invented reviews as real.

## 8. Site URL, titles and navigation

**`src/data/site.json`** – `siteUrl` (used for canonical URLs, sitemap, social cards), default title/description, title template, navigation menu.

## 9. Images

| Location | Purpose |
| --- | --- |
| `public/images/brand/logo.webp` / `logo.png` | Header/footer logo |
| `public/images/brand/og-default.jpg` | Default image when shared on WhatsApp/Facebook (1200×630) |
| `public/images/services/` | Service images (paths set in `services.json`) |
| `public/images/blog/` | Blog featured images (paths set in each post) |
| `public/favicon.*`, `apple-touch-icon.png` | Browser icons |

The current service/blog images are branded illustrations. Real photos of your team at work will build more trust; just replace the file path in JSON. Use JPG or WebP and compress (e.g. squoosh.app).
