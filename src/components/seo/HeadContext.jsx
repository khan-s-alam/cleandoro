import { createContext } from 'react';

/**
 * During pre-rendering (build time) the Seo component writes the page's
 * head data into this context so the prerender script can inject real
 * <title>, <meta> and JSON-LD tags into each static HTML file.
 * In the browser the context is null and Seo updates document.head directly.
 */
export const HeadContext = createContext(null);
