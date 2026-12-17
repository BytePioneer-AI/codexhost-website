import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { COPY, type Locale } from '../data/i18n';
import { ThemedShot } from './ThemedShot';
import { ShotLightbox, type LightboxShotItem } from './ShotLightbox';

type ShowcaseTabId = 'delegation' | 'groupchat' | 'standalone' | 'handoff' | 'multihost' | 'native';

interface HeroShowcaseProps {
  locale: Locale;
}

const TAB_SHOTS: Record<
  ShowcaseTabId,
  {
    shot: string;
    altZh: string;
    altEn: string;
    captionZh: string;
    captionEn: string;
  }
> = {
  delegation: {
    shot: 'readme-hero',
    altZh: 'CodexHost 桌面工作台与手机端实时同步实景：多 Agent 群聊、侧栏委派树与并行协作',
    altEn: 'CodexHost desktop workbench and synced mobile companion with group chats and live multi-agent delegation',
    captionZh: 'Codex 级简洁界面与手机端实时同步：侧栏聚合多 Agent 群聊与委派树，清晰呈现 Antigravity、Claude Code、Codex 与 Grok 并行协作。',
    captionEn: 'Codex-grade desktop & mobile synced live: manage group chats and parallel Antigravity, Claude Code, Codex, and Grok sessions in one sidebar.',
  },
  groupchat: {
    shot: 'readme-feat-groupchat',
    altZh: '多 Agent 协作群实景：Antigravity、Claude Code、Codex、自定义前端角色与 Grok 同群分工协作',
    altEn: 'Multi-Agent Group Chat combining Antigravity, Claude Code, Codex, custom role personas, and Grok with shared memory and @mention relays',
    captionZh: '多 Agent 群聊与自定义角色：把不同 Agent 和自定义角色拉进同一个群聊，共享记忆、明确职责边界，直接 @成员 接力。',
    captionEn: 'Multi-Agent Group Chats & Custom Roles: pull different agents and custom personas into one room with shared memory and direct @mention relays.',
  },
  standalone: {
    shot: 'readme-ch-desktop',
    altZh: '轻量 CodexHost 独立桌面端实景：无需安装官方 Codex Desktop，与本地 Host 实时同步会话与委派树',
    altEn: 'Lightweight CodexHost standalone desktop app syncing the exact same sessions and delegation trees via the local Host',
    captionZh: '轻量 CodexHost 独立客户端（基于 Tauri）：无需安装官方 Codex Desktop，macOS / Windows / Linux 开箱即用，与同一本地 Host 实时同步。',
    captionEn: 'Lightweight CodexHost standalone app (Tauri): runs on macOS, Windows, and Linux without official Codex Desktop, syncing live with the same local Host.',
  },
  handoff: {
    shot: 'readme-feat-handoff',
    altZh: '跨 Agent 上下文无损交接弹窗实景：从 Codex 一键交接至 Grok 继续执行',
    altEn: 'Cross-Agent Context Handoff modal transferring full conversation context from Codex to Grok',
    captionZh: '跨 Agent 无损交接（Handoff）：任意轮次一键整理上下文，无缝切换到另一款 Agent 与模型继续推进。',
    captionEn: 'Lossless Cross-Agent Handoff: carry full conversation context cleanly to another agent and model on any turn.',
  },
  multihost: {
    shot: 'readme-feat-mesh',
    altZh: 'CodexHost 4 节点双向互通连接拓扑实景：本机、Linux GPU Server、Windows Test Rig 与 Mac Studio',
    altEn: 'CodexHost 4-node bidirectional mesh topology linking Local, Linux GPU Server, Windows Test Rig, and Mac Studio',
    captionZh: '原生多机双向互通拓扑：Mac、Linux 与 Windows 组成网状协作网络，不同机器上的 Agent 直接跨机互相派活。',
    captionEn: 'Live multi-machine mesh topology: link Mac, Linux, and Windows so agents delegate directly across machines.',
  },
  native: {
    shot: 'readme-feat-diff',
    altZh: '原生 Git Diff 审查工作台实景：多 Agent 对话与未暂存改动同屏对照',
    altEn: 'Native Git Diff review workbench side-by-side with active multi-agent conversation',
    captionZh: '原生 Git Diff 审查：边看多 Agent 汇报边审代码，变更文件树与逐行红绿对比同屏完成。',
    captionEn: 'Native Git Diff review: inspect changed files and line-by-line hunks side by side with multi-agent replies.',
  },
};

