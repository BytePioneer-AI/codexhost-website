import { ArrowRight, ArrowUpRight, MessageSquare } from 'lucide-react';
import { buildRoutePath, type Locale } from '../data/i18n';
import { BUNDLED_CONTRIBUTORS_DATA } from '../data/contributors-snapshot';
import { GITHUB_DOCS_URL, GITHUB_REPO_URL, TELEGRAM_GROUP_URL } from '../data/releases';
import { GitHubIcon, TelegramIcon } from './Icons';

interface Contributor {
  login: string;
  avatar: string;
  url: string;
}

const REAL_CONTRIBUTORS: Contributor[] = [
  { login: 'BytePioneer-AI', avatar: '/avatars/BytePioneer-AI.webp', url: 'https://github.com/BytePioneer-AI' },
  { login: 'mouzhi', avatar: '/avatars/mouzhi.webp', url: 'https://github.com/mouzhi' },
  { login: 'gy212', avatar: '/avatars/gy212.webp', url: 'https://github.com/gy212' },
  { login: 'hhucz', avatar: '/avatars/hhucz.webp', url: 'https://github.com/hhucz' },
  { login: 'ump45nose', avatar: '/avatars/ump45nose.webp', url: 'https://github.com/ump45nose' },
  { login: 'koeria', avatar: '/avatars/koeria.webp', url: 'https://github.com/koeria' },
  { login: 'bwndlct', avatar: '/avatars/bwndlct.webp', url: 'https://github.com/bwndlct' },
  { login: 'YanYunCY', avatar: '/avatars/YanYunCY.webp', url: 'https://github.com/YanYunCY' },
  { login: 'omsd512-W', avatar: '/avatars/omsd512-W.webp', url: 'https://github.com/omsd512-W' },
  { login: 'lpmasser', avatar: '/avatars/lpmasser.webp', url: 'https://github.com/lpmasser' },
  { login: 'sduhantao-maker', avatar: '/avatars/sduhantao-maker.webp', url: 'https://github.com/sduhantao-maker' },
  { login: 'zxd-666', avatar: '/avatars/zxd-666.webp', url: 'https://github.com/zxd-666' },
  { login: 'yuanruoyu515', avatar: '/avatars/yuanruoyu515.webp', url: 'https://github.com/yuanruoyu515' },
  { login: 'paiwoo', avatar: '/avatars/paiwoo.webp', url: 'https://github.com/paiwoo' },
  { login: 'NymphPhysics', avatar: '/avatars/NymphPhysics.webp', url: 'https://github.com/NymphPhysics' },
  { login: 'BreezeDoo', avatar: '/avatars/BreezeDoo.webp', url: 'https://github.com/BreezeDoo' },
  { login: 'BeiLuoqu', avatar: '/avatars/BeiLuoqu.webp', url: 'https://github.com/BeiLuoqu' },
  { login: 'ChaceLyee2101', avatar: '/avatars/ChaceLyee2101.webp', url: 'https://github.com/ChaceLyee2101' },
  { login: 'fs-lx', avatar: '/avatars/fs-lx.webp', url: 'https://github.com/fs-lx' },
];

interface CommunitySectionProps {
  locale: Locale;
  starsLabel: string;
  onOpenWechat: () => void;
  onNavigate?: (path: string) => void;
}

