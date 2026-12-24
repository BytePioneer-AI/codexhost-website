import type { OsKey } from '../data/releases';

export function AppleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M12.665 8.477c-.02-1.856 1.515-2.752 1.584-2.794-.866-1.266-2.21-1.435-2.683-1.454-1.129-.115-2.223.675-2.799.675-.586 0-1.473-.662-2.428-.643-1.23.019-2.382.73-3.013 1.835-1.301 2.253-.331 5.565.915 7.385.622.891 1.351 1.886 2.306 1.85.935-.038 1.284-.595 2.411-.595 1.116 0 1.441.595 2.418.575 1.003-.018 1.634-.895 2.238-1.794.716-1.028 1.003-2.04 1.016-2.092-.023-.01-1.946-.745-1.965-2.948ZM10.82 3.012c.502-.618.846-1.462.752-2.32-.727.031-1.635.5-2.155 1.105-.46.535-.872 1.404-.766 2.237.817.062 1.656-.413 2.169-1.022Z" />
    </svg>
  );
}

export function AndroidIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M10.74 5.56 11.8 3.72a.35.35 0 1 0-.6-.35l-1.08 1.87a6.5 6.5 0 0 0-4.24 0L4.8 3.37a.35.35 0 1 0-.6.35l1.06 1.84A5.78 5.78 0 0 0 2 10.6h12a5.78 5.78 0 0 0-3.26-5.04ZM5.65 8.8a.65.65 0 1 1 0-1.3.65.65 0 0 1 0 1.3Zm4.7 0a.65.65 0 1 1 0-1.3.65.65 0 0 1 0 1.3Z" />
    </svg>
  );
}

/**
 * ISO/IEC 18004 Version 3 (29x29, EC level H) QR matrix encoding "https://chost.dev/m".
 * High error correction (30%) safely accommodates the centered CodexHost brand mark.
 */
const MOBILE_DOWNLOAD_QR_PATH =
  'M0 0h7v1h-7zM10 0h1v1h-1zM12 0h3v1h-3zM17 0h1v1h-1zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM10 1h4v1h-4zM16 1h1v1h-1zM18 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM9 2h1v1h-1zM11 2h2v1h-2zM15 2h1v1h-1zM18 2h2v1h-2zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h4v1h-4zM14 3h4v1h-4zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM10 4h2v1h-2zM13 4h2v1h-2zM18 4h2v1h-2zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM12 5h2v1h-2zM17 5h3v1h-3zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h2v1h-2zM11 7h2v1h-2zM15 7h2v1h-2zM20 7h1v1h-1zM2 8h2v1h-2zM6 8h3v1h-3zM10 8h1v1h-1zM12 8h2v1h-2zM15 8h1v1h-1zM18 8h1v1h-1zM21 8h2v1h-2zM24 8h1v1h-1zM0 9h1v1h-1zM2 9h2v1h-2zM5 9h1v1h-1zM11 9h1v1h-1zM15 9h1v1h-1zM18 9h1v1h-1zM20 9h7v1h-7zM28 9h1v1h-1zM0 10h1v1h-1zM2 10h1v1h-1zM6 10h2v1h-2zM9 10h2v1h-2zM12 10h6v1h-6zM19 10h2v1h-2zM22 10h1v1h-1zM24 10h1v1h-1zM27 10h1v1h-1zM0 11h2v1h-2zM4 11h1v1h-1zM8 11h5v1h-5zM15 11h2v1h-2zM18 11h1v1h-1zM20 11h1v1h-1zM23 11h2v1h-2zM28 11h1v1h-1zM0 12h2v1h-2zM3 12h1v1h-1zM5 12h2v1h-2zM8 12h1v1h-1zM11 12h1v1h-1zM13 12h2v1h-2zM16 12h4v1h-4zM21 12h1v1h-1zM23 12h1v1h-1zM26 12h3v1h-3zM0 13h2v1h-2zM3 13h1v1h-1zM8 13h3v1h-3zM12 13h4v1h-4zM17 13h1v1h-1zM19 13h1v1h-1zM22 13h2v1h-2zM25 13h2v1h-2zM28 13h1v1h-1zM0 14h1v1h-1zM2 14h3v1h-3zM6 14h1v1h-1zM9 14h1v1h-1zM11 14h2v1h-2zM15 14h1v1h-1zM17 14h1v1h-1zM19 14h3v1h-3zM23 14h3v1h-3zM28 14h1v1h-1zM3 15h3v1h-3zM8 15h1v1h-1zM10 15h1v1h-1zM14 15h1v1h-1zM16 15h4v1h-4zM24 15h2v1h-2zM27 15h1v1h-1zM2 16h5v1h-5zM8 16h1v1h-1zM10 16h6v1h-6zM17 16h1v1h-1zM23 16h3v1h-3zM27 16h1v1h-1zM2 17h2v1h-2zM5 17h1v1h-1zM9 17h4v1h-4zM17 17h1v1h-1zM19 17h1v1h-1zM22 17h1v1h-1zM0 18h1v1h-1zM2 18h3v1h-3zM6 18h3v1h-3zM13 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM22 18h1v1h-1zM3 19h2v1h-2zM8 19h2v1h-2zM11 19h2v1h-2zM15 19h1v1h-1zM17 19h2v1h-2zM20 19h3v1h-3zM25 19h4v1h-4zM1 20h1v1h-1zM3 20h1v1h-1zM6 20h1v1h-1zM9 20h1v1h-1zM14 20h1v1h-1zM19 20h8v1h-8zM28 20h1v1h-1zM8 21h1v1h-1zM12 21h1v1h-1zM15 21h1v1h-1zM18 21h1v1h-1zM20 21h1v1h-1zM24 21h2v1h-2zM28 21h1v1h-1zM0 22h7v1h-7zM8 22h2v1h-2zM11 22h10v1h-10zM22 22h1v1h-1zM24 22h1v1h-1zM26 22h2v1h-2zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h3v1h-3zM16 23h1v1h-1zM20 23h1v1h-1zM24 23h1v1h-1zM27 23h1v1h-1zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM10 24h1v1h-1zM12 24h3v1h-3zM16 24h3v1h-3zM20 24h8v1h-8zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h1v1h-1zM10 25h1v1h-1zM13 25h1v1h-1zM15 25h2v1h-2zM19 25h1v1h-1zM24 25h4v1h-4zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h2v1h-2zM11 26h1v1h-1zM13 26h1v1h-1zM15 26h1v1h-1zM20 26h1v1h-1zM23 26h1v1h-1zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM10 27h3v1h-3zM17 27h1v1h-1zM22 27h1v1h-1zM24 27h2v1h-2zM27 27h1v1h-1zM0 28h7v1h-7zM9 28h1v1h-1zM13 28h1v1h-1zM16 28h1v1h-1zM18 28h2v1h-2zM22 28h2v1h-2zM25 28h1v1h-1zM27 28h1v1h-1z';

