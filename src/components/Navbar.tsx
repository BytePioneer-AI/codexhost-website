import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  buildAccountLoginUrl,
  computeUserInitials,
  type WebSessionState,
} from '../data/account';
import { buildRoutePath, COPY, type Locale, type PageKey } from '../data/i18n';
import { GITHUB_REPO_URL } from '../data/releases';
import { CodexHostLogo, GitHubIcon } from './Icons';

interface NavbarProps {
  locale: Locale;
  onToggleLocale: () => void;
  dark: boolean;
  onSetDark: (value: boolean) => void;
  starsLabel: string;
  currentPath: string;
  currentPage: PageKey;
  onNavigate: (path: string) => void;
  session: WebSessionState;
}

export function Navbar({
  locale,
  onToggleLocale,
  dark,
  onSetDark,
  starsLabel,
  currentPage,
  onNavigate,
  session,
}: NavbarProps) {
  const t = COPY[locale].nav;
  const isDownload = currentPage === 'download';
  const isContributors = currentPage === 'contributors';
  const isAccount = currentPage === 'account';
  const isSubpage = isDownload || isContributors || isAccount;
  const homeHref = buildRoutePath('home', locale);
  const downloadHref = buildRoutePath('download', locale);
  const contributorsHref = buildRoutePath('contributors', locale);
  const accountHref = buildRoutePath('account', locale);
  const otherLocale: Locale = locale === 'zh' ? 'en' : 'zh';
  const otherLocaleHref = buildRoutePath(currentPage, otherLocale);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    if (isSubpage) {
      e.preventDefault();
      onNavigate(`${homeHref}${hash}`);
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 h-[60px] transition-[background-color,box-shadow,backdrop-filter] duration-300 ease-out ${
        scrolled || isSubpage
          ? 'bg-canvas/82 backdrop-blur-xl shadow-[0_0.5px_0_0_var(--hairline)]'
          : 'bg-transparent shadow-none'
      }`}
    >
      <div className="max-w-[1160px] mx-auto h-full px-5 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-7">
          <a
            href={homeHref}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(homeHref);
            }}
            className="flex items-center gap-2 text-ink font-display font-bold text-[15.5px] tracking-[-0.02em] shrink-0"
          >
            <CodexHostLogo className="w-6 h-6" />
            <span>CodexHost</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-ink-secondary">
            <a
              href={`${homeHref}#collab`}
              onClick={(e) => handleAnchor(e, '#collab')}
              className="hover:text-ink transition-colors"
            >
              {t.collab}
            </a>
            <a
              href={`${homeHref}#multi-host`}
              onClick={(e) => handleAnchor(e, '#multi-host')}
              className="hover:text-ink transition-colors"
            >
              {t.multiHost}
            </a>
            <a
              href={`${homeHref}#ecosystem`}
              onClick={(e) => handleAnchor(e, '#ecosystem')}
              className="hover:text-ink transition-colors"
            >
              {t.ecosystem}
            </a>
            <a
              href={contributorsHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(contributorsHref);
              }}
              className={`transition-colors ${
                isContributors ? 'text-ink font-semibold' : 'hover:text-ink'
              }`}
            >
              {t.contributors}
            </a>
            <a
              href={`${homeHref}#community`}
              onClick={(e) => handleAnchor(e, '#community')}
              className="hover:text-ink transition-colors"
            >
              {t.community}
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <a
            href={otherLocaleHref}
            hrefLang={otherLocale === 'zh' ? 'zh-CN' : 'en'}
            onClick={(e) => {
              e.preventDefault();
              onToggleLocale();
            }}
            className="text-[13px] font-medium text-ink-secondary hover:text-ink transition-colors px-1.5 py-1 whitespace-nowrap"
            aria-label={locale === 'zh' ? 'Switch to English' : '切换为中文'}
          >
            {t.switchLang}
          </a>

          <button
            type="button"
            onClick={() => onSetDark(!dark)}
            aria-label={dark ? 'Light mode' : 'Dark mode'}
            className="sm:hidden w-8 h-8 rounded-[9px] hero-pill-glass flex items-center justify-center text-ink-secondary hover:text-ink transition-colors shrink-0"
          >
            {dark ? <Sun className="w-3.5 h-3.5" strokeWidth={1.75} /> : <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />}
          </button>

          <div
            className="hidden sm:flex items-center rounded-full hero-pill-glass p-0.5"
            role="group"
            aria-label="Theme"
          >
            <button
              type="button"
              onClick={() => onSetDark(false)}
              aria-label="Light mode"
              aria-pressed={!dark}
              className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                !dark ? 'bg-surface-card text-ink shadow-subtle' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Sun className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => onSetDark(true)}
              aria-label="Dark mode"
              aria-pressed={dark}
              className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                dark ? 'bg-white/15 text-ink' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Moon className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
          </div>

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-medium text-ink hover:opacity-75 transition-opacity px-1"
            aria-label="GitHub repository"
          >
            <GitHubIcon className="w-4 h-4" />
            <span className="tabular-nums">{starsLabel}</span>
          </a>

          {session.status === 'signed-in' && session.user ? (
            <a
              href={accountHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(accountHref);
              }}
              aria-label={t.account}
              title={session.user.displayName}
              className={`inline-flex items-center justify-center w-8 h-8 rounded-full overflow-hidden border text-[12px] font-semibold transition-all shrink-0 ${
                isAccount
                  ? 'border-ink ring-2 ring-ink/15 bg-surface-muted text-ink'
                  : 'border-hairline-strong bg-surface-muted text-ink hover:border-ink/40'
              }`}
            >
              {session.user.avatarUrl && /^https?:\/\//i.test(session.user.avatarUrl) ? (
                <img
                  src={session.user.avatarUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                computeUserInitials(session.user.displayName, session.user.email)
              )}
            </a>
          ) : session.status === 'signed-out' ? (
            <a
              href={buildAccountLoginUrl(locale)}
              className="text-[13px] font-medium text-ink-secondary hover:text-ink transition-colors px-1.5 py-1 whitespace-nowrap"
            >
              {t.signIn}
            </a>
          ) : null}

          <a
            href={downloadHref}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(downloadHref);
            }}
            className={`inline-flex items-center justify-center h-8 px-3.5 rounded-[9px] text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              isDownload
                ? 'hero-pill-glass text-ink'
                : 'bg-cta text-cta-ink hover:bg-cta-hover'
            }`}
          >
            {t.download}
          </a>
        </div>
      </div>
    </header>
  );
}
