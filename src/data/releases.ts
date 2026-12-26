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
  TELEGRAM_GROUP_URL,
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
  TELEGRAM_GROUP_URL,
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

export interface VisitorOsDetection {
  os: OsKey;
  arch: ArchKey;
  archDetected?: boolean;
}

interface NavigatorWithUAData extends Navigator {
  userAgentData?: {
    platform?: string;
    getHighEntropyValues?: (
      hints: string[],
    ) => Promise<{ architecture?: string; platform?: string }>;
  };
}

function detectMacArchViaWebGl(): ArchKey | null {
  if (typeof document === 'undefined') return null;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl') as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) return null;
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(
      debugInfo
        ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER),
    ).toLowerCase();
    if (/apple\s+(?:m\d|gpu)/iu.test(renderer)) return 'arm64';
    if (/\b(?:intel|amd|radeon|nvidia)\b/iu.test(renderer)) return 'x64';
  } catch {
    // Ignore restricted WebGL contexts.
  }
  return null;
}

export function detectVisitorOs(): VisitorOsDetection {
  if (typeof navigator === 'undefined') {
    return { os: 'macos', arch: 'arm64', archDetected: false };
  }
  const ua = navigator.userAgent.toLowerCase();
  const platform = (
    (navigator as NavigatorWithUAData).userAgentData?.platform ||
    navigator.platform ||
    ''
  ).toLowerCase();

  if (platform.includes('win') || ua.includes('windows')) {
    const isArm = ua.includes('arm64') || ua.includes('aarch64');
    return { os: 'windows', arch: isArm ? 'arm64' : 'x64', archDetected: isArm };
  }
  if (platform.includes('linux') && !ua.includes('android')) {
    const isArm = ua.includes('arm64') || ua.includes('aarch64');
    return { os: 'linux', arch: isArm ? 'arm64' : 'x64', archDetected: isArm };
  }
  return { os: 'macos', arch: 'arm64', archDetected: false };
}

export async function detectVisitorOsAsync(): Promise<VisitorOsDetection> {
  const base = detectVisitorOs();
  if (typeof navigator === 'undefined') return base;

  const uaData = (navigator as NavigatorWithUAData).userAgentData;
  if (uaData?.getHighEntropyValues) {
    try {
      const hints = await uaData.getHighEntropyValues(['architecture', 'platform']);
      const archRaw = String(hints?.architecture || '').toLowerCase();
      if (archRaw === 'arm') {
        return { os: base.os, arch: 'arm64', archDetected: true };
      }
      if (archRaw === 'x86') {
        return { os: base.os, arch: 'x64', archDetected: true };
      }
    } catch {
      // Fall through to heuristic fallback.
    }
  }

  if (base.os === 'macos') {
    const webglArch = detectMacArchViaWebGl();
    if (webglArch) {
      return { os: 'macos', arch: webglArch, archDetected: true };
    }
  }

  return base;
}
