import { useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Download,
  Info,
  Copy,
  Check,
  ArrowUpRight,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { COPY, type Locale } from '../data/i18n';
import {
  GITHUB_RELEASES_URL,
  GITHUB_REPO_URL,
  type ArchKey,
  type OsKey,
  type ReleaseInfo,
  type VisitorOsDetection,
} from '../data/releases';
import {
  AndroidIcon,
  AppleIcon,
  LinuxIcon,
  MobileDownloadQrSvg,
  OsIcon,
  WindowsIcon,
} from '../components/Icons';

interface DownloadPageProps {
  locale: Locale;
  release: ReleaseInfo;
  initialOs: VisitorOsDetection;
}

function CopyableCommand({
  command,
  copyLabel,
  copiedLabel,
}: {
  command: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  };

  return (
    <div className="mt-2.5 rounded-lg bg-[#f5f5f4] dark:bg-[#191919] px-2.5 py-2 flex items-center justify-between gap-2">
      <code className="font-mono text-[12px] leading-[1.5] text-ink whitespace-nowrap overflow-x-auto select-all min-w-0">
        {command}
      </code>
      <button
        type="button"
        onClick={handleCopy}
        className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md border border-hairline-strong bg-surface-card text-[12px] font-medium text-ink hover:border-ink/40 transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-3 h-3" />
            <span>{copiedLabel}</span>
          </>
        ) : (
          <>
            <Copy className="w-3 h-3" />
            <span>{copyLabel}</span>
          </>
        )}
      </button>
    </div>
  );
}

