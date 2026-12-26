export const REPO_OWNER = 'BytePioneer-AI';
export const REPO_NAME = 'codex-host';
export const GITHUB_REPO_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`;
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`;
export const GITHUB_LATEST_RELEASE_PAGE_URL = `${GITHUB_RELEASES_URL}/latest`;
export const GITHUB_DOCS_URL = `${GITHUB_REPO_URL}/tree/main/docs`;
export const TELEGRAM_GROUP_URL = 'https://t.me/codexhost_ai';

/**
 * Counting and region-aware 302 download gateway (`ext-stats.chost.dev/dl/<tag|latest>/<asset>`).
 * Routes overseas visitors to GitHub Releases / R2 and mainland China visitors to the official CNB
 * mirror automatically once the asset is available, with automatic fallback.
 */
export const CDN_BASE_URL = 'https://ext-stats.chost.dev/dl';
export const LATEST_RELEASE_API_URL = 'https://ext-stats.chost.dev/release/latest.json';
export const CNB_MANIFEST_URL = `https://cnb.cool/${REPO_OWNER}/${REPO_NAME}/-/releases/latest/download/release-manifest.json`;

export const FALLBACK_VERSION = 'latest';
export const FALLBACK_STARS = '4.2k';

const SEMVER_PATTERN = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/u;

const CANONICAL_ASSETS = [
  { id: 'macos-arm64', os: 'macos', arch: 'arm64', suffix: 'macos-arm64.dmg' },
  { id: 'macos-x64', os: 'macos', arch: 'x64', suffix: 'macos-x64.dmg' },
  { id: 'windows-x64', os: 'windows', arch: 'x64', suffix: 'windows-x64.exe' },
  { id: 'windows-arm64', os: 'windows', arch: 'arm64', suffix: 'windows-arm64.exe' },
  { id: 'linux-x64', os: 'linux', arch: 'x64', suffix: 'linux-x64.tar.gz' },
  { id: 'linux-arm64', os: 'linux', arch: 'arm64', suffix: 'linux-arm64.tar.gz' },
  { id: 'android', os: 'android', arch: 'universal', suffix: 'android.apk' },
];

const ASSET_MATCHERS = CANONICAL_ASSETS.map((item) => [
  item.id,
  new RegExp(`${item.suffix.replace('.', '\\.')}$`, 'i'),
]);

export const TEMPLATE_RELEASE = {
  version: '__CH_RELEASE_VERSION__',
  tag: '__CH_RELEASE_TAG__',
  publishedAt: '',
  releaseUrl: '__CH_RELEASE_URL__',
  starsLabel: '__CH_STARS_LABEL__',
  assets: Object.fromEntries(
    CANONICAL_ASSETS.map((item) => [
      item.id,
      {
        id: item.id,
        os: item.os,
        arch: item.arch,
        filename: `__CH_ASSET_${item.id}_FILE__`,
        size: `__CH_ASSET_${item.id}_SIZE__`,
        url: `__CH_ASSET_${item.id}_URL__`,
      },
    ]),
  ),
};

export function compareSemver(a, b) {
  const ma = typeof a === 'string' ? SEMVER_PATTERN.exec(a.trim()) : null;
  const mb = typeof b === 'string' ? SEMVER_PATTERN.exec(b.trim()) : null;
  if (!ma && !mb) return 0;
  if (!ma) return -1;
  if (!mb) return 1;

  for (let i = 1; i <= 3; i += 1) {
    const diff = Number(ma[i]) - Number(mb[i]);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }

  const preA = ma[4];
  const preB = mb[4];
  if (!preA && !preB) return 0;
  if (!preA) return 1;
  if (!preB) return -1;

  const partsA = preA.split('.');
  const partsB = preB.split('.');
  const len = Math.max(partsA.length, partsB.length);
  for (let i = 0; i < len; i += 1) {
    const idA = partsA[i];
    const idB = partsB[i];
    if (idA === undefined) return -1;
    if (idB === undefined) return 1;
    const numA = /^\d+$/u.test(idA);
    const numB = /^\d+$/u.test(idB);
    if (numA && numB) {
      const diff = Number(idA) - Number(idB);
      if (diff !== 0) return diff > 0 ? 1 : -1;
    } else if (numA !== numB) {
      return numA ? -1 : 1;
    } else if (idA !== idB) {
      return idA < idB ? -1 : 1;
    }
  }
  return 0;
}

