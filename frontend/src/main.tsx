import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ErrorBoundary } from '@/components/error/ErrorBoundary';
import './styles/tokens.css';
import './styles/global.css';
import './styles/home.css';
import './styles/pages.css';
import './styles/dashboard.css';
import './styles/bursar.css';
import './styles/registrar.css';
import './styles/hr.css';
import './styles/exams.css';
import './styles/install.css';
import './styles/theme.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function detectBasename(): string {
  const baseUrl = import.meta.env.BASE_URL || '/';
  if (baseUrl !== './' && baseUrl !== '.' && baseUrl !== '/') {
    return baseUrl.replace(/\/$/, '');
  }
  const path = window.location.pathname;
  const appMatch = path.match(/^(.*\/app)(?:\/|$)/i);
  if (appMatch) return appMatch[1];

  // Served via root rewrite (no /app/ in URL): infer base from known SPA routes.
  const routes = [
    '/about', '/history', '/programs', '/admissions', '/news', '/events',
    '/gallery', '/facilities', '/student-life', '/clinical-training',
    '/partnerships', '/resources', '/contact', '/donate', '/volunteer',
    '/portal', '/organogram', '/systems', '/login', '/dashboard',
  ];
  for (const r of routes) {
    const idx = path.toLowerCase().indexOf(r);
    if (idx > 0 && (path.length === idx + r.length || path[idx + r.length] === '/')) {
      return path.slice(0, idx);
    }
    if (path.toLowerCase() === r) return '';
  }
  // Root (e.g. /isnm/ or /) - use current directory, but prefer /<base>/app when index redirects there.
  const trimmed = path.replace(/\/index\.html?$/i, '').replace(/\/$/, '');
  return trimmed;
}

const basename = detectBasename();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter basename={basename}>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);

// Progressive Web App: register the service worker for installability and
// offline resilience in production builds only.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    const swUrl = new URL('sw.js', document.baseURI).toString();
    const swScope = new URL('./', swUrl).pathname;
    navigator.serviceWorker
      .register(swUrl, { scope: swScope })
      .then((registration) => registration.update().catch(() => undefined))
      .catch(() => {
        /* Service worker is an enhancement; ignore registration failures. */
      });
  });
}
