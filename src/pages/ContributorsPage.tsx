import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { ContributorsPoolStage } from '../components/ContributorsPoolStage';
import { GitHubIcon } from '../components/Icons';
import {
  CONTRIBUTORS_DATA_URL,
  contributorsFingerprint,
  fetchRemoteContributorsData,
  type ContributorEntry,
  type ContributorsDataset,
} from '../data/contributors';
import { BUNDLED_CONTRIBUTORS_DATA } from '../data/contributors-snapshot';
import type { Locale } from '../data/i18n';
import { GITHUB_DOCS_URL, GITHUB_REPO_URL, type ReleaseInfo } from '../data/releases';
import { getInitials, getMorandiColor } from '../lib/contributors-pool-engine';

interface ContributorsPageProps {
  locale: Locale;
  dark: boolean;
  release: ReleaseInfo;
}

const FEATURED_ROSTER_LIMIT = 12;

function ContributorAvatar({ entry, size }: { entry: ContributorEntry; size: 'md' | 'sm' }) {
  const [failed, setFailed] = useState(false);
  const dim = size === 'md' ? 'w-10 h-10 text-[12px]' : 'w-5 h-5 text-[8.5px]';
  const tierRing =
    size === 'md'
      ? entry.tier === 'core'
        ? 'ring-[1.5px] ring-amber-600/45 dark:ring-amber-400/55'
        : entry.tier === 'active'
          ? 'ring-[1.5px] ring-violet-600/35 dark:ring-violet-400/45'
          : 'ring-1 ring-hairline-strong'
      : 'ring-1 ring-hairline';

  return (
    <span
      className={`relative shrink-0 rounded-full overflow-hidden grid place-items-center font-semibold text-white ${dim} ${tierRing}`}
      style={{ background: getMorandiColor(entry.login) }}
    >
      <span>{getInitials(entry.login)}</span>
      {!failed && (
        <img
          src={entry.avatar}
          alt={entry.login}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}
    </span>
  );
}

export function ContributorsPage({ locale, dark, release }: ContributorsPageProps) {
  const zh = locale === 'zh';
  const [dataset, setDataset] = useState<ContributorsDataset>(BUNDLED_CONTRIBUTORS_DATA);
  const [rosterQuery, setRosterQuery] = useState('');
  const [rosterExpanded, setRosterExpanded] = useState(false);

  // Silent background refresh from R2 contributors.json (falls back cleanly to bundled snapshot)
  useEffect(() => {
    const controller = new AbortController();
    fetchRemoteContributorsData(CONTRIBUTORS_DATA_URL, controller.signal).then((remote) => {
      if (!remote || controller.signal.aborted) return;
      setDataset((prev) =>
        contributorsFingerprint(remote) === contributorsFingerprint(prev) ? prev : remote,
      );
    });
    return () => controller.abort();
  }, []);

  const sortedContributors = useMemo(
    () =>
      [...dataset.contributors].sort(
        (a, b) =>
          b.prs - a.prs || b.contributions - a.contributions || a.firstTagIndex - b.firstTagIndex,
      ),
    [dataset.contributors],
  );

  const normalizedQuery = rosterQuery.trim().replace(/^@+/, '').toLowerCase();
  const filteredContributors = useMemo(() => {
    if (!normalizedQuery) return sortedContributors;
    return sortedContributors.filter((c) => c.login.toLowerCase().includes(normalizedQuery));
  }, [sortedContributors, normalizedQuery]);

  const featured = normalizedQuery
    ? filteredContributors.slice(0, 24)
    : filteredContributors.slice(0, FEATURED_ROSTER_LIMIT);
  const rest = normalizedQuery ? [] : filteredContributors.slice(FEATURED_ROSTER_LIMIT);

  return (
    <main className="relative overflow-hidden pt-[84px] sm:pt-[96px] pb-24 sm:pb-28">
      {/* Subtle feathered watercolor harbor backdrop at page crown (per DESIGN.md) */}
      <div
        className="pointer-events-none select-none absolute inset-x-0 top-0 h-[360px] sm:h-[420px] overflow-hidden hero-art-mask opacity-40 dark:opacity-35"
        aria-hidden="true"
      >
        <img
          src="/art/community-harbor-light.webp"
          alt=""
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-[center_58%] opacity-100 dark:opacity-0 transition-opacity duration-500 ease-out"
        />
        <img
          src="/art/community-harbor-dark.webp"
          alt=""
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-[center_58%] opacity-0 dark:opacity-100 transition-opacity duration-500 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-canvas/70 via-canvas/55 to-canvas" />
      </div>

      {/* Hero Header */}
      <section className="relative z-10 max-w-[1140px] mx-auto px-5 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 sm:pb-10">
          <div className="space-y-3 max-w-[650px]">
            <p className="text-[12.5px] font-medium text-brand-teal">
              {zh
                ? `开源社区 · ${dataset.stats.firstTag} — ${dataset.stats.latestTag}`
                : `Open-Source Community · ${dataset.stats.firstTag} — ${dataset.stats.latestTag}`}
            </p>
            <h1 className="font-display text-[32px] sm:text-[44px] font-bold tracking-[-0.03em] leading-[1.12] text-ink [text-wrap:balance]">
              {zh ? '由社区共同塑造' : 'Shaped by the community'}
            </h1>
            <p className="text-[15px] sm:text-[16px] leading-[1.62] text-ink-secondary">
              {zh
                ? `从 2026-07-26 提交第一行代码至今，${dataset.stats.contributors.toLocaleString()} 位开发者用 ${dataset.stats.prs.toLocaleString()} 个合并 PR 与 ${dataset.stats.commits.toLocaleString()} 次提交，一起把 CodexHost 打磨成了今天的多 Agent 工作台。`
                : `Since the first commit on 2026-07-26, ${dataset.stats.contributors.toLocaleString()} developers have shaped CodexHost through ${dataset.stats.prs.toLocaleString()} merged PRs and ${dataset.stats.commits.toLocaleString()} commits.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-[10px] bg-cta text-cta-ink hover:bg-cta-hover text-[13.5px] font-medium transition-colors"
            >
              <GitHubIcon className="w-4 h-4 shrink-0" />
              <span>{zh ? '在 GitHub 上 Star' : 'Star on GitHub'}</span>
              <span className="opacity-65 tabular-nums font-normal">{release.starsLabel}</span>
            </a>

            <a
              href={`${GITHUB_REPO_URL}/blob/main/CONTRIBUTING.md`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] hero-pill-glass text-[13.5px] font-medium text-ink transition-all"
            >
              <span>{zh ? '参与贡献' : 'Contribute'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted" />
            </a>
          </div>
        </div>

        {/* Centerpiece: Interactive 2D Gravity Pool + Evolution Histogram Timeline */}
        <ContributorsPoolStage dataset={dataset} locale={locale} dark={dark} />
      </section>

      {/* Contributors Roster Wall */}
      <section className="relative z-10 max-w-[1140px] mx-auto px-5 sm:px-6 mt-14 sm:mt-16">
        <div className="pt-10 border-t border-hairline">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-[22px] sm:text-[26px] font-bold tracking-[-0.025em] text-ink">
                {zh ? '共创者名录' : 'Contributors roster'}
              </h2>
              <p className="mt-1 text-[13.5px] text-ink-secondary tabular-nums">
                {zh
                  ? `${dataset.stats.contributors.toLocaleString()} 位贡献者 · ${dataset.stats.prs.toLocaleString()} 个已合并 PR · 跨越 ${dataset.stats.firstTag} — ${dataset.stats.latestTag}`
                  : `${dataset.stats.contributors.toLocaleString()} contributors · ${dataset.stats.prs.toLocaleString()} merged PRs · ${dataset.stats.firstTag} — ${dataset.stats.latestTag}`}
              </p>
            </div>

            <div className="relative w-full sm:w-[230px]">
              <Search
                className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.85}
              />
              <input
                type="text"
                value={rosterQuery}
                onChange={(e) => setRosterQuery(e.target.value)}
                placeholder={zh ? '筛选 @GitHub 名录…' : 'Filter @GitHub roster…'}
                aria-label={zh ? '筛选贡献者名录' : 'Filter contributors roster'}
                className="w-full h-9 pl-8 pr-8 rounded-[9px] bg-surface-card border border-hairline-strong text-[16px] sm:text-[13px] text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand-teal transition-colors"
              />
              {rosterQuery && (
                <button
                  type="button"
                  onClick={() => setRosterQuery('')}
                  aria-label={zh ? '清除筛选' : 'Clear filter'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {featured.length === 0 ? (
            <div className="py-12 text-center text-[13.5px] text-ink-muted rounded-2xl border border-hairline bg-canvas-subtle/60">
              {zh ? `没有找到匹配 “${rosterQuery}” 的贡献者` : `No contributors match “${rosterQuery}”`}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {featured.map((entry) => (
                  <a
                    key={entry.id}
                    href={entry.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-3 p-3.5 rounded-[12px] bg-surface-card shadow-[0_0_0_0.5px_var(--hairline-strong)] hover:shadow-[0_0_0_0.5px_var(--brand-teal)] transition-all min-w-0"
                  >
                    <ContributorAvatar entry={entry} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="text-[13.5px] font-semibold text-ink truncate">
                          @{entry.login}
                        </span>
                        <span className="font-mono text-[11px] text-ink-muted shrink-0">
                          {entry.firstTag}
                        </span>
                      </div>
                      <div className="mt-0.5 font-mono text-[11.5px] text-ink-secondary tabular-nums truncate">
                        {entry.prs > 0
                          ? zh
                            ? `${entry.prs.toLocaleString()} 个 PR · ${entry.contributions.toLocaleString()} 次提交`
                            : `${entry.prs.toLocaleString()} PRs · ${entry.contributions.toLocaleString()} commits`
                          : zh
                            ? `${entry.contributions.toLocaleString()} 次提交`
                            : `${entry.contributions.toLocaleString()} commits`}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-ink-muted opacity-55 group-hover:opacity-100 group-hover:text-ink transition-all shrink-0" />
                  </a>
                ))}
              </div>

              {rest.length > 0 && (
                <div className="mt-6">
                  {rosterExpanded && (
                    <div className="pt-5 border-t border-hairline flex flex-wrap gap-2">
                      {rest.map((entry) => (
                        <a
                          key={entry.id}
                          href={entry.url}
                          target="_blank"
                          rel="noreferrer"
                          title={
                            entry.prs > 0
                              ? `@${entry.login} · ${entry.prs} PR · ${entry.contributions} commits`
                              : `@${entry.login} · ${entry.contributions} commits`
                          }
                          className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-surface-card shadow-[0_0_0_0.5px_var(--hairline-strong)] hover:shadow-[0_0_0_0.5px_var(--brand-teal)] text-[12px] text-ink transition-all max-w-full"
                        >
                          <ContributorAvatar entry={entry} size="sm" />
                          <span className="font-medium truncate max-w-[140px]">{entry.login}</span>
                          <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                            {entry.prs > 0 ? `${entry.prs} PR` : entry.contributions}
                          </span>
                        </a>
                      ))}
                    </div>
                  )}

                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setRosterExpanded((v) => !v)}
                      aria-expanded={rosterExpanded}
                      className="h-9 px-5 rounded-full hero-pill-glass text-[13px] font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer"
                    >
                      {rosterExpanded
                        ? zh
                          ? '收起完整名录'
                          : 'Show fewer'
                        : zh
                          ? `展开全部 ${dataset.stats.contributors.toLocaleString()} 位贡献者`
                          : `Show all ${dataset.stats.contributors.toLocaleString()} contributors`}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Lightweight footer strip */}
          <div className="mt-12 pt-8 border-t border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[13.5px] text-ink-secondary">
            <p>
              {zh
                ? '每一次 Issue 反馈、Harness 适配器 PR 与扩展插件，都在让 CodexHost 更好用。'
                : 'Every issue report, harness adapter PR, and extension helps make CodexHost better.'}
            </p>
            <div className="flex items-center gap-4 shrink-0">
              <a
                href={GITHUB_DOCS_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-ink hover:text-brand-teal transition-colors font-medium"
              >
                <span>{zh ? '开发文档' : 'Docs'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={`${GITHUB_REPO_URL}/pulls`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-brand-teal hover:underline underline-offset-4 font-medium"
              >
                <span>{zh ? '查看 Pull Requests' : 'Browse Pull Requests'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
