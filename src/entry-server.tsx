import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import type { Locale } from './data/i18n';
import type { ReleaseInfo } from './data/releases';

export function render(pathname: string, locale: Locale, initialRelease?: ReleaseInfo): string {
  return renderToString(
    <StrictMode>
      <App initialPathname={pathname} initialLocale={locale} initialRelease={initialRelease} />
    </StrictMode>,
  );
}
