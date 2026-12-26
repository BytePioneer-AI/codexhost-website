import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { inject } from '@vercel/analytics';
import './index.css';
import { App } from './App';

inject({ framework: 'vite' });

const rootEl = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (rootEl.innerHTML.trim().length > 0 && !rootEl.innerHTML.includes('<!--app-html-->')) {
  hydrateRoot(rootEl, app);
} else {
  createRoot(rootEl).render(app);
}