export function DownloadPage({ locale, release, initialOs }: DownloadPageProps) {
  const t = COPY[locale].downloadPage;
  const userPickedOsRef = useRef(false);
  const userPickedArchRef = useRef(false);
  const [selectedOs, setSelectedOs] = useState<OsKey>(initialOs.os);
  const [archByOs, setArchByOs] = useState<Record<OsKey, ArchKey>>({
    macos: initialOs.os === 'macos' ? initialOs.arch : 'arm64',
    windows: initialOs.os === 'windows' ? initialOs.arch : 'x64',
    linux: initialOs.os === 'linux' ? initialOs.arch : 'x64',
  });

  useEffect(() => {
    if (!userPickedOsRef.current) {
      setSelectedOs(initialOs.os);
    }
    if (!userPickedArchRef.current) {
      setArchByOs((prev) => ({
        ...prev,
        [initialOs.os]: initialOs.arch,
      }));
    }
  }, [initialOs.os, initialOs.arch]);

  const currentArch = archByOs[selectedOs];
  const assetKey = `${selectedOs}-${currentArch}` as keyof typeof t.archLabels;
  const currentAsset = release.assets[assetKey] || release.assets['macos-arm64'];
  const altArch: ArchKey = currentArch === 'arm64' ? 'x64' : 'arm64';
  const altLabel = t.switchArch[selectedOs][currentArch];
  const isMatchedCurrentDevice =
    Boolean(initialOs.archDetected) &&
    selectedOs === initialOs.os &&
    currentArch === initialOs.arch;

  const handleToggleArch = () => {
    userPickedArchRef.current = true;
    setArchByOs((prev) => ({
      ...prev,
      [selectedOs]: altArch,
    }));
  };

  const desktopRows: Array<{
    key: keyof typeof t.allArchShort;
    os: OsKey;
    osLabel: string;
    archLabel: string;
  }> = [
    { key: 'macos-arm64', os: 'macos', osLabel: 'macOS', archLabel: t.allArchShort['macos-arm64'] },
    { key: 'macos-x64', os: 'macos', osLabel: 'macOS', archLabel: t.allArchShort['macos-x64'] },
    { key: 'windows-x64', os: 'windows', osLabel: 'Windows', archLabel: t.allArchShort['windows-x64'] },
    { key: 'windows-arm64', os: 'windows', osLabel: 'Windows', archLabel: t.allArchShort['windows-arm64'] },
    { key: 'linux-x64', os: 'linux', osLabel: 'Linux', archLabel: t.allArchShort['linux-x64'] },
    { key: 'linux-arm64', os: 'linux', osLabel: 'Linux', archLabel: t.allArchShort['linux-arm64'] },
  ];

  const githubDirectUrl = (filename: string) =>
    release.tag && release.tag !== 'Latest'
      ? `${GITHUB_REPO_URL}/releases/download/${release.tag}/${filename}`
      : `${GITHUB_RELEASES_URL}/latest/download/${filename}`;

  const androidAsset = release.assets.android;
  const steps = t.steps[selectedOs];

  return (
    <main className="pt-14 bg-canvas">
      {/* Top Hero + OS Switcher + Main Split Card with subtle feathered watercolor harbor backdrop */}
      <section className="relative overflow-hidden pt-14 sm:pt-20 pb-20 px-5 sm:px-6">
        <div
          className="pointer-events-none select-none absolute inset-x-0 top-0 h-[440px] sm:h-[500px] overflow-hidden hero-art-mask"
          aria-hidden="true"
        >
          <img
            src="/art/hero-horizon-light.webp"
            alt=""
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-[center_42%] opacity-[0.46] dark:opacity-0 transition-opacity duration-500 ease-out"
          />
          <img
            src="/art/hero-horizon-dark.webp"
            alt=""
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-[center_42%] opacity-0 dark:opacity-[0.5] transition-opacity duration-500 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#f7f9fb]/70 via-[#f7f9fb]/45 to-[#f7f9fb] dark:from-[#11141b]/70 dark:via-[#11141b]/40 dark:to-[#11141b]" />
        </div>

        <div className="relative z-10 max-w-[1120px] mx-auto">
          <div className="text-center">
            <a
              href={release.releaseUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-surface-muted border border-hairline px-2 py-1 pr-3 text-[12.5px] text-ink-secondary hover:border-hairline-strong hover:text-ink transition-colors"
            >
              <span className="px-2 py-0.5 rounded-full bg-surface-card border border-hairline font-mono text-[12px] font-medium text-ink">
                {release.tag}
              </span>
              <span>{t.pillSuffix}</span>
              <ChevronRight className="w-3.5 h-3.5 text-ink-muted" />
            </a>

            <h1 className="mt-5 text-[38px] sm:text-[54px] font-semibold tracking-[-0.035em] leading-[1.08] text-ink">
              {t.title}
            </h1>

            <p className="mt-4 text-[16px] sm:text-[17px] text-ink-secondary max-w-[540px] mx-auto">
              {t.subtitle}
            </p>

            {/* Segmented OS Switcher */}
            <div className="mt-8 inline-flex items-center p-1 rounded-[10px] bg-surface-muted border border-hairline">
              {(['macos', 'windows', 'linux'] as const).map((os) => {
                const active = selectedOs === os;
                const osTitle = os === 'macos' ? 'macOS' : os === 'windows' ? 'Windows' : 'Linux';
                return (
                  <button
                    key={os}
                    type="button"
                    onClick={() => {
                      userPickedOsRef.current = true;
                      setSelectedOs(os);
                    }}
                    className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-[7px] text-[13.5px] font-medium transition-all ${
                      active
                        ? 'bg-surface-card text-ink shadow-subtle'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    <OsIcon os={os} className="w-3.5 h-3.5" />
                    <span>{osTitle}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary split download card (single-layer showcase-frame) */}
          <div className="mt-7 showcase-frame grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-hairline overflow-hidden">
            {/* Left: Primary download action */}
            <div className="lg:col-span-5 p-6 sm:p-9 flex flex-col justify-between gap-7">
              <div className="space-y-5">
                <OsIcon os={selectedOs} className="w-6 h-6 text-ink" />

                <div className="space-y-1.5">
                  <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-ink">
                    {t.osNames[selectedOs]}
                  </h2>
                  <p className="text-[13px] text-ink-secondary font-mono flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>{t.archLabels[assetKey]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{release.tag}</span>
                    <span aria-hidden="true">·</span>
                    <span className="whitespace-nowrap">{currentAsset.size}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={currentAsset.url}
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-cta text-cta-ink hover:bg-cta-hover text-[14px] font-medium transition-colors"
                  >
                    <Download className="w-4 h-4" strokeWidth={1.8} />
                    <span>{t.downloadBtn[selectedOs]}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleToggleArch}
                    className="inline-flex items-center justify-center h-11 px-4 rounded-lg bg-surface-card border border-hairline-strong hover:border-ink/35 text-ink text-[13.5px] font-medium transition-colors"
                  >
                    {altLabel}
                  </button>
                </div>

                <div className="text-[12.5px] text-ink-muted space-y-1">
                  <div className="font-mono break-all">{currentAsset.filename}</div>
                  <a
                    href={release.releaseUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-sans underline underline-offset-4 hover:text-ink inline-flex items-center gap-0.5 whitespace-nowrap"
                  >
                    <span>{t.fromGithub}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Matched device confirmation when auto-detected; gentle tip only when uncertain */}
              {isMatchedCurrentDevice ? (
                <div className="inline-flex items-center gap-1.5 text-[12.5px] text-ink-muted">
                  <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                  <span>
                    {t.detectedPrefix}
                    {t.archLabels[assetKey]}
                  </span>
                </div>
              ) : (
                <div className="rounded-lg bg-surface-muted px-3.5 py-2.5 flex items-start gap-2.5 text-[12.5px] leading-[1.55] text-ink-secondary">
                  <Info className="w-4 h-4 mt-0.5 shrink-0 text-ink-muted" strokeWidth={1.7} />
                  <span>{t.tips[selectedOs]}</span>
                </div>
              )}
            </div>

            {/* Right: 3-step install guide */}
            <div className="lg:col-span-7 p-6 sm:p-7 space-y-5">
              <h3 className="text-[15.5px] font-semibold text-ink">{t.stepsHeading}</h3>

              <ol className="divide-y divide-hairline">
                {steps.map((step, index) => {
                  const linuxTarball =
                    release.assets[`linux-${currentArch}`]?.filename ||
                    release.assets['linux-x64'].filename;
                  const dynamicCommand =
                    'command' in step && step.command
                      ? step.command.replace('{{LINUX_TARBALL}}', linuxTarball)
                      : undefined;
                  return (
                    <li
                      key={step.title}
                      className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5"
                    >
                      <span className="w-6 h-6 rounded-full border border-hairline-strong bg-surface-muted text-[12px] font-mono font-medium text-ink flex items-center justify-center shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[14px] font-semibold text-ink">{step.title}</div>
                        <p className="mt-1 text-[13px] leading-[1.55] text-ink-secondary">
                          {step.desc}
                        </p>
                        {dynamicCommand && (
                          <CopyableCommand
                            command={dynamicCommand}
                            copyLabel={t.copy}
                            copiedLabel={t.copied}
                          />
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile section (#mobile) */}
      <section id="mobile" className="py-16 px-5 sm:px-6 border-t border-hairline bg-canvas-subtle scroll-mt-14">
        <div className="max-w-[1120px] mx-auto space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-muted">
              <Smartphone className="w-3.5 h-3.5" />
              <span>Android & iOS</span>
            </div>
            <h2 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.02em] text-ink">
              {t.mobileTitle}
            </h2>
            <p className="text-[14.5px] text-ink-secondary">{t.mobileSubtitle}</p>
          </div>

          <div className="rounded-[14px] border border-hairline bg-surface-card overflow-hidden grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] divide-y lg:divide-y-0 lg:divide-x divide-hairline">
            {/* Left: Clean app overview + flat direct links */}
            <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <h3 className="text-[16px] font-semibold text-ink">{t.mobileAppsTitle}</h3>
                <p className="text-[13.5px] leading-[1.6] text-ink-secondary">
                  {t.mobilePairDesc}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[13.5px] font-medium text-ink">
                <a
                  href="https://testflight.apple.com/join/9MjUuuSy"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:opacity-75 transition-opacity"
                >
                  <AppleIcon className="w-3.5 h-3.5" />
                  <span>{t.mobileIosName}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted" />
                </a>
                <a
                  href={androidAsset.url}
                  className="inline-flex items-center gap-1.5 hover:opacity-75 transition-opacity"
                >
                  <AndroidIcon className="w-3.5 h-3.5" />
                  <span>{t.mobileAndroidName}</span>
                  {androidAsset.size && (
                    <span className="font-mono text-[12px] font-normal text-ink-muted">
                      · {androidAsset.size}
                    </span>
                  )}
                  <Download className="w-3.5 h-3.5 text-ink-muted" />
                </a>
              </div>
            </div>

            {/* Right: Pure, unadorned QR code for chost.dev/m */}
            <div className="p-6 sm:p-8 flex items-center gap-5">
              <a
                href="/m"
                className="shrink-0 w-[112px] h-[112px] rounded-[10px] bg-white p-2 border border-black/10 hover:opacity-95 transition-opacity"
                aria-label={t.mobileQrAriaLabel}
              >
                <MobileDownloadQrSvg label={t.mobileQrAriaLabel} />
              </a>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="text-[15px] font-semibold text-ink">{t.mobileQrCaption}</div>
                <p className="text-[13.5px] leading-[1.6] text-ink-secondary">
                  {t.mobileQrDescBefore}
                  <a
                    href="/m"
                    className="font-mono text-[13px] text-ink underline underline-offset-4 decoration-hairline-strong hover:decoration-ink transition-colors"
                  >
                    chost.dev/m
                  </a>
                  {t.mobileQrDescAfter}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All files grouped download table (placed right below Mobile) */}
      <section id="all-files" className="py-16 px-5 sm:px-6 border-t border-hairline bg-canvas scroll-mt-14">
        <div className="max-w-[1120px] mx-auto space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.02em] text-ink">
              {t.allTitle}
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-[13px] text-ink-secondary">
              <a
                href={release.releaseUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-0.5 hover:text-ink transition-colors"
              >
                <span>
                  {release.tag} {t.allChangelog}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-ink-muted" />
              </a>
              <a
                href={GITHUB_RELEASES_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-0.5 hover:text-ink transition-colors"
              >
                <span>{t.allGithubRelease}</span>
                <ChevronRight className="w-3.5 h-3.5 text-ink-muted" />
              </a>
            </div>
          </div>

          <div className="rounded-[12px] border border-hairline overflow-x-auto bg-surface-card">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <tbody>
                <tr className="border-b border-hairline bg-canvas-subtle/60">
                  <td colSpan={5} className="py-2.5 px-5 text-[12px] font-medium text-ink-muted">
                    {t.allGroupDesktop} · {release.tag}
                  </td>
                </tr>
                {desktopRows.map((row) => {
                  const asset = release.assets[row.key];
                  return (
                    <tr
                      key={row.key}
                      className="border-b border-hairline hover:bg-canvas-subtle/50 transition-colors"
                    >
                      <td className="py-3.5 pl-5 pr-3 font-medium text-ink whitespace-nowrap w-[150px]">
                        <span className="inline-flex items-center gap-2.5">
                          {row.os === 'macos' ? (
                            <AppleIcon className="w-3.5 h-3.5 text-ink-secondary shrink-0" />
                          ) : row.os === 'windows' ? (
                            <WindowsIcon className="w-3.5 h-3.5 text-ink-secondary shrink-0" />
                          ) : (
                            <LinuxIcon className="w-3.5 h-3.5 text-ink-secondary shrink-0" />
                          )}
                          <span>{row.osLabel}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-ink-secondary whitespace-nowrap w-[160px]">
                        {row.archLabel}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[12.5px] text-ink-muted whitespace-nowrap">
                        {asset.filename}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[12.5px] text-ink-muted text-right whitespace-nowrap w-[90px]">
                        {asset.size}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap w-[150px]">
                        <span className="inline-flex items-center justify-end gap-4">
                          <a
                            href={githubDirectUrl(asset.filename)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[13px] text-ink-muted hover:text-ink transition-colors"
                          >
                            {t.allGithubMirror}
                          </a>
                          <a
                            href={asset.url}
                            className="inline-flex items-center gap-1 font-medium text-ink hover:opacity-70 transition-opacity"
                          >
                            <span>{t.downloadAction}</span>
                            <Download className="w-3.5 h-3.5 text-ink-muted" />
                          </a>
                        </span>
                      </td>
                    </tr>
                  );
                })}

                <tr className="border-b border-hairline bg-canvas-subtle/60">
                  <td colSpan={5} className="py-2.5 px-5 text-[12px] font-medium text-ink-muted">
                    {t.allGroupMobile}
                  </td>
                </tr>
                <tr className="border-b border-hairline hover:bg-canvas-subtle/50 transition-colors">
                  <td className="py-3.5 pl-5 pr-3 font-medium text-ink whitespace-nowrap">
                    <span className="inline-flex items-center gap-2.5">
                      <AppleIcon className="w-3.5 h-3.5 text-ink-secondary shrink-0" />
                      <span>{t.allIosLabel}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-ink-secondary whitespace-nowrap">
                    {t.allIosRequirement}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[12.5px] text-ink-muted whitespace-nowrap">
                    TestFlight
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[12.5px] text-ink-muted text-right whitespace-nowrap" />
                  <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                    <a
                      href="https://testflight.apple.com/join/9MjUuuSy"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-ink hover:opacity-70 transition-opacity"
                    >
                      <span>{t.allIosJoinAction}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted" />
                    </a>
                  </td>
                </tr>
                <tr className="hover:bg-canvas-subtle/50 transition-colors">
                  <td className="py-3.5 pl-5 pr-3 font-medium text-ink whitespace-nowrap">
                    <span className="inline-flex items-center gap-2.5">
                      <AndroidIcon className="w-3.5 h-3.5 text-ink-secondary shrink-0" />
                      <span>Android</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-ink-secondary whitespace-nowrap">
                    {t.allAndroidRequirement}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[12.5px] text-ink-muted whitespace-nowrap">
                    {androidAsset.filename}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[12.5px] text-ink-muted text-right whitespace-nowrap">
                    {androidAsset.size}
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                    <span className="inline-flex items-center justify-end gap-4">
                      <a
                        href={githubDirectUrl(androidAsset.filename)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[13px] text-ink-muted hover:text-ink transition-colors"
                      >
                        {t.allGithubMirror}
                      </a>
                      <a
                        href={androidAsset.url}
                        className="inline-flex items-center gap-1 font-medium text-ink hover:opacity-70 transition-opacity"
                      >
                        <span>{t.downloadAction}</span>
                        <Download className="w-3.5 h-3.5 text-ink-muted" />
                      </a>
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-ink-muted pt-0.5">
            <span>{t.allFooterNote}</span>
            <a
              href={GITHUB_RELEASES_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-ink transition-colors"
            >
              {t.allHistoryLink}
            </a>
          </div>
        </div>
      </section>

      {/* Developer CLI section */}
      <section id="cli" className="py-16 pb-24 px-5 sm:px-6 border-t border-hairline bg-canvas scroll-mt-14">
        <div className="max-w-[1120px] mx-auto space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-muted">
              <Terminal className="w-3.5 h-3.5" />
              <span>CLI & Package Managers</span>
            </div>
            <h2 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.02em] text-ink">
              {t.cliTitle}
            </h2>
            <p className="text-[14.5px] text-ink-secondary">{t.cliSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-[12px] border border-hairline bg-surface-card p-5">
              <div className="text-[13.5px] font-semibold text-ink">{t.cliMacosLabel}</div>
              <CopyableCommand
                command="curl -fsSL https://chost.dev/install.sh | bash"
                copyLabel={t.copy}
                copiedLabel={t.copied}
              />
            </div>

            <div className="rounded-[12px] border border-hairline bg-surface-card p-5">
              <div className="text-[13.5px] font-semibold text-ink">{t.cliWingetLabel}</div>
              <CopyableCommand
                command="winget install --id BytePioneer-AI.CodexHost --exact"
                copyLabel={t.copy}
                copiedLabel={t.copied}
              />
            </div>

            <div className="rounded-[12px] border border-hairline bg-surface-card p-5 md:col-span-2">
              <div className="text-[13.5px] font-semibold text-ink">{t.cliNpmLabel}</div>
              <CopyableCommand
                command="npm install -g @codexhost/cli"
                copyLabel={t.copy}
                copiedLabel={t.copied}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
