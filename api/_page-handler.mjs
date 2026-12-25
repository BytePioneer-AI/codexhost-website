import {
  buildFallbackRelease,
  FALLBACK_STARS,
  fetchLatestReleaseInfo,
  isResolvedSemver,
  renderPageWithRelease,
} from '../src/data/release-core.mjs';

function normalizeRouteParam(req) {
  const queryRoute = req?.query?.route;
  let raw = Array.isArray(queryRoute) ? queryRoute[0] : queryRoute;
  if (typeof raw !== 'string' || !raw) {
    try {
      const parsed = new URL(req?.url || '/', 'https://chost.dev');
      raw = parsed.searchParams.get('route') || parsed.pathname;
    } catch {
      raw = '/';
    }
  }
  const clean = raw.trim().replace(/\/+$/u, '') || '/';
  if (
    clean === '/en' ||
    clean === '/download' ||
    clean === '/en/download' ||
    clean === '/contributors' ||
    clean === '/en/contributors' ||
    clean === '/account' ||
    clean === '/en/account'
  ) {
    return clean;
  }
  return '/';
}

export function createPageHandler({
  pages = {},
  fallbackStars = FALLBACK_STARS,
  fetchRelease = () => fetchLatestReleaseInfo({ timeoutMs: 2800 }),
} = {}) {
  return async function pageHandler(req, res) {
    if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
      res.statusCode = 405;
      res.setHeader('Allow', 'GET, HEAD');
      res.setHeader('Cache-Control', 'no-store');
      res.end('Method Not Allowed');
      return;
    }

    const route = normalizeRouteParam(req);
    const templateHtml = pages[route] || pages['/'];
    if (!templateHtml) {
      res.statusCode = 404;
      res.setHeader('Cache-Control', 'no-store');
      res.end('Not Found');
      return;
    }

    let release;
    try {
      release = await fetchRelease();
    } catch {
      release = null;
    }

    const resolved = isResolvedSemver(release?.version);
    const effectiveRelease = resolved
      ? release
      : buildFallbackRelease('latest', release?.starsLabel || fallbackStars);

    const html = renderPageWithRelease(templateHtml, effectiveRelease);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader(
      'Cache-Control',
      resolved
        ? 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400'
        : 'public, max-age=0, s-maxage=30',
    );
    res.end(req.method === 'HEAD' ? undefined : html);
  };
}
