export type OsKey = 'macos' | 'windows' | 'linux';
export type ArchKey = 'arm64' | 'x64';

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

export declare const REPO_OWNER: string;
export declare const REPO_NAME: string;
export declare const GITHUB_REPO_URL: string;
export declare const GITHUB_RELEASES_URL: string;
export declare const GITHUB_LATEST_RELEASE_PAGE_URL: string;
export declare const GITHUB_DOCS_URL: string;
export declare const TELEGRAM_GROUP_URL: string;
export declare const CDN_BASE_URL: string;
export declare const LATEST_RELEASE_API_URL: string;
export declare const CNB_MANIFEST_URL: string;
export declare const FALLBACK_VERSION: string;
export declare const FALLBACK_STARS: string;
export declare const TEMPLATE_RELEASE: ReleaseInfo;

export declare function compareSemver(a: string, b: string): number;
export declare function isResolvedSemver(version: string): boolean;
export declare function formatBytes(bytes: number): string;
export declare function formatStars(count: number, fallback?: string): string;
export declare function buildFallbackRelease(version?: string, starsLabel?: string): ReleaseInfo;
export declare function isValidReleaseInfo(value: unknown): value is ReleaseInfo;
export declare function fetchLatestReleaseInfo(options?: {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  cacheMode?: RequestCache;
  currentRelease?: ReleaseInfo;
}): Promise<ReleaseInfo>;
export declare function serializeInitialReleaseScript(release: ReleaseInfo): string;
export declare function renderPageWithRelease(templateHtml: string, release: ReleaseInfo): string;