export function MobileDownloadQrSvg({
  className = 'w-full h-full',
  label = 'https://chost.dev/m',
}: {
  className?: string;
  label?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 29 29"
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
    >
      <rect width="29" height="29" fill="#ffffff" />
      <path d={MOBILE_DOWNLOAD_QR_PATH} fill="#0b1623" />
    </svg>
  );
}

export function WindowsIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M1.5 2.84 7.3 2v5.45H1.5V2.84Zm6.55-.95L14.5 1v6.45H8.05V1.89ZM1.5 8.2h5.8v5.45L1.5 12.8V8.2Zm6.55 0h6.45v6.45l-6.45-.9V8.2Z" />
    </svg>
  );
}

export function LinuxIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 1.2c-1.8 0-2.9 1.4-2.9 3.5 0 .9-.4 1.9-1 2.9-.8 1.3-1.4 2.5-1.2 3.7.2.9.9 1.6 1.7 1.8.4.6 1.2 1.1 2.2 1.1.5 0 .9-.1 1.2-.3.3.2.7.3 1.2.3 1 0 1.8-.5 2.2-1.1.8-.2 1.5-.9 1.7-1.8.2-1.2-.4-2.4-1.2-3.7-.6-1-1-2-1-2.9 0-2.1-1.1-3.5-2.9-3.5Zm-1.1 3a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2Zm2.2 0a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2ZM8 5.7c.7 0 1.3.3 1.3.7 0 .3-.6.7-1.3.7s-1.3-.4-1.3-.7c0-.4.6-.7 1.3-.7Zm0 2.1c1.3 0 2.3 1.4 2.3 3.2 0 1.1-.6 1.9-1.4 2.1-.3-.2-.6-.3-.9-.3s-.6.1-.9.3c-.8-.2-1.4-1-1.4-2.1 0-1.8 1-3.2 2.3-3.2Z" />
    </svg>
  );
}

export function GitHubIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

export function OsIcon({ os, className = 'w-4 h-4' }: { os: OsKey; className?: string }) {
  if (os === 'windows') return <WindowsIcon className={className} />;
  if (os === 'linux') return <LinuxIcon className={className} />;
  return <AppleIcon className={className} />;
}

export function CodexHostLogo({
  className = 'w-6 h-6',
  alt = 'CodexHost',
}: {
  className?: string;
  alt?: string;
}) {
  return (
    <img
      src="/app-icon.webp"
      alt={alt}
      decoding="async"
      className={`shrink-0 object-contain drop-shadow-[0_1px_2px_rgba(11,22,35,0.18)] dark:drop-shadow-[0_1px_3px_rgba(0,0,0,0.55)] ${className}`}
    />
  );
}
