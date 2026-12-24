import {
  CDN_BASE_URL,
  fetchLatestReleaseInfo,
  isResolvedSemver,
} from '../src/data/release-core.mjs';

export const IOS_TESTFLIGHT_URL = 'https://testflight.apple.com/join/9MjUuuSy';
export const ANDROID_CANONICAL_APK_URL = `${CDN_BASE_URL.replace(/\/$/u, '')}/latest/codexhost-android.apk`;
export const DESKTOP_MOBILE_ZH_URL = 'https://chost.dev/download#mobile';
export const DESKTOP_MOBILE_EN_URL = 'https://chost.dev/en/download#mobile';
export const MOBILE_SHORT_URL = 'https://chost.dev/m';

const IN_APP_BROWSER_PATTERN = /micromessenger|\bqq\/|weibo|dingtalk/iu;
const ANDROID_UA_PATTERN = /android/iu;
const IOS_UA_PATTERN = /iphone|ipad|ipod|\bios\b/iu;

export function detectMobilePlatform(userAgent = '') {
  const ua = typeof userAgent === 'string' ? userAgent : '';
  if (ANDROID_UA_PATTERN.test(ua)) return 'android';
  if (IOS_UA_PATTERN.test(ua)) return 'ios';
  return 'desktop';
}

export function isRestrictedInAppBrowser(userAgent = '') {
  return typeof userAgent === 'string' && IN_APP_BROWSER_PATTERN.test(userAgent);
}

