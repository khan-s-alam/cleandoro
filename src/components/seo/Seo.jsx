import { useContext, useEffect } from 'react';
import { HeadContext } from './HeadContext';
import { buildHead } from '../../utils/seo';

function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function applyHead(head) {
  document.title = head.title;
  upsertMeta('name', 'description', head.description);
  upsertMeta('name', 'robots', head.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');
  upsertMeta('property', 'og:type', head.type);
  upsertMeta('property', 'og:title', head.title);
  upsertMeta('property', 'og:description', head.description);
  upsertMeta('property', 'og:url', head.canonical);
  upsertMeta('property', 'og:image', head.image);
  upsertMeta('name', 'twitter:title', head.title);
  upsertMeta('name', 'twitter:description', head.description);
  upsertMeta('name', 'twitter:image', head.image);
  upsertMeta('property', 'article:published_time', head.publishedTime);
  upsertMeta('property', 'article:modified_time', head.modifiedTime);

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = head.canonical;

  let script = document.head.querySelector('script[data-seo="schema"]');
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.seo = 'schema';
    document.head.appendChild(script);
  }
  const graph = head.schema.length === 1 ? head.schema[0] : { '@context': 'https://schema.org', '@graph': head.schema.map(({ '@context': _c, ...rest }) => rest) };
  script.textContent = JSON.stringify(graph);
}

/**
 * <Seo title="..." description="..." path="/services" schema={[...]} />
 * Renders nothing; manages document head for the current page.
 */
export default function Seo(props) {
  const ctx = useContext(HeadContext);
  const head = buildHead(props);
  if (ctx) ctx.head = head; // build-time prerender

  const key = JSON.stringify(head);
  useEffect(() => {
    applyHead(head);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return null;
}
