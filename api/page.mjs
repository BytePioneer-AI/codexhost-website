import { BUILD_FALLBACK_RELEASE, PAGES } from './_generated-pages.mjs';
import { createPageHandler } from './_page-handler.mjs';

export default createPageHandler({
  pages: PAGES,
  fallbackStars: BUILD_FALLBACK_RELEASE?.starsLabel,
});
