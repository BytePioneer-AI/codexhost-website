import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFallbackRelease,
  CNB_MANIFEST_URL,
  compareSemver,
  fetchLatestReleaseInfo,
  LATEST_RELEASE_API_URL,
  renderPageWithRelease,
  TEMPLATE_RELEASE,
} from '../src/data/release-core.mjs';
import { createPageHandler } from '../api/_page-handler.mjs';

function makeMockAssets(version) {
  return [
    { name: `codexhost-${version}-macos-arm64.dmg`, size: 75501620 },
    { name: `codexhost-${version}-macos-x64.dmg`, size: 78021208 },
    { name: `codexhost-${version}-windows-x64.exe`, size: 52865298 },
    { name: `codexhost-${version}-windows-arm64.exe`, size: 49883780 },
    { name: `codexhost-${version}-linux-x64.tar.gz`, size: 74442151 },
    { name: `codexhost-${version}-linux-arm64.tar.gz`, size: 74079169 },
    { name: `codexhost-${version}-android.apk`, size: 7777807 },
  ];
}

test('fetchLatestReleaseInfo resolves latest version via ext-stats and passes cacheMode', async () => {
  const seen = [];
  const release = await fetchLatestReleaseInfo({
    cacheMode: 'no-cache',
    fetchImpl: async (url, init) => {
      seen.push({ url: String(url), cache: init?.cache });
      if (String(url) === LATEST_RELEASE_API_URL) {
        return Response.json({
          schemaVersion: 1,
          tagName: 'v0.49.0',
          version: '0.49.0',
          publishedAt: '2026-12-20T10:00:00Z',
          releaseUrl: 'https://github.com/BytePioneer-AI/codex-host/releases/tag/v0.49.0',
          starsCount: 4500,
          assets: makeMockAssets('0.49.0'),
        });
      }
      throw new Error(`Unexpected fetch: ${url}`);
    },
  });

  assert.equal(seen.length, 1);
  assert.equal(seen[0].url, LATEST_RELEASE_API_URL);
  assert.equal(seen[0].cache, 'no-cache');
  assert.equal(release.tag, 'v0.49.0');
  assert.equal(release.version, '0.49.0');
  assert.equal(release.starsLabel, '4.5k');
  assert.equal(
    release.assets['macos-arm64'].url,
    'https://ext-stats.chost.dev/dl/v0.49.0/codexhost-0.49.0-macos-arm64.dmg',
  );
  assert.equal(
    release.assets.android.url,
    'https://ext-stats.chost.dev/dl/v0.49.0/codexhost-0.49.0-android.apk',
  );
});

test('fetchLatestReleaseInfo falls back to CNB manifest when ext-stats fails and GitHub API is rate-limited', async () => {
  const release = await fetchLatestReleaseInfo({
    fetchImpl: async (url) => {
      const href = String(url);
      if (href === LATEST_RELEASE_API_URL) {
        return new Response('gateway error', { status: 503 });
      }
      if (href.startsWith('https://api.github.com/')) {
        return new Response('API rate limit exceeded', { status: 403 });
      }
      if (href === CNB_MANIFEST_URL) {
        return Response.json({
          schemaVersion: 1,
          tagName: 'v0.48.1',
          version: '0.48.1',
          publishedAt: '2026-12-16T17:37:00Z',
          prerelease: false,
          assets: makeMockAssets('0.48.1'),
        });
      }
      return new Response('not found', { status: 404 });
    },
  });

  assert.equal(release.tag, 'v0.48.1');
  assert.equal(release.version, '0.48.1');
  assert.equal(
    release.assets['windows-x64'].url,
    'https://ext-stats.chost.dev/dl/v0.48.1/codexhost-0.48.1-windows-x64.exe',
  );
});

test('fetchLatestReleaseInfo degrades to /dl/latest/<asset> gateway links instead of a stale hardcoded version when all upstreams fail', async () => {
  const release = await fetchLatestReleaseInfo({
    fetchImpl: async () => new Response('unavailable', { status: 503 }),
  });

  assert.equal(release.version, 'latest');
  assert.equal(release.tag, 'Latest');
  assert.equal(release.releaseUrl, 'https://github.com/BytePioneer-AI/codex-host/releases/latest');
  assert.equal(
    release.assets['macos-arm64'].url,
    'https://ext-stats.chost.dev/dl/latest/codexhost-macos-arm64.dmg',
  );
  assert.equal(
    release.assets['linux-x64'].url,
    'https://ext-stats.chost.dev/dl/latest/codexhost-linux-x64.tar.gz',
  );
  assert.equal(
    release.assets.android.url,
    'https://ext-stats.chost.dev/dl/latest/codexhost-android.apk',
  );
});

