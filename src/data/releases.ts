export type OsKey = 'macos' | 'windows' | 'linux';
export type ArchKey = 'arm64' | 'x64';

export const REPO_OWNER = 'BytePioneer-AI';
export const REPO_NAME = 'codex-host';
export const GITHUB_REPO_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`;
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`;
export const GITHUB_DOCS_URL = `${GITHUB_REPO_URL}/tree/main/docs`;

/**
 * Counting and region-aware 302 download gateway (`ext-stats.chost.dev/dl/<tag>/<asset>`).
 * Routes overseas visitors to GitHub Releases and mainland China visitors to the official CNB
 * mirror automatically once the asset is available on CNB, with automatic GitHub fallback.
 */
export const CDN_BASE_URL: string = 'https://ext-stats.chost.dev/dl';
export const LATEST_RELEASE_API_URL = 'https://ext-stats.chost.dev/release/latest.json';

export const FALLBACK_VERSION = '0.46.0';
export const FALLBACK_STARS = '3.5k';

export interface DownloadAsset {
  id: string;
  os: OsKey | 'android';
  arch: ArchKey | 'universal';
  filename: string;
  size: string;
  url: string;
}

export interface ReleaseInfo {
  version: string;
  tag: string;
  publishedAt: string;
  releaseUrl: string;
  starsLabel: string;
  assets: Record<string, DownloadAsset>;
}

function buildAssetUrl(tag: string, filename: string): string {
  if (CDN_BASE_URL) {
    return `${CDN_BASE_URL.replace(/\/$/, '')}/${tag}/${filename}`;
  }
  return `${GITHUB_REPO_URL}/releases/download/${tag}/${filename}`;
}