export function isResolvedSemver(version) {
  return typeof version === 'string' && SEMVER_PATTERN.test(version.trim());
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatStars(count, fallback = FALLBACK_STARS) {
  if (!Number.isFinite(count) || count <= 0) return fallback;
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return String(count);
}

function buildAssetUrl(tag, filename) {
  if (CDN_BASE_URL) {
    return `${CDN_BASE_URL.replace(/\/$/, '')}/${tag}/${filename}`;
  }
  return tag === 'latest'
    ? `${GITHUB_RELEASES_URL}/latest/download/${filename}`
    : `${GITHUB_REPO_URL}/releases/download/${tag}/${filename}`;
}

export function buildFallbackRelease(version = FALLBACK_VERSION, starsLabel = FALLBACK_STARS) {
  const cleanVer = typeof version === 'string' ? version.trim().replace(/^v/i, '') : '';
  const hasSemver = isResolvedSemver(cleanVer);
  const tag = hasSemver ? `v${cleanVer}` : 'Latest';
  const urlTag = hasSemver ? tag : 'latest';
  const resolvedVer = hasSemver ? cleanVer : 'latest';

  const assets = {};
  for (const item of CANONICAL_ASSETS) {
    const filename = hasSemver ? `codexhost-${cleanVer}-${item.suffix}` : `codexhost-${item.suffix}`;
    assets[item.id] = {
      id: item.id,
      os: item.os,
      arch: item.arch,
      filename,
      size: '—',
      url: buildAssetUrl(urlTag, filename),
    };
  }

  return {
    version: resolvedVer,
    tag,
    publishedAt: '',
    releaseUrl: hasSemver ? `${GITHUB_RELEASES_URL}/tag/${tag}` : GITHUB_LATEST_RELEASE_PAGE_URL,
    starsLabel,
    assets,
  };
}

function applyDiscoveredAssets(target, assets) {
  for (const [id, regex] of ASSET_MATCHERS) {
    const matched = assets.find((a) => typeof a?.name === 'string' && regex.test(a.name));
    if (matched && target.assets[id]) {
      target.assets[id] = {
        ...target.assets[id],
        filename: matched.name,
        size: (typeof matched.size === 'number' ? formatBytes(matched.size) : '') || target.assets[id].size,
        url: CDN_BASE_URL
          ? buildAssetUrl(target.tag, matched.name)
          : matched.browser_download_url || buildAssetUrl(target.tag, matched.name),
      };
    }
  }
}

export function isValidReleaseInfo(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (typeof value.version !== 'string' || typeof value.tag !== 'string') return false;
  if (typeof value.releaseUrl !== 'string' || typeof value.starsLabel !== 'string') return false;
  if (!value.assets || typeof value.assets !== 'object') return false;
  for (const item of CANONICAL_ASSETS) {
    const asset = value.assets[item.id];
    if (
      !asset ||
      typeof asset.filename !== 'string' ||
      typeof asset.size !== 'string' ||
      typeof asset.url !== 'string'
    ) {
      return false;
    }
  }
  return true;
}

function buildReleaseFromExtStatsPayload(payload, fallbackStars) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  if (payload.schemaVersion !== 1 || typeof payload.tagName !== 'string') return null;
  const tagName = payload.tagName.trim();
  if (!isResolvedSemver(tagName)) return null;

  const starsLabel =
    typeof payload.starsCount === 'number' && payload.starsCount > 0
      ? formatStars(payload.starsCount, fallbackStars)
      : fallbackStars;
  const next = buildFallbackRelease(tagName, starsLabel);
  if (typeof payload.releaseUrl === 'string' && payload.releaseUrl) {
    next.releaseUrl = payload.releaseUrl;
  }
  next.publishedAt = typeof payload.publishedAt === 'string' ? payload.publishedAt : '';
  if (Array.isArray(payload.assets)) {
    applyDiscoveredAssets(next, payload.assets);
  }
  return next;
}

function buildReleaseFromGitHubJson(relJson, starsLabel) {
  if (!relJson || typeof relJson !== 'object' || Array.isArray(relJson)) return null;
  if (relJson.draft === true || relJson.prerelease === true) return null;
  if (typeof relJson.tag_name !== 'string' || !isResolvedSemver(relJson.tag_name)) return null;
  const next = buildFallbackRelease(relJson.tag_name.trim(), starsLabel);
  if (typeof relJson.html_url === 'string' && relJson.html_url) {
    next.releaseUrl = relJson.html_url;
  }
  next.publishedAt = typeof relJson.published_at === 'string' ? relJson.published_at : '';
  if (Array.isArray(relJson.assets)) {
    applyDiscoveredAssets(next, relJson.assets);
  }
  return next;
}

function buildReleaseFromCnbManifest(manifest, starsLabel) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) return null;
  if (manifest.schemaVersion !== 1 || manifest.prerelease === true) return null;
  if (typeof manifest.tagName !== 'string' || !isResolvedSemver(manifest.tagName)) return null;
  const next = buildFallbackRelease(manifest.tagName.trim(), starsLabel);
  next.publishedAt = typeof manifest.publishedAt === 'string' ? manifest.publishedAt : '';
  if (Array.isArray(manifest.assets)) {
    applyDiscoveredAssets(next, manifest.assets);
  }
  return next;
}

function pickNewerRelease(candidate, currentRelease) {
  if (!candidate) return currentRelease;
  if (!currentRelease || !isResolvedSemver(currentRelease.version)) return candidate;
  const cmp = compareSemver(candidate.version, currentRelease.version);
  if (cmp >= 0) return candidate;
  return currentRelease;
}

