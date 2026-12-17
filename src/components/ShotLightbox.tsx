import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Locale } from '../data/i18n';
import { ThemedShot } from './ThemedShot';

export interface LightboxShotItem {
  shot: string;
  title: string;
  caption?: string;
  alt: string;
}

interface ShotLightboxProps {
  items: readonly LightboxShotItem[];
  index: number | null;
  locale: Locale;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

/**
 * Full-viewport lossless screenshot lightbox with keyboard navigation (Esc / Left / Right),
 * backdrop dismissal, and silky entrance animation.
 */
export function ShotLightbox({
  items,
  index,
  locale,
  onClose,
  onChangeIndex,
}: ShotLightboxProps) {
  const isOpen = index !== null && index >= 0 && index < items.length;
  const zh = locale === 'zh';
  const hasMultiple = items.length > 1;

  useEffect(() => {
    if (!isOpen || index === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (hasMultiple && e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeIndex((index - 1 + items.length) % items.length);
      } else if (hasMultiple && e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeIndex((index + 1) % items.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [hasMultiple, index, isOpen, items.length, onChangeIndex, onClose]);

  if (!isOpen || index === null || typeof document === 'undefined') {
    return null;
  }

  const current = items[index];
  const goPrev = () => onChangeIndex((index - 1 + items.length) % items.length);
  const goNext = () => onChangeIndex((index + 1) % items.length);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
      className="modal-backdrop-in fixed inset-0 z-[100] bg-black/82 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 select-none"
    >
      {/* Top chrome bar */}
      <div
        className="w-full max-w-[1360px] mx-auto flex items-center justify-between gap-4 text-white/90 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[14px] font-medium truncate">{current.title}</span>
          {hasMultiple && (
            <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/15 font-mono text-[11.5px] text-white/75 tabular-nums shrink-0">
              {index + 1} / {items.length}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={zh ? '关闭预览 (Esc)' : 'Close preview (Esc)'}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-[12.5px] text-white/90 transition-colors cursor-pointer shrink-0"
        >
          <span className="hidden sm:inline font-mono text-[11px] text-white/65">Esc</span>
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main image stage */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center my-3 sm:my-4">
        {hasMultiple && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label={zh ? '上一张' : 'Previous screenshot'}
            className="hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white/90 transition-colors cursor-pointer absolute left-0 lg:left-2 z-10"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          key={`${current.shot}-${locale}`}
          onClick={(e) => e.stopPropagation()}
          className="modal-panel-in relative max-w-[94vw] md:max-w-[84vw] lg:max-w-[1260px] max-h-full flex items-center justify-center"
        >
          <ThemedShot
            name={current.shot}
            locale={locale}
            alt={current.alt}
            eager
            className="max-h-[78vh] w-auto max-w-full rounded-[14px] object-contain shadow-[0_32px_96px_-20px_rgba(0,0,0,0.85)]"
          />
        </div>

        {hasMultiple && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label={zh ? '下一张' : 'Next screenshot'}
            className="hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white/90 transition-colors cursor-pointer absolute right-0 lg:right-2 z-10"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom caption + mobile prev/next */}
      <div
        className="w-full max-w-[780px] mx-auto flex flex-col items-center gap-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {current.caption && (
          <p className="text-[13px] leading-[1.6] text-white/72 text-center">
            {current.caption}
          </p>
        )}

        {hasMultiple && (
          <div className="flex md:hidden items-center gap-3">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-white/10 border border-white/15 text-[12px] text-white/90 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{zh ? '上一张' : 'Prev'}</span>
            </button>
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-white/10 border border-white/15 text-[12px] text-white/90 cursor-pointer"
            >
              <span>{zh ? '下一张' : 'Next'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