export function CommunitySection({ locale, starsLabel, onOpenWechat, onNavigate }: CommunitySectionProps) {
  const zh = locale === 'zh';
  const contributorsHref = buildRoutePath('contributors', locale);
  const totalCount = BUNDLED_CONTRIBUTORS_DATA.stats.contributors;

  return (
    <section id="community" className="section-band pt-10 sm:pt-14 pb-20 sm:pb-24 scroll-mt-16 overflow-hidden">
      {/* Compact four-edge feathered watercolor twin-otters panorama — fits cleanly above 2-col OSS story in one screen */}
      <div className="relative max-w-[1160px] mx-auto h-[250px] sm:h-[320px] lg:h-[360px] chapter-band-4edge overflow-hidden">
        <img
          src="/art/community-harbor-light.webp"
          alt={zh ? 'CodexHost 开源社区：两只海港水獭并肩坐在木码头守护发光折纸小船' : 'CodexHost open-source community: twin harbor otters on a wooden pier beside a glowing origami boat'}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-[center_62%] opacity-100 dark:opacity-0 transition-opacity duration-500 ease-out"
        />
        <img
          src="/art/community-harbor-dark.webp"
          alt={zh ? 'CodexHost 开源社区：夜色灯塔下两只海港水獭并肩守护发光折纸小船' : 'CodexHost open-source community: twin harbor otters under the nocturnal lighthouse beside a glowing origami boat'}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-[center_62%] opacity-0 dark:opacity-100 transition-opacity duration-500 ease-out"
        />
      </div>

      {/* Open unboxed 2-column open-source story & instant-loading local contributor wall */}
      <div className="max-w-[1140px] mx-auto px-5 sm:px-6 pt-6 sm:pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2.5">
            <p className="text-[12.5px] font-medium text-brand-teal">
              {zh ? '开源社区 · LGPL-3.0' : 'Open Source · LGPL-3.0'}
            </p>
            <h2 className="font-display text-[28px] sm:text-[36px] font-bold tracking-[-0.028em] leading-[1.15] text-ink [text-wrap:balance]">
              {zh ? '开源透明，与社区共同打磨' : 'Open source, built in the open'}
            </h2>
            <p className="text-[15px] leading-[1.66] text-ink-secondary max-w-[490px]">
              {zh
                ? '独立桌面端、本地 Host 守护进程、Web 与移动端全部在 GitHub 开源。无第三方中转，欢迎提交 Issue、PR 或发布你的 Harness 与桌面扩展。'
                : 'Standalone desktop client, local Host daemon, Web UI, and mobile shell are open source on GitHub—zero third-party proxy, built with community contributors.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-[10px] bg-cta text-cta-ink hover:bg-cta-hover text-[13.5px] font-medium transition-colors"
            >
              <GitHubIcon className="w-4 h-4 shrink-0" />
              <span>{zh ? '在 GitHub 上 Star' : 'Star on GitHub'}</span>
              <span className="opacity-65 tabular-nums font-normal">{starsLabel}</span>
            </a>

            <a
              href={TELEGRAM_GROUP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-[10px] hero-pill-glass text-[13.5px] font-medium text-ink transition-all"
            >
              <TelegramIcon className="w-4 h-4 text-[#26A5E4] shrink-0" />
              <span>{zh ? 'Telegram 群' : 'Telegram'}</span>
            </a>

            <button
              type="button"
              onClick={onOpenWechat}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-[10px] hero-pill-glass text-[13.5px] font-medium text-ink transition-all cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-brand-teal shrink-0" strokeWidth={1.85} />
              <span>{zh ? '微信交流群' : 'WeChat Group'}</span>
            </button>

            <a
              href={GITHUB_DOCS_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 h-10 px-3 rounded-[10px] text-[13.5px] font-medium text-ink-secondary hover:text-ink transition-colors"
            >
              <span>{zh ? '技术文档' : 'Docs'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-65" />
            </a>
          </div>
        </div>

        {/* Right: Real GitHub contributor wall linking to the interactive contributors page */}
        <div className="lg:col-span-6 lg:border-l lg:border-hairline lg:pl-10 space-y-4">
          <div className="flex items-center justify-between text-[12.5px]">
            <span className="font-medium text-ink-secondary tabular-nums">
              {zh ? `${totalCount} 位活跃贡献者` : `${totalCount} Contributors`}
            </span>
            <a
              href={contributorsHref}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate(contributorsHref);
                }
              }}
              className="inline-flex items-center gap-1 text-brand-teal hover:underline underline-offset-4 font-medium"
            >
              <span>{zh ? '查看全部与演进时间轴' : 'Explore all & timeline'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 xl:grid-cols-10 gap-2.5">
            {REAL_CONTRIBUTORS.map((c) => (
              <a
                key={c.login}
                href={c.url}
                target="_blank"
                rel="noreferrer"
                title={`@${c.login}`}
                className="aspect-square rounded-full overflow-hidden border border-hairline-strong bg-surface-muted transition-transform duration-200 hover:scale-110 hover:z-10 hover:border-brand-teal"
              >
                <img
                  src={c.avatar}
                  alt={c.login}
                  width={48}
                  height={48}
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </a>
            ))}
            <a
              href={contributorsHref}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate(contributorsHref);
                }
              }}
              title={zh ? `查看全部 ${totalCount} 位贡献者` : `View all ${totalCount} contributors`}
              className="aspect-square rounded-full border border-hairline-strong bg-surface-muted hover:border-brand-teal flex items-center justify-center font-mono text-[11px] font-semibold text-ink-secondary hover:text-brand-teal transition-all hover:scale-110"
            >
              +{Math.max(1, totalCount - REAL_CONTRIBUTORS.length)}
            </a>
          </div>

          <p className="text-[12.5px] leading-[1.55] text-ink-muted">
            {zh
              ? '每一次 Issue 反馈、适配器 PR 与扩展插件，都在让这套工作台更顺手。'
              : 'Every bug report, harness adapter, and extension helps shape CodexHost.'}
          </p>
        </div>
      </div>
    </section>
  );
}
