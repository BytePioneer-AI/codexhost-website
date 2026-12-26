import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { buildRoutePath, type Locale } from '../data/i18n';
import { BUNDLED_CONTRIBUTORS_DATA } from '../data/contributors-snapshot';
import { GITHUB_DOCS_URL, GITHUB_REPO_URL, TELEGRAM_GROUP_URL } from '../data/releases';
import { GitHubIcon, TelegramIcon, WeChatIcon } from './Icons';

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
              <WeChatIcon className="w-4 h-4 text-[#07C160] shrink-0" />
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

      {/* Direct Community Channels: Scannable WeChat Group QR + Telegram & GitHub cards */}
      <div className="max-w-[1140px] mx-auto px-5 sm:px-6 mt-10 pt-8 border-t border-hairline">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <h3 className="font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] text-ink">
              {zh ? '来群里聊聊' : 'Join the community'}
            </h3>
            <p className="text-[13.5px] text-ink-secondary mt-1">
              {zh
                ? '日常问答、使用技巧、新版本试用与问题反馈都在这里，挑你常用的群就行。'
                : 'Daily Q&A, workflow tips, early previews, and feedback—pick whichever channel you use most.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* WeChat Group QR Card */}
          <div className="md:col-span-5 rounded-[14px] border border-hairline bg-surface-card p-5 flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenWechat}
              aria-label={zh ? '点击放大微信交流群二维码' : 'Click to enlarge WeChat group QR code'}
              className="group relative shrink-0 rounded-[10px] overflow-hidden border border-hairline bg-[#1e1e1f] cursor-pointer transition-transform hover:scale-[1.03]"
            >
              <img
                src="/wechat-contact-qrcode.jpg"
                alt={zh ? '微信交流群二维码' : 'WeChat Group QR Code'}
                width={108}
                height={160}
                decoding="async"
                className="w-[104px] sm:w-[112px] h-auto block"
              />
            </button>
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[15px] text-ink">
                  <WeChatIcon className="w-4 h-4 text-[#07C160] shrink-0" />
                  <span>{zh ? '微信交流群' : 'WeChat Group'}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#07C160]/12 text-[#07C160]">
                  {zh ? '7 天有效' : 'Active'}
                </span>
              </div>
              <p className="text-[13px] leading-[1.55] text-ink-secondary">
                {zh
                  ? '扫码直接进群；如二维码过期或群满，添加个人微信 a28417416（备注「CodexHost」）拉群。'
                  : 'Scan to join directly. If expired or full, add WeChat ID a28417416 with note “CodexHost”.'}
              </p>
              <button
                type="button"
                onClick={onOpenWechat}
                className="inline-flex items-center gap-1 text-[12.5px] font-medium text-brand-teal hover:underline underline-offset-4 cursor-pointer"
              >
                <span>{zh ? '点击放大二维码' : 'Enlarge QR code'}</span>
              </button>
            </div>
          </div>

          {/* Right stacked direct links: Telegram + GitHub */}
          <div className="md:col-span-7 flex flex-col gap-3.5 justify-between">
            <a
              href={TELEGRAM_GROUP_URL}
              target="_blank"
              rel="noreferrer"
              className="group flex-1 rounded-[14px] border border-hairline bg-surface-card hover:border-[#26A5E4]/50 px-5 py-4 flex items-center justify-between gap-4 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-10 h-10 rounded-[11px] bg-[#26A5E4]/12 text-[#26A5E4] flex items-center justify-center shrink-0">
                  <TelegramIcon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[15px] text-ink">
                      {zh ? 'Telegram 群' : 'Telegram'}
                    </span>
                    <span className="font-mono text-[12px] text-ink-muted">@codexhost_ai</span>
                  </div>
                  <p className="text-[13px] text-ink-secondary mt-0.5 truncate">
                    {zh
                      ? '中英文实时交流、玩法分享与新版本推送，永久有效不过期'
                      : 'Live discussion, workflow tips, and release updates — permanent invite link'}
                  </p>
                </div>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 h-8 px-3.5 rounded-[9px] hero-pill-glass text-[13px] font-medium text-ink group-hover:border-[#26A5E4]/40 transition-colors">
                <span>{zh ? '加入' : 'Join'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-65" />
              </span>
            </a>

            <a
              href={`${GITHUB_REPO_URL}/issues`}
              target="_blank"
              rel="noreferrer"
              className="group flex-1 rounded-[14px] border border-hairline bg-surface-card hover:border-hairline-strong px-5 py-4 flex items-center justify-between gap-4 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-10 h-10 rounded-[11px] bg-surface-muted text-ink flex items-center justify-center shrink-0">
                  <GitHubIcon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="font-semibold text-[15px] text-ink">
                    {zh ? 'GitHub Issues & Discussions' : 'GitHub Issues & Discussions'}
                  </div>
                  <p className="text-[13px] text-ink-secondary mt-0.5 truncate">
                    {zh
                      ? '报告 Bug、提新 Agent 适配需求，或查看公开路线图与讨论'
                      : 'Report bugs, request new agent adapters, and follow public discussions'}
                  </p>
                </div>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 h-8 px-3.5 rounded-[9px] hero-pill-glass text-[13px] font-medium text-ink transition-colors">
                <span>{zh ? '前往' : 'Open'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-65" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
