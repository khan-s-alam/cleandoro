import pricing from '../data/pricing.json';
import details from '../data/services.json';

/**
 * Service catalogue = pricing.json (source of truth for name, price and
 * active status) merged with services.json (descriptions, images, lists).
 *
 * To add a service: add an entry to pricing.json, then (optionally) a
 * matching entry with the same "id" in services.json. A service without
 * details still renders using the pricing description.
 *
 * Future upgrade path: replace these synchronous imports with fetch()
 * calls to an API / headless CMS and keep the same return shape.
 */
const detailsById = Object.fromEntries(details.map((d) => [d.id, d]));

const FALLBACK_IMAGE = '/images/services/home-cleaning.svg';

function toService(price) {
  const d = detailsById[price.id] || {};
  return {
    id: price.id,
    slug: price.id,
    path: `/services/${price.id}`,
    name: price.name,
    startingPrice: price.startingPrice,
    priceUnit: price.priceUnit || '',
    description: price.description || '',
    isActive: price.isActive !== false,
    isPopular: Boolean(price.isPopular),
    variants: Array.isArray(price.variants) ? price.variants : [],
    icon: d.icon || 'Sparkles',
    image: d.image || FALLBACK_IMAGE,
    imageAlt: d.imageAlt || `${price.name} by CleanDoro`,
    shortDescription: d.shortDescription || price.description || '',
    overview: d.overview || price.description || '',
    includes: d.includes || [],
    idealFor: d.idealFor || [],
    duration: d.duration || '',
    faqs: d.faqs || [],
    whatsappMessage: d.whatsappMessage || '',
  };
}

const allServices = pricing.map(toService);

/** Active services in the order defined in pricing.json */
export const getServices = () => allServices.filter((s) => s.isActive);

export const getServiceBySlug = (slug) => getServices().find((s) => s.slug === slug) || null;

export const getRelatedServices = (slug, limit = 3) =>
  getServices()
    .filter((s) => s.slug !== slug)
    .slice(0, limit);

export const getLowestStartingPrice = () =>
  Math.min(...getServices().map((s) => s.startingPrice).filter((p) => typeof p === 'number'));