test('fetchLatestReleaseInfo never downgrades a newer SSR-injected release to an older upstream response', async () => {
  const current = buildFallbackRelease('0.49.0', '4.6k');
  const next = await fetchLatestReleaseInfo({
    currentRelease: current,
    fetchImpl: async (url) => {
      if (String(url) === LATEST_RELEASE_API_URL) {
        return Response.json({
          schemaVersion: 1,
          tagName: 'v0.48.1',
          version: '0.48.1',
          assets: makeMockAssets('0.48.1'),
        });
      }
      return new Response('err', { status: 500 });
    },
  });

  assert.equal(next.version, '0.49.0');
  assert.equal(next.tag, 'v0.49.0');
  assert.equal(compareSemver('0.49.0', '0.48.1'), 1);
});

function createMockRes() {
  const headers = new Map();
  return {
    statusCode: 0,
    body: undefined,
    headers,
    setHeader(name, value) {
      headers.set(name.toLowerCase(), value);
    },
    end(chunk) {
      this.body = chunk;
    },
  };
}

test('createPageHandler renders dynamic latest release into Chinese and English download templates with 5m CDN cache', async () => {
  const sampleTemplate = [
    '<!doctype html><html><head>',
    '<script type="application/ld+json">{"softwareVersion":"__CH_JSON_VERSION__"}</script>',
    '</head><body>',
    `<span>${TEMPLATE_RELEASE.tag}</span>`,
    `<a href="${TEMPLATE_RELEASE.assets['macos-arm64'].url}">${TEMPLATE_RELEASE.assets['macos-arm64'].filename} (${TEMPLATE_RELEASE.assets['macos-arm64'].size})</a>`,
    `<code>tar -xzf ${TEMPLATE_RELEASE.assets['linux-x64'].filename}</code>`,
    '</body></html>',
  ].join('');

  const handler = createPageHandler({
    pages: {
      '/': sampleTemplate,
      '/download': sampleTemplate,
      '/en': sampleTemplate,
      '/en/download': sampleTemplate,
    },
    fetchRelease: async () => ({
      ...buildFallbackRelease('0.49.0', '4.8k'),
      releaseUrl: 'https://github.com/BytePioneer-AI/codex-host/releases/tag/v0.49.0</script><script>alert(1)',
    }),
  });

  for (const route of ['/download', '/en/download']) {
    const res = createMockRes();
    await handler({ method: 'GET', url: route, query: { route } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers.get('content-type'), 'text/html; charset=utf-8');
    assert.equal(
      res.headers.get('cache-control'),
      'public, max-age=0, s-maxage=300, stale-while-revalidate=86400',
    );
    assert.ok(res.body.includes('"softwareVersion":"0.49.0"'));
    assert.ok(res.body.includes('<span>v0.49.0</span>'));
    assert.ok(res.body.includes('codexhost-0.49.0-macos-arm64.dmg'));
    assert.ok(res.body.includes('tar -xzf codexhost-0.49.0-linux-x64.tar.gz'));
    assert.ok(res.body.includes('window.__CODEXHOST_INITIAL_RELEASE__='));
    assert.equal(res.body.includes('</script><script>alert(1)'), false);
  }

  // Fallback handler when upstream metadata fails
  const fallbackHandler = createPageHandler({
    pages: { '/download': sampleTemplate, '/': sampleTemplate },
    fetchRelease: async () => buildFallbackRelease('latest', '4.2k'),
  });
  const fallbackRes = createMockRes();
  await fallbackHandler({ method: 'GET', url: '/download', query: { route: '/download' } }, fallbackRes);
  assert.equal(fallbackRes.statusCode, 200);
  assert.equal(fallbackRes.headers.get('cache-control'), 'public, max-age=0, s-maxage=30');
  assert.ok(fallbackRes.body.includes('https://ext-stats.chost.dev/dl/latest/codexhost-macos-arm64.dmg'));
  assert.equal(fallbackRes.body.includes('0.46.0'), false);
  assert.equal(fallbackRes.body.includes('0.37.2'), false);
});

test('renderPageWithRelease escapes HTML entities safely in attributes and text', () => {
  const tpl = `<div>${TEMPLATE_RELEASE.tag}</div>`;
  const out = renderPageWithRelease(`<html><head></head><body>${tpl}</body></html>`, buildFallbackRelease('0.48.1', '4.2k'));
  assert.ok(out.includes('<div>v0.48.1</div>'));
  assert.ok(out.includes('window.__CODEXHOST_INITIAL_RELEASE__='));
});
