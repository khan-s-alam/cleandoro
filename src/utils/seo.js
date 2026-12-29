import site from '../data/site.json';
import business from '../data/business.json';
import { absoluteUrl } from './url';

/** Resolve all head values for a page. Shared by browser + prerender. */
export function buildHead({ title, description, path = '/', image, type = 'website', noindex = false, schema = [], publishedTime, modifiedTime }) {
  const fullTitle = title ? site.titleTemplate.replace('%s', title) : site.defaultTitle;
  return {
    title: fullTitle,
    description: description || site.defaultDescription,
    canonical: absoluteUrl(path),
    image: absoluteUrl(image || site.defaultOgImage),
    type,
    noindex,
    publishedTime,
    modifiedTime,
    schema: [organizationSchema(), ...[].concat(schema).filter(Boolean)],
  };
}

const escapeHtml = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Serialise head data to HTML (used by the prerender script). */
export function headToHtml(head) {
  const tags = [
    `<title>${escapeHtml(head.title)}</title>`,
    `<meta name="description" content="${escapeHtml(head.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(head.canonical)}" />`,
    `<meta name="robots" content="${head.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
    `<meta property="og:site_name" content="${escapeHtml(site.siteName)}" />`,
    `<meta property="og:locale" content="${site.locale}" />`,
    `<meta property="og:type" content="${head.type}" />`,
    `<meta property="og:title" content="${escapeHtml(head.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(head.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(head.canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(head.image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(head.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(head.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(head.image)}" />`,
  ];
  if (head.publishedTime) tags.push(`<meta property="article:published_time" content="${head.publishedTime}" />`);
  if (head.modifiedTime) tags.push(`<meta property="article:modified_time" content="${head.modifiedTime}" />`);
  const json = JSON.stringify(head.schema.length === 1 ? head.schema[0] : { '@context': 'https://schema.org', '@graph': head.schema.map(stripContext) })
    .replace(/</g, '\\u003c');
  tags.push(`<script type="application/ld+json" data-seo="schema">${json}</script>`);
  return tags.join('\n    ');
}

const stripContext = ({ '@context': _ctx, ...rest }) => rest;

/* ---------------- Structured data builders (schema.org) ---------------- */

const businessId = `${absoluteUrl('/')}#business`;

export function organizationSchema() {
  const { address, geo, social, openingHours } = business;
  const sameAs = Object.values(social || {}).filter(Boolean);
  const schema = {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'HomeAndConstructionBusiness'],
    '@id': businessId,
    name: business.name,
    legalName: business.legalName,
    description: site.defaultDescription,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/images/brand/logo.png'),
    image: absoluteUrl(site.defaultOgImage),
    telephone: business.phone,
    email: business.email,
    priceRange: business.priceRange,
    currenciesAccepted: 'INR',
    paymentAccepted: 'Cash, UPI, Bank Transfer',
    openingHours: openingHours?.schema,
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.street || undefined,
      addressLocality: address.locality,
      addressRegion: address.region,
      postalCode: address.postalCode || undefined,
      addressCountry: address.country,
    },
    areaServed: (business.serviceAreas?.areas || []).map((a) => ({ '@type': 'Place', name: `${a}, ${business.serviceAreas.city}` })),
  };
  if (geo?.latitude && geo?.longitude) schema.geo = { '@type': 'GeoCoordinates', latitude: geo.latitude, longitude: geo.longitude };
  if (sameAs.length) schema.sameAs = sameAs;
  return schema;
}

export const websiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: site.siteName,
  url: absoluteUrl('/'),
  inLanguage: site.language,
  publisher: { '@id': businessId },
});

export const breadcrumbSchema = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.label,
    item: absoluteUrl(item.path),
  })),
});

export const faqSchema = (faqs = []) =>
  faqs.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      }
    : null;

export const serviceSchema = (service) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: service.name,
  serviceType: service.name,
  description: service.overview || service.description,
  url: absoluteUrl(service.path),
  image: absoluteUrl(service.image),
  provider: { '@id': businessId },
  areaServed: business.serviceAreas?.city,
  offers: {
    '@type': 'Offer',
    priceCurrency: 'INR',
    price: service.startingPrice,
    priceSpecification: {
      '@type': 'PriceSpecification',
      priceCurrency: 'INR',
      minPrice: service.startingPrice,
    },
    availability: 'https://schema.org/InStock',
    url: absoluteUrl(service.path),
  },
});

export const offerCatalogSchema = (services) => ({
  '@context': 'https://schema.org',
  '@type': 'OfferCatalog',
  name: 'CleanDoro Cleaning Services',
  itemListElement: services.map((s) => ({
    '@type': 'Offer',
    priceCurrency: 'INR',
    price: s.startingPrice,
    itemOffered: { '@type': 'Service', name: s.name, url: absoluteUrl(s.path) },
  })),
});

export const blogPostingSchema = (post) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: post.title,
  description: post.description,
  image: absoluteUrl(post.image),
  datePublished: post.date,
  dateModified: post.updated || post.date,
  author: { '@type': 'Organization', name: post.author },
  publisher: { '@id': businessId },
  mainEntityOfPage: absoluteUrl(post.path),
  keywords: post.tags.join(', '),
  articleSection: post.category,
});

export const blogSchema = (posts) => ({
  '@context': 'https://schema.org',
  '@type': 'Blog',
  name: 'CleanDoro Cleaning Blog',
  url: absoluteUrl('/blog'),
  blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: absoluteUrl(p.path), datePublished: p.date })),
});
