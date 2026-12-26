import { ArrowUpRight, Globe } from 'lucide-react';
import { buildRoutePath, COPY, type Locale } from '../data/i18n';
import {
  GITHUB_DOCS_URL,
  GITHUB_RELEASES_URL,
  GITHUB_REPO_URL,
  TELEGRAM_GROUP_URL,
  type ReleaseInfo,
} from '../data/releases';
import { CodexHostLogo, GitHubIcon, TelegramIcon, WeChatIcon } from './Icons';

interface FooterProps {
  locale: Locale;
  release?: ReleaseInfo;
  onNavigate: (path: string) => void;
  onToggleLocale?: () => void;
  onOpenWechat?: () => void;
}

export function Footer({
  locale,
  release,
  onNavigate,
  onToggleLocale,
  onOpenWechat,
}: FooterProps) {
  const zh = locale === 'zh';
  const t = COPY[locale].footer;
  const homeHref = buildRoutePath('home', locale);
  const downloadHref = buildRoutePath('download', locale);
  const contributorsHref = buildRoutePath('contributors', locale);
  const tag = release?.tag ?? 'v0.48.1';

  return (
    <footer className="relative overflow-hidden border-t border-hairline bg-canvas dark:bg-[#0d1016] pt-16 sm:pt-20">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-7">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-12 gap-10 pb-14">
          {/* Brand column */}
          <div className="col-span-2 sm:col-span-4 lg:col-span-4 space-y-4">
            <a
              href={homeHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(homeHref);
              }}
              className="inline-flex items-center gap-2.5 text-ink font-display font-bold text-[17px] tracking-[-0.025em]"
            >
              <CodexHostLogo className="w-[26px] h-[26px]" />
              <span>CodexHost</span>
            </a>

            <p className="text-[13.5px] leading-[1.65] text-ink-secondary max-w-[290px]">
              {zh
                ? '把 20+ 款编程 Agent 收进一个安静顺手的工作台。开源免费，本地优先。'
                : 'One calm, native harbor for 20+ coding agents. Open source, free, and local-first.'}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="px-2.5 py-1 rounded-full hero-pill-glass text-[11.5px] font-medium text-ink-secondary">
                {zh ? 'LGPL-3.0 开源' : 'LGPL-3.0 OSS'}
              </span>
              <span className="px-2.5 py-1 rounded-full hero-pill-glass font-mono text-[11.5px] font-medium text-ink-secondary">
                {tag}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="w-9 h-9 rounded-[10px] hero-pill-glass flex items-center justify-center text-ink-secondary hover:text-ink transition-colors"
              >
                <GitHubIcon className="w-4 h-4" />
              </a>
              <a
                href={TELEGRAM_GROUP_URL}
                target="_blank"
                rel="noreferrer"
                aria-label={zh ? 'Telegram 群' : 'Telegram'}
                className="w-9 h-9 rounded-[10px] hero-pill-glass flex items-center justify-center text-[#26A5E4] hover:text-ink transition-colors"
              >
                <TelegramIcon className="w-4 h-4" />
              </a>
              {onOpenWechat && (
                <button
                  type="button"
                  onClick={onOpenWechat}
                  aria-label={zh ? '微信交流群' : 'WeChat Group'}
                  className="w-9 h-9 rounded-[10px] hero-pill-glass flex items-center justify-center text-[#07C160] hover:text-ink transition-colors cursor-pointer"
                >
                  <WeChatIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Product */}
          <div className="lg:col-span-2 space-y-3 text-[13.5px]">
            <div className="font-semibold text-ink">{zh ? '产品' : 'Product'}</div>
            <ul className="space-y-2.5 text-ink-secondary">
              <li>
                <a
                  href={downloadHref}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(downloadHref);
                  }}
                  className="hover:text-ink transition-colors"
                >
                  {t.download}
                </a>
              </li>
              <li>
                <a href={`${homeHref}#collab`} className="hover:text-ink transition-colors">
                  {zh ? '多 Agent 协作' : 'Multi-Agent Collab'}
                </a>
              </li>
              <li>
                <a href={`${homeHref}#multi-host`} className="hover:text-ink transition-colors">
                  {zh ? '多机互联' : 'Multi-Host Mesh'}
                </a>
              </li>
              <li>
                <a
                  href={GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-ink transition-colors"
                >
                  {t.changelog}
                </a>
              </li>
            </ul>
          </div>

          {/* Docs & Workbench */}
          <div className="lg:col-span-3 space-y-3 text-[13.5px]">
            <div className="font-semibold text-ink">{zh ? '文档与能力' : 'Documentation'}</div>
            <ul className="space-y-2.5 text-ink-secondary">
              <li>
                <a href={`${homeHref}#dual-mode`} className="hover:text-ink transition-colors">
                  {zh ? '三端实时同步' : '3-Client Live Sync'}
                </a>
              </li>
              <li>
                <a href={`${homeHref}#ecosystem`} className="hover:text-ink transition-colors">
                  {zh ? '原生能力与扩展' : 'Native & Plugins'}
                </a>
              </li>
              <li>
                <a
                  href={GITHUB_DOCS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-ink transition-colors"
                >
                  <span>{t.docs}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href={`${downloadHref}#mobile`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`${downloadHref}#mobile`);
                  }}
                  className="hover:text-ink transition-colors"
                >
                  {zh ? '手机端与远程' : 'Mobile & Remote'}
                </a>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div className="lg:col-span-3 space-y-3 text-[13.5px]">
            <div className="font-semibold text-ink">{zh ? '开源与社区' : 'Open Source'}</div>
            <ul className="space-y-2.5 text-ink-secondary">
              <li>
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-ink transition-colors"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href={TELEGRAM_GROUP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-ink transition-colors"
                >
                  <span>{zh ? 'Telegram 群' : 'Telegram'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </a>
              </li>
              {onOpenWechat && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenWechat}
                    className="hover:text-ink transition-colors cursor-pointer"
                  >
                    {zh ? '微信交流群' : 'WeChat Group'}
                  </button>
                </li>
              )}
              <li>
                <a
                  href={contributorsHref}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(contributorsHref);
                  }}
                  className="hover:text-ink transition-colors"
                >
                  {zh ? '贡献者墙' : 'Contributors'}
                </a>
              </li>
              <li>
                <a
                  href={`${GITHUB_REPO_URL}/issues`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-ink transition-colors"
                >
                  <span>{zh ? '反馈问题' : 'Report an issue'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom meta strip */}
        <div className="border-t border-hairline py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12.5px] text-ink-muted">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>© {new Date().getFullYear()} CodexHost</span>
            <span aria-hidden="true">·</span>
            <span>{tag}</span>
            <span aria-hidden="true">·</span>
            <span>{t.license}</span>
          </div>

          {onToggleLocale && (
            <button
              type="button"
              onClick={onToggleLocale}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[9px] hero-pill-glass text-[12.5px] text-ink-secondary hover:text-ink transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 opacity-75" />
              <span>{zh ? '简体中文 · English' : 'English · 简体中文'}</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
