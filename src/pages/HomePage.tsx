import { useEffect, useState } from 'react';
import { ChevronRight, MessageSquare, X } from 'lucide-react';
import { buildRoutePath, COPY, type Locale } from '../data/i18n';
import { FLAGSHIP_AGENTS } from '../data/agents';
import {
  GITHUB_DOCS_URL,
  GITHUB_REPO_URL,
  TELEGRAM_GROUP_URL,
  type ArchKey,
  type OsKey,
  type ReleaseInfo,
} from '../data/releases';
import { GitHubIcon, OsIcon, TelegramIcon } from '../components/Icons';
import { HeroShowcase } from '../components/HeroShowcase';
import { ThreeClientSyncStage } from '../components/ThreeClientSyncStage';
import { DelegationFlowStage } from '../components/DelegationFlowStage';
import { MultiHostStage } from '../components/MultiHostStage';
import { EcosystemShowcase } from '../components/EcosystemShowcase';
import { CommunitySection } from '../components/CommunitySection';

interface HomePageProps {
  locale: Locale;
  release: ReleaseInfo;
  visitorOs: { os: OsKey; arch: ArchKey };
  onNavigate: (path: string) => void;
}

export function HomePage({ locale, release, visitorOs, onNavigate }: HomePageProps) {
  const t = COPY[locale];
  const zh = locale === 'zh';
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    if (!qrOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQrOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [qrOpen]);

  const primaryDownloadLabel = t.hero.downloadOs[visitorOs.os];
  const downloadHref = buildRoutePath('download', locale);

  return (
    <main>
      {/* SECTION 1: ARCHITECTURAL HARBOR HERO (A2 — unobstructed distant lighthouse horizon + clean centered workbench) */}
      <section className="relative overflow-hidden hero-harbor-stage pt-[92px] sm:pt-[110px] pb-20 sm:pb-28 px-5 sm:px-6">
        <div
          className="pointer-events-none select-none absolute inset-x-0 top-0 h-[760px] sm:h-[840px] lg:h-[900px] overflow-hidden hero-art-mask"
          aria-hidden="true"
        >
          <img
            src="/art/hero-horizon-light.webp"
            alt=""
            decoding="sync"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover object-[center_45%] opacity-100 dark:opacity-0 transition-opacity duration-500 ease-out"
          />
          <img
            src="/art/hero-horizon-dark.webp"
            alt=""
            decoding="sync"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover object-[center_45%] opacity-0 dark:opacity-100 transition-opacity duration-500 ease-out"
          />
          {/* Gentle top veil so navbar and release pill blend cleanly into the sky */}
          <div className="absolute inset-x-0 top-0 h-[160px] bg-gradient-to-b from-[#f7f9fb]/80 to-transparent dark:from-[#11141b]/75 dark:to-transparent" />
        </div>

        <div className="relative z-10 max-w-[1160px] mx-auto text-center">
          {/* Release pill */}
          <a
            href={release.releaseUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full hero-pill-glass pl-2 pr-3 py-1 text-[12.5px] text-ink-secondary hover:text-ink transition-all"
          >
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-brand-teal/12 border border-brand-teal/25 font-mono text-[11.5px] font-semibold text-brand-teal">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" aria-hidden="true" />
              {release.tag}
            </span>
            <span className="truncate max-w-[230px] sm:max-w-none">{t.hero.releaseNote}</span>
            <ChevronRight className="w-3.5 h-3.5 text-ink-muted shrink-0" />
          </a>

          {/* Primary Headline */}
          <h1 className="mt-6 font-display text-[34px] sm:text-[48px] lg:text-[58px] font-bold tracking-[-0.036em] leading-[1.12] text-ink max-w-[920px] mx-auto [text-wrap:balance]">
            {zh ? (
              <>
                <span className="sm:whitespace-nowrap">Codex 级界面体验，</span>
                <br className="hidden sm:inline" />
                <span className="sm:whitespace-nowrap">真正好用的多 Agent 协作工作台</span>
              </>
            ) : (
              <>
                <span className="sm:whitespace-nowrap">Codex-grade interface.</span>
                <br className="hidden sm:inline" />{' '}
                <span className="sm:whitespace-nowrap">Multi-agent collaboration that just works.</span>
              </>
            )}
          </h1>

          {/* Subtitle (kept under 75ch measure) */}
          <p className="mt-5 text-[15.5px] sm:text-[17px] leading-[1.62] text-ink-secondary max-w-[660px] mx-auto [text-wrap:balance]">
            {t.hero.subtitle}
          </p>

          {/* CTA Buttons */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href={downloadHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(downloadHref);
              }}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-[10px] bg-cta text-cta-ink hover:bg-cta-hover text-[14.5px] font-semibold transition-all shadow-[0_10px_28px_-12px_rgba(11,22,35,0.4)] dark:shadow-[0_12px_28px_-12px_rgba(0,0,0,0.75)]"
            >
              <OsIcon os={visitorOs.os} className="w-4 h-4 shrink-0" />
              <span>{primaryDownloadLabel}</span>
            </a>
            <a
              href={downloadHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(downloadHref);
              }}
              className="inline-flex items-center justify-center gap-1.5 h-11 px-5 rounded-[10px] hero-pill-glass text-ink text-[14.5px] font-medium transition-all"
            >
              <span>{t.hero.otherPlatformsCta}</span>
              <ChevronRight className="w-4 h-4 text-ink-muted shrink-0" />
            </a>
          </div>

          {/* Restrained monochrome-first flagship Agent strip */}
          <div
            className="mt-5 flex items-center justify-center gap-x-3 sm:gap-x-4"
            aria-label="Supported coding agents"
          >
            {FLAGSHIP_AGENTS.map((agent, idx) => (
              <img
                key={agent.id}
                src={agent.icon}
                alt={agent.name}
                title={agent.name}
                width={17}
                height={17}
                className={`w-[17px] h-[17px] rounded-[3px] object-contain grayscale opacity-55 hover:grayscale-0 hover:opacity-100 transition-all duration-200 ${
                  idx >= 9 ? 'hidden sm:block' : ''
                } ${agent.invertInDark ? 'dark:invert' : ''}`}
              />
            ))}
            <span className="text-[12px] font-mono text-ink-muted sm:hidden">+9</span>
            <span className="text-[12px] font-mono text-ink-muted hidden sm:inline">
              {t.hero.moreAgents}
            </span>
          </div>

          {/* Floating Real Workbench Showcase (tabs above window, caption below) */}
          <div className="mt-8 sm:mt-9">
            <HeroShowcase locale={locale} />
          </div>
        </div>
      </section>

      {/* SECTION 2: ONE HOST, LIVE 3-CLIENT SYNC — Asymmetric editorial header + unboxed live stage */}
      <section id="dual-mode" className="section-band py-24 sm:py-28 px-5 sm:px-6 scroll-mt-16">
        <div className="max-w-[1140px] mx-auto space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end">
            <div className="lg:col-span-6 space-y-2.5">
              <p className="text-[12.5px] font-medium text-brand-teal">{t.dualForm.eyebrow}</p>
              <h2 className="font-display text-[30px] sm:text-[38px] font-bold tracking-[-0.028em] leading-[1.15] text-ink [text-wrap:balance]">
                {t.dualForm.title}
              </h2>
            </div>
            <p className="lg:col-span-6 text-[15px] leading-[1.66] text-ink-secondary max-w-[480px] lg:ml-auto lg:text-right">
              {t.dualForm.lead}
            </p>
          </div>

          <ThreeClientSyncStage locale={locale} />
        </div>
      </section>

      {/* SECTION 3: MULTI-AGENT COLLABORATION — Compact 4-animal lantern terrace band + live 1->4->1 stage in one screen */}
      <section id="collab" className="pt-10 sm:pt-14 pb-20 sm:pb-24 bg-canvas scroll-mt-16 overflow-hidden">
        <div className="relative max-w-[1160px] mx-auto md:min-h-[320px] md:flex md:items-center">
          <div
            className="pointer-events-none select-none relative w-full aspect-[1344/556] md:aspect-auto md:absolute md:inset-0 chapter-band-4edge overflow-hidden"
            aria-hidden="true"
          >
            <img
              src="/art/chapter-collab-light.webp"
              alt=""
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center md:object-[center_64%] opacity-100 dark:opacity-0 transition-opacity duration-500 ease-out"
            />
            <img
              src="/art/chapter-collab-dark.webp"
              alt=""
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center md:object-[center_64%] opacity-0 dark:opacity-100 transition-opacity duration-500 ease-out"
            />
          </div>

          <div className="relative z-10 w-full px-5 sm:px-8 pt-4 pb-2 md:py-10">
            <div className="md:art-text-halo max-w-[430px] md:ml-auto space-y-2.5 text-left">
              <p className="text-[12.5px] font-medium text-brand-teal">{t.collab.eyebrow}</p>
              <h2 className="font-display text-[28px] sm:text-[36px] font-bold tracking-[-0.028em] leading-[1.15] text-ink [text-wrap:balance]">
                {t.collab.title}
              </h2>
              <p className="text-[14.5px] leading-[1.64] text-ink-secondary">
                {t.collab.lead}
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-[1140px] mx-auto px-5 sm:px-6 pt-5 sm:pt-7">
          <DelegationFlowStage locale={locale} />
        </div>
      </section>

      {/* SECTION 4: MULTI-HOST MESH & MOBILE — Compact multi-animal valley crossing band + live topology in one screen */}
      <section id="multi-host" className="section-band pt-10 sm:pt-14 pb-20 sm:pb-24 scroll-mt-16 overflow-hidden">
        <div className="relative max-w-[1180px] mx-auto md:min-h-[320px] md:flex md:items-center">
          <div
            className="pointer-events-none select-none relative w-full aspect-[1344/520] md:aspect-auto md:absolute md:inset-0 chapter-band-4edge overflow-hidden"
            aria-hidden="true"
          >
            <img
              src="/art/chapter-mesh-light.webp"
              alt=""
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center md:object-[center_58%] opacity-100 dark:opacity-0 transition-opacity duration-500 ease-out"
            />
            <img
              src="/art/chapter-mesh-dark.webp"
              alt=""
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center md:object-[center_58%] opacity-0 dark:opacity-100 transition-opacity duration-500 ease-out"
            />
          </div>

          <div className="relative z-10 w-full px-5 sm:px-8 pt-4 pb-2 md:py-8 md:-mt-8">
            <div className="md:art-text-halo max-w-[440px] md:ml-auto space-y-2.5 text-left">
              <p className="text-[12.5px] font-medium text-brand-teal">{t.multiHost.eyebrow}</p>
              <h2 className="font-display text-[28px] sm:text-[36px] font-bold tracking-[-0.028em] leading-[1.15] text-ink [text-wrap:balance]">
                {t.multiHost.title}
              </h2>
              <p className="text-[14.5px] leading-[1.64] text-ink-secondary">
                {t.multiHost.lead}
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-[1140px] mx-auto px-5 sm:px-6 pt-5 sm:pt-7">
          <MultiHostStage locale={locale} onNavigate={onNavigate} />
        </div>
      </section>

      {/* SECTION 5: NATIVE CAPABILITIES & EXTENSIONS — 5 Bespoke Code-Rendered Micro-UI Cards */}
      <section id="ecosystem" className="py-24 sm:py-28 px-5 sm:px-6 bg-canvas scroll-mt-16">
        <div className="max-w-[1140px] mx-auto space-y-12">
          <div className="max-w-[660px] mx-auto text-center space-y-3">
            <p className="text-[12.5px] font-medium text-brand-teal">{t.native.eyebrow}</p>
            <h2 className="font-display text-[30px] sm:text-[38px] font-bold tracking-[-0.028em] leading-[1.15] text-ink [text-wrap:balance]">
              {t.native.title}
            </h2>
            <p className="text-[15px] leading-[1.66] text-ink-secondary [text-wrap:balance]">
              {t.native.lead}
            </p>
          </div>

          <EcosystemShowcase locale={locale} />
        </div>
      </section>

      {/* SECTION 6: OPEN-SOURCE COMMUNITY — Full Unobstructed Architectural Origami Harbor Showcase */}
      <CommunitySection
        locale={locale}
        starsLabel={release.starsLabel}
        onOpenWechat={() => setQrOpen(true)}
        onNavigate={onNavigate}
      />

      {/* SECTION 7: EDITORIAL FLAT 2-COLUMN FAQ */}
      <section className="py-24 sm:py-28 px-5 sm:px-6 bg-canvas">
        <div className="max-w-[1140px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-[12.5px] font-medium text-brand-teal">{t.faq.eyebrow}</p>
            <h2 className="font-display text-[28px] sm:text-[34px] font-bold tracking-[-0.028em] leading-[1.15] text-ink">
              {t.faq.title}
            </h2>
            <p className="text-[14px] leading-[1.62] text-ink-secondary">
              {zh ? (
                <>
                  还有其他疑问？查看{' '}
                  <a
                    href={GITHUB_DOCS_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-teal hover:underline underline-offset-4"
                  >
                    技术文档
                  </a>
                  ，加入{' '}
                  <a
                    href={TELEGRAM_GROUP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-teal hover:underline underline-offset-4"
                  >
                    Telegram 群
                  </a>{' '}
                  或{' '}
                  <button
                    type="button"
                    onClick={() => setQrOpen(true)}
                    className="text-brand-teal hover:underline underline-offset-4 cursor-pointer"
                  >
                    微信交流群
                  </button>
                  。
                </>
              ) : (
                <>
                  Have more questions? Check the{' '}
                  <a
                    href={GITHUB_DOCS_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-teal hover:underline underline-offset-4"
                  >
                    docs
                  </a>
                  , or join{' '}
                  <a
                    href={TELEGRAM_GROUP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-teal hover:underline underline-offset-4"
                  >
                    Telegram
                  </a>{' '}
                  or the{' '}
                  <button
                    type="button"
                    onClick={() => setQrOpen(true)}
                    className="text-brand-teal hover:underline underline-offset-4 cursor-pointer"
                  >
                    WeChat group
                  </button>
                  .
                </>
              )}
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
            {t.faq.items.map((item) => (
              <div key={item.q} className="pt-5 border-t border-hairline space-y-2.5">
                <h3 className="text-[15.5px] font-semibold leading-[1.4] text-ink">
                  {item.q}
                </h3>
                <p className="text-[14px] leading-[1.66] text-ink-secondary">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: CLOSING HARBOR FINALE CTA — Compact floating smiling otter holding warm pearl below upper-sky CTA */}
      <section className="relative overflow-hidden bg-canvas pt-14 sm:pt-16 pb-[250px] sm:pb-[290px] lg:pb-[320px] px-5 sm:px-6">
        <div
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 top-0 max-w-[1320px] mx-auto chapter-band-4edge overflow-hidden"
          aria-hidden="true"
        >
          <img
            src="/art/closing-harbor-light.webp"
            alt=""
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-[center_82%] opacity-100 dark:opacity-0 transition-opacity duration-500 ease-out"
          />
          <img
            src="/art/closing-harbor-dark.webp"
            alt=""
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-[center_82%] opacity-0 dark:opacity-100 transition-opacity duration-500 ease-out"
          />
          {/* Clean upper sky veil keeping closing headline & buttons razor sharp */}
          <div className="absolute inset-x-0 top-0 h-[52%] bg-gradient-to-b from-[#f7f9fb]/92 via-[#f7f9fb]/50 to-transparent dark:from-[#11141b]/88 dark:via-[#11141b]/44 to-transparent" />
        </div>

        <div className="relative z-10 art-text-halo max-w-[680px] mx-auto text-center space-y-4">
          <div className="space-y-2">
            <h2 className="font-display text-[28px] sm:text-[36px] font-bold tracking-[-0.03em] leading-[1.15] text-ink [text-wrap:balance]">
              {t.bottomCta.title}
            </h2>
            <p className="text-[14.5px] text-ink-secondary">{t.bottomCta.subtitle}</p>
          </div>

          <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
            <a
              href={downloadHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(downloadHref);
              }}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-[10px] bg-cta text-cta-ink hover:bg-cta-hover text-[14.5px] font-semibold transition-all shadow-[0_10px_28px_-12px_rgba(11,22,35,0.4)] dark:shadow-[0_12px_28px_-12px_rgba(0,0,0,0.75)]"
            >
              <OsIcon os={visitorOs.os} className="w-4 h-4" />
              <span>{primaryDownloadLabel}</span>
            </a>
            <a
              href={downloadHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(downloadHref);
              }}
              className="inline-flex items-center justify-center h-11 px-5 rounded-[10px] hero-pill-glass text-ink text-[14.5px] font-medium transition-all"
            >
              {t.bottomCta.otherPlatforms}
            </a>
          </div>

          <div className="pt-1 flex flex-wrap items-center justify-center gap-5 text-[13px] text-ink-secondary">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
            >
              <GitHubIcon className="w-3.5 h-3.5" />
              <span>{t.community.githubLink}</span>
            </a>
            <span className="text-ink-muted/50" aria-hidden="true">/</span>
            <a
              href={TELEGRAM_GROUP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
            >
              <TelegramIcon className="w-3.5 h-3.5 text-[#26A5E4]" />
              <span>{t.community.telegramTitle}</span>
            </a>
            <span className="text-ink-muted/50" aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-ink transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-brand-teal" />
              <span>{t.community.wechatTitle}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Minimal QR Modal with soft backdrop & scale entrance */}
      {qrOpen && (
        <div
          className="modal-backdrop-in fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          aria-label={t.community.wechatModalTitle}
          onClick={() => setQrOpen(false)}
        >
          <div
            className="modal-panel-in w-full max-w-[340px] rounded-[16px] bg-surface-card border border-hairline-strong p-6 text-center space-y-4 shadow-hero-window"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15.5px] font-semibold text-ink">
                {t.community.wechatModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                aria-label={t.community.close}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-hairline bg-[#191919] inline-block">
              <img
                src="/wechat-contact-qrcode.jpg"
                alt={t.community.wechatTitle}
                width={220}
                height={334}
                className="w-[220px] h-auto max-h-[340px] block"
              />
            </div>
            <p className="text-[13px] leading-[1.55] text-ink-secondary">
              {t.community.wechatModalDesc}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
