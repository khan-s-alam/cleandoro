import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/index.css';

const container = document.getElementById('root');
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Production pages are pre-rendered to static HTML, so we hydrate them.
// In development (`npm run dev`) the root is empty, so we render normally.
if (container.hasChildNodes() && container.dataset.render !== 'client') {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