export function buildFallbackRelease(version = FALLBACK_VERSION, starsLabel = FALLBACK_STARS): ReleaseInfo {
  const cleanVer = version.replace(/^v/, '');
  const tag = `v${cleanVer}`;
  const files: Array<{
    id: string;
    os: OsKey | 'android';
    arch: ArchKey | 'universal';
    filename: string;
    size: string;
  }> = [
    {
      id: 'macos-arm64',
      os: 'macos',
      arch: 'arm64',
      filename: `codexhost-${cleanVer}-macos-arm64.dmg`,
      size: '69.6 MB',
    },
    {
      id: 'macos-x64',
      os: 'macos',
      arch: 'x64',
      filename: `codexhost-${cleanVer}-macos-x64.dmg`,
      size: '72.0 MB',
    },
    {
      id: 'windows-x64',
      os: 'windows',
      arch: 'x64',
      filename: `codexhost-${cleanVer}-windows-x64.exe`,
      size: '48.3 MB',
    },
    {
      id: 'windows-arm64',
      os: 'windows',
      arch: 'arm64',
      filename: `codexhost-${cleanVer}-windows-arm64.exe`,
      size: '45.4 MB',
    },
    {
      id: 'linux-x64',
      os: 'linux',
      arch: 'x64',
      filename: `codexhost-${cleanVer}-linux-x64.tar.gz`,
      size: '68.5 MB',
    },
    {
      id: 'linux-arm64',
      os: 'linux',
      arch: 'arm64',
      filename: `codexhost-${cleanVer}-linux-arm64.tar.gz`,
      size: '68.1 MB',
    },
    {
      id: 'android',
      os: 'android',
      arch: 'universal',
      filename: `codexhost-${cleanVer}-android.apk`,
      size: '7.4 MB',
    },
  ];

  const assets: Record<string, DownloadAsset> = {};
  for (const item of files) {
    assets[item.id] = {
      ...item,
      url: buildAssetUrl(tag, item.filename),
    };
  }

  return {
    version: cleanVer,
    tag,
    publishedAt: '',
    releaseUrl: `${GITHUB_RELEASES_URL}/tag/${tag}`,
    starsLabel,
    assets,
  };
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatStars(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return FALLBACK_STARS;
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return String(count);
}

const ASSET_MATCHERS: Array<[string, RegExp]> = [
  ['macos-arm64', /macos-arm64\.dmg$/i],
  ['macos-x64', /macos-x64\.dmg$/i],
  ['windows-x64', /windows-x64\.exe$/i],
  ['windows-arm64', /windows-arm64\.exe$/i],
  ['linux-x64', /linux-x64\.tar\.gz$/i],
  ['linux-arm64', /linux-arm64\.tar\.gz$/i],
  ['android', /android\.apk$/i],
];

function applyDiscoveredAssets(
  target: ReleaseInfo,
  assets: Array<{ name: string; size?: number; browser_download_url?: string }>,
): void {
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

async function fetchWithTimeout(input: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export async function fetchLiveRelease(): Promise<ReleaseInfo> {
  const fallback = buildFallbackRelease();

  // Primary: Cloudflare Worker aggregator (CORS-safe, dual GitHub+CNB SemVer merge, edge cached).
  try {
    const gatewayRes = await fetchWithTimeout(
      LATEST_RELEASE_API_URL,
      { headers: { Accept: 'application/json' } },
      4500,
    );
    if (gatewayRes.ok) {
      const payload = (await gatewayRes.json()) as {
        schemaVersion?: number;
        tagName?: string;
        publishedAt?: string;
        releaseUrl?: string;
        starsCount?: number;
        assets?: Array<{ name: string; size: number }>;
      };
      if (
        payload.schemaVersion === 1 &&
        typeof payload.tagName === 'string' &&
        payload.tagName.trim()
      ) {
        const starsLabel =
          typeof payload.starsCount === 'number' && payload.starsCount > 0
            ? formatStars(payload.starsCount)
            : fallback.starsLabel;
        const next = buildFallbackRelease(payload.tagName.trim(), starsLabel);
        next.releaseUrl =
          typeof payload.releaseUrl === 'string' && payload.releaseUrl
            ? payload.releaseUrl
            : next.releaseUrl;
        next.publishedAt = typeof payload.publishedAt === 'string' ? payload.publishedAt : '';
        if (Array.isArray(payload.assets)) {
          applyDiscoveredAssets(next, payload.assets);
        }
        return next;
      }
    }
  } catch {
    // Fall back to GitHub API below if ext-stats gateway is temporarily unreachable.
  }

  try {
    const [relRes, repoRes] = await Promise.allSettled([
      fetchWithTimeout(
        `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`,
        { headers: { Accept: 'application/vnd.github+json' } },
        4500,
      ),
      fetchWithTimeout(
        `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`,
        { headers: { Accept: 'application/vnd.github+json' } },
        4500,
      ),
    ]);

    let starsLabel = fallback.starsLabel;
    if (repoRes.status === 'fulfilled' && repoRes.value.ok) {
      const repoJson = (await repoRes.value.json()) as { stargazers_count?: number };
      if (typeof repoJson.stargazers_count === 'number') {
        starsLabel = formatStars(repoJson.stargazers_count);
      }
    }

    if (relRes.status === 'fulfilled' && relRes.value.ok) {
      const relJson = (await relRes.value.json()) as {
        tag_name?: string;
        html_url?: string;
        published_at?: string;
        assets?: Array<{ name: string; size: number; browser_download_url: string }>;
      };
      if (relJson.tag_name) {
        const next = buildFallbackRelease(relJson.tag_name, starsLabel);
        next.releaseUrl = relJson.html_url || next.releaseUrl;
        next.publishedAt = relJson.published_at || '';

        if (Array.isArray(relJson.assets)) {
          applyDiscoveredAssets(next, relJson.assets);
        }
        return next;
      }
    }

    return { ...fallback, starsLabel };
  } catch {
    return fallback;
  }
}

export function detectVisitorOs(): { os: OsKey; arch: ArchKey } {
  if (typeof navigator === 'undefined') {
    return { os: 'macos', arch: 'arm64' };
  }
  const ua = navigator.userAgent.toLowerCase();
  const platform = ((navigator as Navigator & { userAgentData?: { platform?: string } })
    .userAgentData?.platform ||
    navigator.platform ||
    '').toLowerCase();

  if (platform.includes('win') || ua.includes('windows')) {
    const isArm = ua.includes('arm64') || ua.includes('aarch64');
    return { os: 'windows', arch: isArm ? 'arm64' : 'x64' };
  }
  if (platform.includes('linux') && !ua.includes('android')) {
    const isArm = ua.includes('arm64') || ua.includes('aarch64');
    return { os: 'linux', arch: isArm ? 'arm64' : 'x64' };
  }
  return { os: 'macos', arch: 'arm64' };
}
