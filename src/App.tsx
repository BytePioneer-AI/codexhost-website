import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { X } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { TelegramIcon } from './components/Icons';
import { HomePage } from './pages/HomePage';
import { DownloadPage } from './pages/DownloadPage';
import { ContributorsPage } from './pages/ContributorsPage';
import { AccountPage } from './pages/AccountPage';
import { fetchWebSession, type WebSessionState } from './data/account';
import {
  buildRoutePath,
  COPY,
  PAGE_TITLES,
  parseRoute,
  type Locale,
  type PageKey,
} from './data/i18n';
import {
  detectVisitorOs,
  detectVisitorOsAsync,
  fetchLiveRelease,
  getInitialRelease,
  TELEGRAM_GROUP_URL,
  type ReleaseInfo,
  type VisitorOsDetection,
} from './data/releases';

interface AppProps {
  initialPathname?: string;
  initialLocale?: Locale;
  initialRelease?: ReleaseInfo;
}

export function App({ initialPathname, initialLocale, initialRelease }: AppProps = {}) {
  const initialRoute = parseRoute(
    initialPathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/'),
  );

  const [page, setPage] = useState<PageKey>(initialRoute.page);
  const [locale, setLocale] = useState<Locale>(
    initialLocale ?? (initialRoute.pathLocale ?? 'zh'),
  );
  const [dark, setDark] = useState<boolean>(false);
  const [themeReady, setThemeReady] = useState<boolean>(false);
  const [qrOpen, setQrOpen] = useState<boolean>(false);
  const [release, setRelease] = useState<ReleaseInfo>(() => initialRelease ?? getInitialRelease());
  const [visitorOs, setVisitorOs] = useState<VisitorOsDetection>({
    os: 'macos',
    arch: 'arm64',
    archDetected: false,
  });
  const [session, setSession] = useState<WebSessionState>({
    status: 'loading',
    user: null,
    isAdmin: false,
    csrfToken: '',
  });

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetchWebSession();
      if (res.authenticated && res.user) {
        setSession({
          status: 'signed-in',
          user: res.user,
          isAdmin: Boolean(res.isAdmin),
          csrfToken: res.csrfToken || '',
        });
      } else {
        setSession({ status: 'signed-out', user: null, isAdmin: false, csrfToken: '' });
      }
    } catch {
      setSession({ status: 'signed-out', user: null, isAdmin: false, csrfToken: '' });
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    let cancelled = false;
    let preferDark = document.documentElement.classList.contains('dark');
    try {
      const saved = localStorage.getItem('codexhost-theme');
      if (saved === 'dark') {
        preferDark = true;
      } else if (saved === 'light') {
        preferDark = false;
      } else if (window.matchMedia) {
        preferDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
    } catch {
      // ignore storage failures
    }
    setDark(preferDark);
    setThemeReady(true);
    setVisitorOs(detectVisitorOs());
    void detectVisitorOsAsync().then((detected) => {
      if (!cancelled) setVisitorOs(detected);
    });

    const params = new URLSearchParams(window.location.search);
    const queryLang = params.get('lang');
    if (queryLang === 'en' || queryLang === 'zh') {
      setLocale(queryLang);
    }
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    document.title = PAGE_TITLES[locale][page];
    try {
      localStorage.setItem('codexhost-lang', locale);
    } catch {
      // ignore
    }
  }, [locale, page]);

  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.classList.toggle('dark', dark);
  }, [dark, themeReady]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      try {
        if (!localStorage.getItem('codexhost-theme')) {
          setDark(e.matches);
        }
      } catch {
        setDark(e.matches);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Preload opposite-theme hero assets so first theme toggle crossfades with zero flash
  useEffect(() => {
    if (!themeReady || typeof window === 'undefined') return;
    const altTheme = dark ? 'light' : 'dark';
    const preloadUrls = [
      `/art/hero-horizon-${altTheme}.webp`,
      `/shots/readme-hero-${locale}-${altTheme}.webp`,
    ];
    preloadUrls.forEach((src) => {
      const img = new window.Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, [dark, locale, themeReady]);

  const handleSetDark = useCallback((value: boolean) => {
    if (value === dark) return;
    const persist = () => {
      try {
        localStorage.setItem('codexhost-theme', value ? 'dark' : 'light');
      } catch {
        // ignore
      }
    };
    const apply = () => {
      flushSync(() => setDark(value));
      document.documentElement.classList.toggle('dark', value);
    };
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startVT =
      typeof document !== 'undefined'
        ? (document as Document & { startViewTransition?: (cb: () => void) => unknown })
            .startViewTransition
        : undefined;

    persist();

    const runTransition = () => {
      if (startVT && !reduced) {
        startVT.call(document, apply);
      } else {
        document.documentElement.classList.add('theme-switching');
        apply();
        window.setTimeout(() => {
          document.documentElement.classList.remove('theme-switching');
        }, 380);
      }
    };

    // Ensure the target theme's hero image is decoded before capturing the View Transition frame
    if (typeof window !== 'undefined' && !reduced) {
      const targetTheme = value ? 'dark' : 'light';
      const warm = (src: string) =>
        new Promise<void>((resolve) => {
          const img = new window.Image();
          img.src = src;
          if (typeof img.decode === 'function') {
            img.decode().then(() => resolve()).catch(() => resolve());
          } else {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          }
        });
      const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, 160));
      Promise.race([
        Promise.all([
          warm(`/art/hero-horizon-${targetTheme}.webp`),
          warm(`/shots/readme-hero-${locale}-${targetTheme}.webp`),
        ]),
        timeout,
      ]).then(runTransition);
    } else {
      runTransition();
    }
  }, [dark, locale]);

  useEffect(() => {
    let active = true;
    fetchLiveRelease(release).then((live) => {
      if (active) setRelease(live);
    });
    return () => {
      active = false;
    };
    // Run once on mount; `release` holds the SSR-injected or initial snapshot for downgrade protection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handlePop = () => {
      const next = parseRoute(window.location.pathname);
      setPage(next.page);
      setLocale(next.pathLocale ?? 'zh');
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const navigate = useCallback(
    (target: string) => {
      const [rawPath, hash] = target.split('#');
      const parsed = parseRoute(rawPath || '/');
      const nextLocale = parsed.pathLocale ?? locale;
      const nextPath = buildRoutePath(parsed.page, nextLocale);
      const fullUrl = hash ? `${nextPath}#${hash}` : nextPath;

      window.history.pushState({}, '', fullUrl);
      setPage(parsed.page);
      if (nextLocale !== locale) {
        setLocale(nextLocale);
      }

      if (hash) {
        window.requestAnimationFrame(() => {
          const el = document.getElementById(hash);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [locale],
  );

  const handleToggleLocale = useCallback(() => {
    const nextLocale: Locale = locale === 'zh' ? 'en' : 'zh';
    const nextPath = buildRoutePath(page, nextLocale);
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    const apply = () => {
      window.history.pushState({}, '', `${nextPath}${hash}`);
      flushSync(() => setLocale(nextLocale));
    };
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startVT =
      typeof document !== 'undefined'
        ? (document as Document & { startViewTransition?: (cb: () => void) => unknown })
            .startViewTransition
        : undefined;
    if (startVT && !reduced) {
      startVT.call(document, apply);
    } else {
      apply();
    }
  }, [locale, page]);

  const currentPath = buildRoutePath(page, locale);
  const communityCopy = COPY[locale].community;

  useEffect(() => {
    if (!qrOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQrOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [qrOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Navbar
        locale={locale}
        onToggleLocale={handleToggleLocale}
        dark={dark}
        onSetDark={handleSetDark}
        starsLabel={release.starsLabel}
        currentPath={currentPath}
        currentPage={page}
        onNavigate={navigate}
        session={session}
      />

      <div className="flex-1">
        {page === 'download' ? (
          <DownloadPage locale={locale} release={release} initialOs={visitorOs} />
        ) : page === 'contributors' ? (
          <ContributorsPage locale={locale} dark={dark} release={release} />
        ) : page === 'account' ? (
          <AccountPage
            locale={locale}
            onNavigate={navigate}
            onSessionChange={() => void refreshSession()}
          />
        ) : (
          <HomePage
            locale={locale}
            release={release}
            visitorOs={visitorOs}
            onNavigate={navigate}
            onOpenWechat={() => setQrOpen(true)}
          />
        )}
      </div>

      <Footer
        locale={locale}
        release={release}
        onNavigate={navigate}
        onToggleLocale={handleToggleLocale}
        onOpenWechat={() => setQrOpen(true)}
      />

      {qrOpen && (
        <div
          className="modal-backdrop-in fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          aria-label={communityCopy.wechatModalTitle}
          onClick={() => setQrOpen(false)}
        >
          <div
            className="modal-panel-in w-full max-w-[348px] rounded-[16px] bg-surface-card border border-hairline-strong p-6 text-center space-y-4 shadow-hero-window"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15.5px] font-semibold text-ink">
                {communityCopy.wechatModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                aria-label={communityCopy.close}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-hairline bg-[#1e1e1f] inline-block">
              <img
                src="/wechat-contact-qrcode.jpg"
                alt={communityCopy.wechatTitle}
                width={250}
                height={372}
                className="w-[250px] h-auto max-h-[380px] block"
              />
            </div>
            <p className="text-[13px] leading-[1.55] text-ink-secondary">
              {communityCopy.wechatModalDesc}
            </p>
            <div className="pt-1 border-t border-hairline flex items-center justify-center">
              <a
                href={TELEGRAM_GROUP_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#26A5E4] hover:underline underline-offset-4"
              >
                <TelegramIcon className="w-3.5 h-3.5" />
                <span>{locale === 'zh' ? '也可直接加入 Telegram 群 (@codexhost_ai)' : 'Or join Telegram (@codexhost_ai)'}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