export function prefersEnglish(acceptLanguage = '') {
  if (typeof acceptLanguage !== 'string' || !acceptLanguage.trim()) return false;
  const parts = acceptLanguage
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  for (const part of parts) {
    const tag = part.split(';')[0]?.trim() || '';
    if (tag.startsWith('zh')) return false;
    if (tag.startsWith('en')) return true;
  }
  return false;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function resolveOverridePlatform(req) {
  const rawQuery = req?.query?.os;
  let value = Array.isArray(rawQuery) ? rawQuery[0] : rawQuery;
  if (typeof value !== 'string' || !value) {
    try {
      const parsed = new URL(req?.url || '/m', 'https://chost.dev');
      value = parsed.searchParams.get('os') || '';
    } catch {
      value = '';
    }
  }
  const normalized = value.trim().toLowerCase();
  if (normalized === 'ios' || normalized === 'iphone' || normalized === 'ipad') return 'ios';
  if (normalized === 'android') return 'android';
  if (normalized === 'desktop') return 'desktop';
  return null;
}

function renderInAppGuideHtml({ platform, targetUrl, versionLabel, english }) {
  const isIos = platform === 'ios';
  const title = english
    ? isIos
      ? 'Open in Safari to install CodexHost'
      : 'Open in your browser to download CodexHost'
    : isIos
      ? '请在 Safari 中打开以安装 CodexHost'
      : '请在系统浏览器中打开以下载 CodexHost';
  const stepText = english
    ? isIos
      ? 'Tap ··· in the top-right corner and choose “Open in Safari” to launch TestFlight directly.'
      : 'Tap ··· in the top-right corner and choose “Open in Browser” to download the official Android APK.'
    : isIos
      ? '点击右上角「···」，选择「在 Safari 中打开」，即可自动跳转到 Apple TestFlight 安装页。'
      : '点击右上角「···」，选择「在默认浏览器中打开」，即可直接开始下载官方 Android APK。';
  const buttonLabel = english
    ? isIos
      ? 'Open TestFlight link'
      : `Download Android APK${versionLabel ? ` (${versionLabel})` : ''}`
    : isIos
      ? '尝试直接打开 TestFlight'
      : `尝试直接下载 Android APK${versionLabel ? `（${versionLabel}）` : ''}`;
  const copyLabel = english ? 'Copy link' : '复制下载链接';
  const copiedLabel = english ? 'Copied' : '已复制';
  const backLabel = english ? 'All platforms' : '查看全部平台';
  const backUrl = english ? DESKTOP_MOBILE_EN_URL : DESKTOP_MOBILE_ZH_URL;

  const safeTitle = escapeHtml(title);
  const safeStep = escapeHtml(stepText);
  const safeTarget = escapeHtml(targetUrl);
  const safeButton = escapeHtml(buttonLabel);
  const safeCopy = escapeHtml(copyLabel);
  const safeCopied = escapeHtml(copiedLabel);
  const safeBack = escapeHtml(backLabel);
  const safeBackUrl = escapeHtml(backUrl);

  return `<!doctype html>
<html lang="${english ? 'en' : 'zh-CN'}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${safeTitle}</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #f7f9fb;
      --card: #ffffff;
      --ink: #0b1623;
      --muted: #47586b;
      --line: rgba(11, 22, 35, 0.1);
      --cta-bg: #0b1623;
      --cta-fg: #ffffff;
      --accent: #1a8f7d;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #11141b;
        --card: #1b202c;
        --ink: #f5f7fa;
        --muted: #bac4d4;
        --line: rgba(240, 246, 252, 0.14);
        --cta-bg: #f5f7fa;
        --cta-fg: #11141b;
        --accent: #36d3bc;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100dvh;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--ink);
      display: flex;
      flex-direction: column;
      padding: 20px;
    }
    .corner {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 8px;
      color: var(--accent);
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 24px;
    }
    .card {
      margin: auto;
      width: 100%;
      max-width: 420px;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 24px 20px;
    }
    h1 {
      margin: 0 0 10px;
      font-size: 20px;
      line-height: 1.3;
      letter-spacing: -0.02em;
    }
    p {
      margin: 0 0 20px;
      font-size: 14.5px;
      line-height: 1.6;
      color: var(--muted);
    }
    .actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    a.btn, button.btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      min-height: 44px;
      padding: 10px 16px;
      border-radius: 10px;
      font-size: 14.5px;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
    }
    a.primary {
      background: var(--cta-bg);
      color: var(--cta-fg);
      border: 0;
    }
    button.secondary {
      background: transparent;
      color: var(--ink);
      border: 1px solid var(--line);
    }
    .foot {
      margin-top: 16px;
      text-align: center;
      font-size: 13px;
    }
    .foot a {
      color: var(--muted);
      text-underline-offset: 3px;
    }
  </style>
</head>
<body>
  <div class="corner" aria-hidden="true">${english ? 'Tap ··· above ↗' : '点右上角 ··· 在浏览器打开 ↗'}</div>
  <main class="card">
    <h1>${safeTitle}</h1>
    <p>${safeStep}</p>
    <div class="actions">
      <a class="btn primary" href="${safeTarget}">${safeButton}</a>
      <button class="btn secondary" type="button" id="copy-btn">${safeCopy}</button>
    </div>
    <div class="foot"><a href="${safeBackUrl}">${safeBack}</a></div>
  </main>
  <script>
    document.getElementById('copy-btn').addEventListener('click', function () {
      var btn = this;
      var text = ${JSON.stringify(targetUrl)};
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = ${JSON.stringify(copiedLabel)};
        }).catch(function () {});
      }
    });
  </script>
</body>
</html>`;
}

export function createMobileRedirectHandler({
  fetchRelease = () => fetchLatestReleaseInfo({ timeoutMs: 2200 }),
} = {}) {
  return async function mobileRedirectHandler(req, res) {
    if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
      res.statusCode = 405;
      res.setHeader('Allow', 'GET, HEAD');
      res.setHeader('Cache-Control', 'no-store');
      res.end('Method Not Allowed');
      return;
    }

    const userAgent = String(req.headers?.['user-agent'] || '');
    const acceptLanguage = String(req.headers?.['accept-language'] || '');
    const english = prefersEnglish(acceptLanguage);
    const override = resolveOverridePlatform(req);
    const platform = override || detectMobilePlatform(userAgent);
    const inApp = !override && isRestrictedInAppBrowser(userAgent);

    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Vary', 'User-Agent, Accept-Language');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');

    if (platform === 'ios') {
      if (inApp) {
        const html = renderInAppGuideHtml({
          platform: 'ios',
          targetUrl: IOS_TESTFLIGHT_URL,
          versionLabel: '',
          english,
        });
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(req.method === 'HEAD' ? undefined : html);
        return;
      }
      res.statusCode = 302;
      res.setHeader('Location', IOS_TESTFLIGHT_URL);
      res.end();
      return;
    }

    if (platform === 'android') {
      let targetUrl = ANDROID_CANONICAL_APK_URL;
      let versionLabel = '';
      try {
        const release = await fetchRelease();
        if (isResolvedSemver(release?.version) && release?.assets?.android?.url) {
          targetUrl = release.assets.android.url;
          versionLabel = release.tag || `v${release.version}`;
        }
      } catch {
        // Fall back to canonical unversioned latest APK redirect.
      }

      if (inApp) {
        const html = renderInAppGuideHtml({
          platform: 'android',
          targetUrl,
          versionLabel,
          english,
        });
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(req.method === 'HEAD' ? undefined : html);
        return;
      }
      res.statusCode = 302;
      res.setHeader('Location', targetUrl);
      res.end();
      return;
    }

    res.statusCode = 302;
    res.setHeader('Location', english ? DESKTOP_MOBILE_EN_URL : DESKTOP_MOBILE_ZH_URL);
    res.end();
  };
}
