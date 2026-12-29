/**
 * Build-time only. Used by scripts/prerender.js to turn every route into a
 * static HTML file. This code never runs on the hosting server.
 */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { HeadContext } from './components/seo/HeadContext';
import { headToHtml } from './utils/seo';
import site from './data/site.json';
import { isPlaceholderNumber } from './services/whatsapp';

export { getStaticRoutes } from './routes';
export { site, isPlaceholderNumber };

export function render(url) {
  const headCtx = { head: null };
  const html = renderToString(
    <StrictMode>
      <HeadContext.Provider value={headCtx}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </HeadContext.Provider>
    </StrictMode>,
  );
  return { html, head: headCtx.head ? headToHtml(headCtx.head) : '' };
}