async function fetchWithTimeout(fetchImpl, input, init, timeoutMs) {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(input, { ...init, signal: controller.signal });
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export async function fetchLatestReleaseInfo({
  fetchImpl = globalThis.fetch,
  timeoutMs = 4500,
  cacheMode,
  currentRelease,
} = {}) {
  const baseFallback = isValidReleaseInfo(currentRelease)
    ? currentRelease
    : buildFallbackRelease();
  const fallbackStars = baseFallback.starsLabel || FALLBACK_STARS;

  if (typeof fetchImpl !== 'function') {
    return baseFallback;
  }

  const gatewayInit = {
    headers: { Accept: 'application/json' },
    ...(cacheMode ? { cache: cacheMode } : {}),
  };

  // Primary: Cloudflare Worker aggregator (CORS-safe, authenticated GitHub + CNB + R2 SemVer merge).
  try {
    const gatewayRes = await fetchWithTimeout(fetchImpl, LATEST_RELEASE_API_URL, gatewayInit, timeoutMs);
    if (gatewayRes.ok) {
      const payload = await gatewayRes.json();
      const parsed = buildReleaseFromExtStatsPayload(payload, fallbackStars);
      if (parsed) {
        return pickNewerRelease(parsed, baseFallback);
      }
    }
  } catch {
    // Fall back to direct GitHub + CNB fan-out below.
  }

  // Secondary: Direct GitHub API + CNB manifest in parallel so GitHub anonymous rate limits never freeze on an old version.
  try {
    const [relRes, cnbRes, repoRes] = await Promise.allSettled([
      fetchWithTimeout(
        fetchImpl,
        `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`,
        { headers: { Accept: 'application/vnd.github+json' } },
        timeoutMs,
      ),
      fetchWithTimeout(
        fetchImpl,
        CNB_MANIFEST_URL,
        { headers: { Accept: 'application/json' } },
        timeoutMs,
      ),
      fetchWithTimeout(
        fetchImpl,
        `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`,
        { headers: { Accept: 'application/vnd.github+json' } },
        timeoutMs,
      ),
    ]);

    let starsLabel = fallbackStars;
    if (repoRes.status === 'fulfilled' && repoRes.value.ok) {
      const repoJson = await repoRes.value.json();
      if (typeof repoJson?.stargazers_count === 'number' && repoJson.stargazers_count > 0) {
        starsLabel = formatStars(repoJson.stargazers_count, fallbackStars);
      }
    }

    const candidates = [];
    if (relRes.status === 'fulfilled' && relRes.value.ok) {
      const parsedGh = buildReleaseFromGitHubJson(await relRes.value.json(), starsLabel);
      if (parsedGh) candidates.push(parsedGh);
    }
    if (cnbRes.status === 'fulfilled' && cnbRes.value.ok) {
      const parsedCnb = buildReleaseFromCnbManifest(await cnbRes.value.json(), starsLabel);
      if (parsedCnb) candidates.push(parsedCnb);
    }

    if (candidates.length > 0) {
      let winner = candidates[0];
      for (let i = 1; i < candidates.length; i += 1) {
        if (compareSemver(candidates[i].version, winner.version) > 0) {
          winner = candidates[i];
        }
      }
      return pickNewerRelease(winner, baseFallback);
    }

    return { ...baseFallback, starsLabel };
  } catch {
    return baseFallback;
  }
}

function escapeHtmlText(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeJsonStringInner(str) {
  return JSON.stringify(String(str)).slice(1, -1).replace(/</g, '\\u003c');
}

export function serializeInitialReleaseScript(release) {
  const safeJson = JSON.stringify(release).replace(/</g, '\\u003c');
  return `<script>window.__CODEXHOST_INITIAL_RELEASE__=${safeJson};</script>`;
}

export function renderPageWithRelease(templateHtml, release) {
  const resolved = isValidReleaseInfo(release) ? release : buildFallbackRelease();
  const replacements = new Map([
    ['__CH_JSON_VERSION__', escapeJsonStringInner(resolved.version)],
    ['__CH_RELEASE_VERSION__', escapeHtmlText(resolved.version)],
    ['__CH_RELEASE_TAG__', escapeHtmlText(resolved.tag)],
    ['__CH_RELEASE_URL__', escapeHtmlText(resolved.releaseUrl)],
    ['__CH_STARS_LABEL__', escapeHtmlText(resolved.starsLabel)],
  ]);

  for (const item of CANONICAL_ASSETS) {
    const asset = resolved.assets[item.id];
    replacements.set(`__CH_ASSET_${item.id}_FILE__`, escapeHtmlText(asset.filename));
    replacements.set(`__CH_ASSET_${item.id}_SIZE__`, escapeHtmlText(asset.size || '—'));
    replacements.set(`__CH_ASSET_${item.id}_URL__`, escapeHtmlText(asset.url));
  }

  let output = templateHtml;
  for (const [token, value] of replacements) {
    output = output.replaceAll(token, value);
  }

  const stateScript = serializeInitialReleaseScript(resolved);
  if (output.includes('<!--release-state-->')) {
    output = output.replace('<!--release-state-->', stateScript);
  } else {
    output = output.replace('</head>', `${stateScript}\n  </head>`);
  }
  return output;
}