export function HeroShowcase({ locale }: HeroShowcaseProps) {
  const [activeTab, setActiveTab] = useState<ShowcaseTabId>('delegation');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [warmLoaded, setWarmLoaded] = useState(false);
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const tablistRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Partial<Record<ShowcaseTabId, HTMLButtonElement | null>>>({});

  const tabs = COPY[locale].hero.tabs;
  const zh = locale === 'zh';
  const current = TAB_SHOTS[activeTab];

  const lightboxItems = useMemo<LightboxShotItem[]>(
    () =>
      tabs.map((tab) => {
        const spec = TAB_SHOTS[tab.id];
        return {
          shot: spec.shot,
          title: tab.label,
          caption: zh ? spec.captionZh : spec.captionEn,
          alt: zh ? spec.altZh : spec.altEn,
        };
      }),
    [tabs, zh],
  );
  const activeIndex = tabs.findIndex((t) => t.id === activeTab);

  // After initial hero paint, warm-load remaining 5 tab layers so every switch crossfades instantly
  useEffect(() => {
    const id = window.setTimeout(() => setWarmLoaded(true), 240);
    return () => window.clearTimeout(id);
  }, []);

  const syncIndicator = useCallback(() => {
    const list = tablistRef.current;
    const btn = tabButtonRefs.current[activeTab];
    if (!list || !btn) return;
    const listRect = list.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setIndicator({
      left: btnRect.left - listRect.left,
      width: btnRect.width,
      ready: true,
    });
  }, [activeTab]);

  const useIsomorphicLayoutEffect =
    typeof window !== 'undefined' ? useLayoutEffect : useEffect;

  useIsomorphicLayoutEffect(() => {
    syncIndicator();
  }, [syncIndicator, locale]);

  useEffect(() => {
    const list = tablistRef.current;
    if (!list) return;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncIndicator) : null;
    ro?.observe(list);
    window.addEventListener('resize', syncIndicator);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncIndicator);
    };
  }, [syncIndicator]);

  return (
    <div className="w-full max-w-[880px] mx-auto">
      {/* Whisper-light hairline tab strip with gliding Harbor Teal indicator */}
      <div className="mb-5 flex justify-center">
        <div
          ref={tablistRef}
          className="relative w-full max-w-[680px] border-b border-hairline flex flex-wrap sm:flex-nowrap items-center justify-center gap-x-5 sm:gap-x-7 gap-y-1"
          role="tablist"
          aria-label={zh ? '工作台场景切换' : 'Workspace showcase tabs'}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabButtonRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-2.5 pt-1 text-[13px] transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'text-ink font-semibold'
                    : 'text-ink-secondary/85 hover:text-ink font-medium'
                }`}
              >
                {tab.label}
                {/* Mobile / pre-measure fallback underline when tabs wrap onto two rows */}
                <span
                  aria-hidden="true"
                  className={`sm:hidden pointer-events-none absolute inset-x-0 -bottom-px h-[2px] rounded-full transition-opacity duration-200 ${
                    active ? 'bg-brand-teal opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}

          {/* Smooth gliding desktop indicator */}
          <span
            aria-hidden="true"
            style={{
              transform: `translate3d(${indicator.left}px, 0, 0)`,
              width: `${indicator.width}px`,
            }}
            className={`hidden sm:block pointer-events-none absolute left-0 -bottom-px h-[2px] rounded-full bg-brand-teal transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              indicator.ready ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      </div>

      {/* Fixed 16:10 transparent stage — real window + phone float directly over the harbor with zero box */}
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        aria-label={zh ? `放大查看「${tabs[activeIndex]?.label ?? ''}」高清截图` : `Zoom ${tabs[activeIndex]?.label ?? ''} screenshot`}
        className="group block relative w-full aspect-[16/10] bg-transparent overflow-visible cursor-zoom-in text-left focus-visible:rounded-2xl"
      >
        {tabs.map((tab) => {
          const spec = TAB_SHOTS[tab.id];
          const active = activeTab === tab.id;
          const shouldMount = active || warmLoaded || tab.id === 'delegation';
          if (!shouldMount) return null;

          return (
            <div
              key={`${tab.id}-${locale}`}
              aria-hidden={!active}
              className={`absolute inset-0 flex items-center justify-center transition-[opacity,transform] duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] ${
                active
                  ? 'opacity-100 scale-100 z-10'
                  : 'opacity-0 scale-[0.992] z-0 pointer-events-none'
              }`}
            >
              <ThemedShot
                name={spec.shot}
                locale={locale}
                alt={zh ? spec.altZh : spec.altEn}
                eager={tab.id === 'delegation' || warmLoaded || active}
                className="w-full h-full object-contain"
              />
            </div>
          );
        })}

        {/* Whisper-light corner zoom hint revealed gently on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 bottom-3.5 z-20 inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full hero-pill-glass text-[11.5px] font-medium text-ink opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200"
        >
          <Maximize2 className="w-3 h-3 text-brand-teal" strokeWidth={2} />
          <span>{zh ? '点击放大' : 'Zoom'}</span>
        </span>
      </button>

      {/* Stable-height caption area so 1-line vs 2-line captions never nudge content below */}
      <div className="mt-4 min-h-[42px] flex items-start justify-center">
        <p
          key={`${activeTab}-${locale}`}
          className="hero-caption-fade text-[13px] leading-[1.6] text-ink-muted text-center max-w-[640px] mx-auto"
        >
          {zh ? current.captionZh : current.captionEn}
        </p>
      </div>

      <ShotLightbox
        items={lightboxItems}
        index={lightboxOpen ? activeIndex : null}
        locale={locale}
        onClose={() => setLightboxOpen(false)}
        onChangeIndex={(nextIdx) => {
          const nextTab = tabs[nextIdx];
          if (nextTab) setActiveTab(nextTab.id);
        }}
      />
    </div>
  );
}
