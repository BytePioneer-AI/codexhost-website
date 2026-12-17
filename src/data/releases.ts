import {
  buildFallbackRelease,
  CDN_BASE_URL,
  CNB_MANIFEST_URL,
  compareSemver,
  FALLBACK_STARS,
  FALLBACK_VERSION,
  fetchLatestReleaseInfo,
  formatStars,
  GITHUB_DOCS_URL,
  GITHUB_LATEST_RELEASE_PAGE_URL,
  GITHUB_RELEASES_URL,
  GITHUB_REPO_URL,
  isResolvedSemver,
  isValidReleaseInfo,
  LATEST_RELEASE_API_URL,
  REPO_NAME,
  REPO_OWNER,
  type ArchKey,
  type DownloadAsset,
  type OsKey,
  type ReleaseInfo,
} from './release-core.mjs';

export {
  buildFallbackRelease,
  CDN_BASE_URL,
  CNB_MANIFEST_URL,
  compareSemver,
  FALLBACK_STARS,
  FALLBACK_VERSION,
  formatStars,
  GITHUB_DOCS_URL,
  GITHUB_LATEST_RELEASE_PAGE_URL,
  GITHUB_RELEASES_URL,
  GITHUB_REPO_URL,
  isResolvedSemver,
  isValidReleaseInfo,
  LATEST_RELEASE_API_URL,
  REPO_NAME,
  REPO_OWNER,
  type ArchKey,
  type DownloadAsset,
  type OsKey,
  type ReleaseInfo,
};

export function getInitialRelease(): ReleaseInfo {
  const injected = (globalThis as { __CODEXHOST_INITIAL_RELEASE__?: unknown })
    .__CODEXHOST_INITIAL_RELEASE__;
  if (isValidReleaseInfo(injected)) {
    return injected;
  }
  return buildFallbackRelease();
}

export async function fetchLiveRelease(currentRelease?: ReleaseInfo): Promise<ReleaseInfo> {
  return fetchLatestReleaseInfo({
    timeoutMs: 4500,
    cacheMode: 'no-cache',
    currentRelease,
  });
}

export function detectVisitorOs(): { os: OsKey; arch: ArchKey } {
  if (typeof navigator === 'undefined') {
    return { os: 'macos', arch: 'arm64' };
  }
  const ua = navigator.userAgent.toLowerCase();
  const platform = (
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ||
    navigator.platform ||
    ''
  ).toLowerCase();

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
