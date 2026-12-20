import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CODEXHOST_EVOLUTION_MILESTONES,
  type ContributorEntry,
  type ContributorReleaseTag,
  type ContributorsDataset,
  type ContributorTier,
  type EvolutionMilestoneId,
} from '../data/contributors';
import type { Locale } from '../data/i18n';
import {
  ContributorsPoolEngine,
  getInitials,
  getMorandiColor,
  type PhysicsBody,
} from '../lib/contributors-pool-engine';
import '../styles/contributors-pool.css';

interface MilestoneCopy {
  readonly label: string;
  readonly summary: string;
}

interface PoolCopy {
  readonly contributorsUnit: string;
  readonly prsUnit: string;
  readonly commitsUnit: string;
  readonly releasesUnit: string;
  readonly searchPlaceholder: string;
  readonly searchAriaLabel: string;
  readonly searchClearAriaLabel: string;
  readonly zeroGLabel: string;
  readonly shakeLabel: string;
  readonly replayLabel: string;
  readonly playPauseAriaLabel: string;
  readonly timelineAriaLabel: string;
  readonly desktopHint: string;
  readonly touchHint: string;
  readonly mergedPrLabel: string;
  readonly commitsLabel: string;
  readonly firstJoinedLabel: string;
  readonly cohortPeers: (count: number) => string;
  readonly cohortSolo: string;
  readonly desktopCardHint: string;
  readonly githubProfileButton: string;
  readonly closeCardAriaLabel: string;
  readonly watermarkSubtitle: (contributors: number, prs: number) => string;
  readonly tierLabels: Readonly<Record<ContributorTier, string>>;
  readonly legendShown: string;
  readonly legendUnshown: string;
  readonly legendReleaseNode: string;
  readonly tooltipReleases: (count: number) => string;
  readonly tooltipActivity: (count: number) => string;
  readonly tooltipNewContributors: (count: number) => string;
  readonly tooltipInitPhase: string;
  readonly milestones: Readonly<Record<EvolutionMilestoneId, MilestoneCopy>>;
}

const POOL_COPY: Record<Locale, PoolCopy> = {
  zh: {
    contributorsUnit: '位贡献者',
    prsUnit: '个 PR',
    commitsUnit: '次提交',
    releasesUnit: '版本',
    searchPlaceholder: '搜索 @GitHub…',
    searchAriaLabel: '搜索 GitHub 贡献者',
    searchClearAriaLabel: '清除搜索',
    zeroGLabel: '失重',
    shakeLabel: '摇一摇',
    replayLabel: '重演',
    playPauseAriaLabel: '播放或暂停版本时间轴',
    timelineAriaLabel: '版本演进时间轴',
    desktopHint: '拖拽甩飞 · 长按空白吸聚释放 · 悬停看同期伙伴',
    touchHint: '轻点头像看详情 · 拖住头像可甩飞',
    mergedPrLabel: '合并 PR',
    commitsLabel: '次提交',
    firstJoinedLabel: '首次参与',
    cohortPeers: (count) => `同期伙伴 ${count} 人`,
    cohortSolo: '独立里程碑加入',
    desktopCardHint: '点击访问 GitHub · 拖拽可甩飞',
    githubProfileButton: 'GitHub 主页',
    closeCardAriaLabel: '关闭详情卡',
    watermarkSubtitle: (contributors, prs) =>
      `${contributors.toLocaleString()} CONTRIBUTORS · ${prs.toLocaleString()} MERGED PRS`,
    tierLabels: {
      core: '核心贡献者',
      active: '高频贡献者',
      regular: '常规贡献者',
      community: '社区贡献者',
    },
    legendShown: '已展示',
    legendUnshown: '未展示',
    legendReleaseNode: '发版节点',
    tooltipReleases: (count) => `${count} 个版本`,
    tooltipActivity: (count) => `+${count.toLocaleString()} 项变更`,
    tooltipNewContributors: (count) => `+${count} 位新成员`,
    tooltipInitPhase: '首个正式版前的早期开发',
    milestones: {
      init: { label: '启程', summary: '提交第一行代码' },
      public: { label: '公开', summary: '首个正式版 · Pi & Claude Code 接入' },
      collab: { label: '多 Agent 协作', summary: 'SSH 远端节点与跨 Agent 委派' },
      crossPlatform: { label: '跨端', summary: '独立 Web、原生桌面、Android 与插件平台' },
      groupChat: { label: 'Agent 群聊', summary: '多 Harness 群聊与角色体系' },
      now: { label: '此刻', summary: '22+ 外部 Harness 与完整工作台' },
    },
  },
  en: {
    contributorsUnit: 'contributors',
    prsUnit: 'PRs',
    commitsUnit: 'commits',
    releasesUnit: 'releases',
    searchPlaceholder: 'Search @GitHub…',
    searchAriaLabel: 'Search GitHub contributors',
    searchClearAriaLabel: 'Clear search',
    zeroGLabel: 'Zero-G',
    shakeLabel: 'Shake',
    replayLabel: 'Replay',
    playPauseAriaLabel: 'Play or pause release timeline',
    timelineAriaLabel: 'Release timeline',
    desktopHint: 'Drag to fling · Hold blank space for vortex · Hover for peers',
    touchHint: 'Tap badge for details · Drag badge to fling',
    mergedPrLabel: 'merged PRs',
    commitsLabel: 'commits',
    firstJoinedLabel: 'First joined',
    cohortPeers: (count) => `${count} cohort peers`,
    cohortSolo: 'Milestone contributor',
    desktopCardHint: 'Click to open GitHub · Drag to fling',
    githubProfileButton: 'GitHub profile',
    closeCardAriaLabel: 'Close contributor card',
    watermarkSubtitle: (contributors, prs) =>
      `${contributors.toLocaleString()} CONTRIBUTORS · ${prs.toLocaleString()} MERGED PRS`,
    tierLabels: {
      core: 'Core contributor',
      active: 'Frequent contributor',
      regular: 'Regular contributor',
      community: 'Community contributor',
    },
    legendShown: 'Shown',
    legendUnshown: 'Upcoming',
    legendReleaseNode: 'Release',
    tooltipReleases: (count) => `${count} ${count === 1 ? 'release' : 'releases'}`,
    tooltipActivity: (count) => `+${count.toLocaleString()} activity`,
    tooltipNewContributors: (count) => `+${count} new`,
    tooltipInitPhase: 'Early commits before v0.1.0',
    milestones: {
      init: { label: 'Origin', summary: 'First commit' },
      public: { label: 'Public', summary: 'Pi & Claude Code in Codex Desktop' },
      collab: { label: 'Multi-Agent', summary: 'SSH nodes & cross-Agent delegation' },
      crossPlatform: {
        label: 'Cross-platform',
        summary: 'Standalone Web, native desktop, Android & plugins',
      },
      groupChat: { label: 'Agent Groups', summary: 'Multi-Harness group chats & Roles' },
      now: { label: 'Now', summary: '22+ Harnesses & full workbench' },
    },
  },
};

interface TimelineBarBucket {
  readonly barIdx: number;
  readonly isPrelude: boolean;
  readonly startTagIdx: number;
  readonly endTagIdx: number;
  readonly startTagName: string;
  readonly endTagName: string;
  readonly date: string;
  readonly releaseCount: number;
  readonly activity: number;
  readonly newContributors: number;
  readonly heightPct: number;
  readonly hasReleaseDot: boolean;
  milestoneId: EvolutionMilestoneId | null;
}

interface ResolvedMilestone {
  readonly id: EvolutionMilestoneId;
  readonly barIdx: number;
  readonly tagIdx: number;
  readonly displayTag: string;
  readonly date: string;
  readonly pct: number;
  readonly mobileVisible: boolean;
  readonly showBottomLabel: boolean;
}

const PRELUDE_WEIGHTS = [0.36, 0.48, 0.42, 0.58, 0.5, 0.64, 0.56, 0.7, 0.6, 0.66] as const;

function interpolatePreludeDate(index: number, total: number, publicDate: string): string {
  const startMs = Date.parse('2026-07-26T00:00:00Z');
  const endMs = Date.parse(`${publicDate || '2026-08-09'}T00:00:00Z`);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
    return '2026-07-26';
  }
  const ratio = total <= 1 ? 0 : index / total;
  const d = new Date(startMs + (endMs - startMs) * ratio);
  return d.toISOString().slice(0, 10);
}

function buildEvolutionTimeline(dataset: ContributorsDataset): {
  bars: TimelineBarBucket[];
  milestones: ResolvedMilestone[];
} {
  const tags = dataset.tags;
  const nTags = tags.length;
  if (nTags === 0) return { bars: [], milestones: [] };

  const usePrelude = nTags >= 10 && tags[0]!.name === 'v0.1.0';
  const preludeCount = usePrelude ? PRELUDE_WEIGHTS.length : 0;
  const releaseBarCount = Math.min(nTags, usePrelude ? 42 : Math.max(1, Math.min(52, nTags)));

  const rawBuckets: Array<{
    isPrelude: boolean;
    startTagIdx: number;
    endTagIdx: number;
    startTagName: string;
    endTagName: string;
    date: string;
    releaseCount: number;
    activity: number;
    newContributors: number;
    hasReleaseDot: boolean;
    fixedRatio?: number;
  }> = [];

  if (usePrelude) {
    const publicDate = tags[0]!.date || '2026-08-09';
    for (let i = 0; i < preludeCount; i++) {
      rawBuckets.push({
        isPrelude: true,
        startTagIdx: 0,
        endTagIdx: 0,
        startTagName: i === 0 ? 'init' : 'pre-v0.1',
        endTagName: i === 0 ? 'init' : 'pre-v0.1',
        date: interpolatePreludeDate(i, preludeCount, publicDate),
        releaseCount: 0,
        activity: Math.round(6 + PRELUDE_WEIGHTS[i]! * 18),
        newContributors: i === 0 ? 1 : 0,
        hasReleaseDot: i === 0,
        fixedRatio: PRELUDE_WEIGHTS[i]!,
      });
    }
  }

  for (let b = 0; b < releaseBarCount; b++) {
    const startIdx = Math.floor((b * nTags) / releaseBarCount);
    const nextStart = Math.floor(((b + 1) * nTags) / releaseBarCount);
    const endIdx = Math.max(startIdx, Math.min(nTags - 1, nextStart - 1));
    const slice: ContributorReleaseTag[] = [];
    let activity = 0;
    let newContribs = 0;
    for (let t = startIdx; t <= endIdx; t++) {
      const item = tags[t]!;
      slice.push(item);
      activity += item.weight;
      newContribs += item.newContributors;
    }
    const first = slice[0]!;
    const last = slice[slice.length - 1]!;
    rawBuckets.push({
      isPrelude: false,
      startTagIdx: startIdx,
      endTagIdx: endIdx,
      startTagName: first.name,
      endTagName: last.name,
      date: last.date || first.date || '',
      releaseCount: slice.length,
      activity: Math.max(1, activity),
      newContributors: newContribs,
      hasReleaseDot: true,
    });
  }

  const releaseScores = rawBuckets
    .filter((b) => !b.isPrelude)
    .map((b) => Math.sqrt(b.activity + b.newContributors * 10));
  const maxScore = Math.max(1, ...releaseScores);
  const minScore = Math.min(...releaseScores);
  const span = Math.max(0.001, maxScore - minScore);

  const bars: TimelineBarBucket[] = rawBuckets.map((raw, idx) => {
    let heightPct: number;
    if (raw.fixedRatio !== undefined) {
      heightPct = Math.round(24 + raw.fixedRatio * 56);
    } else {
      const score = Math.sqrt(raw.activity + raw.newContributors * 10);
      const norm = (score - minScore) / span;
      heightPct = Math.round(24 + norm * 76);
    }
    return {
      barIdx: idx,
      isPrelude: raw.isPrelude,
      startTagIdx: raw.startTagIdx,
      endTagIdx: raw.endTagIdx,
      startTagName: raw.startTagName,
      endTagName: raw.endTagName,
      date: raw.date,
      releaseCount: raw.releaseCount,
      activity: raw.activity,
      newContributors: raw.newContributors,
      heightPct,
      hasReleaseDot: raw.hasReleaseDot,
      milestoneId: null,
    };
  });

  const totalBars = Math.max(1, bars.length - 1);
  const resolved: ResolvedMilestone[] = [];
  const usedBars = new Set<number>();

  for (const spec of CODEXHOST_EVOLUTION_MILESTONES) {
    let barIdx = -1;
    let tagIdx = 0;
    let displayTag = spec.displayTag;
    let date = spec.date;

    if (spec.tagName === null) {
      if (!usePrelude) continue;
      barIdx = 0;
      tagIdx = 0;
    } else if (spec.tagName === '__latest__') {
      barIdx = bars.length - 1;
      tagIdx = nTags - 1;
      displayTag = tags[nTags - 1]!.name;
      date = tags[nTags - 1]!.date || '';
    } else {
      const foundTagIdx = tags.findIndex((t) => t.name === spec.tagName);
      if (foundTagIdx < 0) continue;
      tagIdx = foundTagIdx;
      date = tags[foundTagIdx]!.date || spec.date;
      const foundBar = bars.find(
        (b) => !b.isPrelude && foundTagIdx >= b.startTagIdx && foundTagIdx <= b.endTagIdx,
      );
      if (!foundBar) continue;
      barIdx = foundBar.barIdx;
    }

    if (barIdx < 0 || usedBars.has(barIdx)) continue;
    usedBars.add(barIdx);
    bars[barIdx]!.milestoneId = spec.id;
    resolved.push({
      id: spec.id,
      barIdx,
      tagIdx,
      displayTag,
      date,
      pct: (barIdx / totalBars) * 100,
      mobileVisible: Boolean(spec.mobileVisible),
      showBottomLabel: true,
    });
  }

  const finalMilestones: ResolvedMilestone[] = [];
  let lastShownPct = -100;
  for (let i = 0; i < resolved.length; i++) {
    const item = resolved[i]!;
    const isEdge = i === 0 || i === resolved.length - 1;
    const nextItem = resolved[i + 1];
    const minGap = i === 1 ? 16.5 : 14;
    const tooClosePrev = !isEdge && item.pct - lastShownPct < minGap;
    const tooCloseLast =
      !isEdge &&
      nextItem !== undefined &&
      resolved.length - 1 === i + 1 &&
      nextItem.pct - item.pct < 15;
    const showBottomLabel = isEdge || (!tooClosePrev && !tooCloseLast);
    if (showBottomLabel) {
      lastShownPct = item.pct;
    }
    finalMilestones.push({ ...item, showBottomLabel });
  }

  return { bars, milestones: finalMilestones };
}

function tierColorCssVar(tier: ContributorTier): string {
  switch (tier) {
    case 'core':
      return 'var(--cw-tier-core)';
    case 'active':
      return 'var(--cw-tier-active)';
    case 'regular':
      return 'var(--cw-tier-regular)';
    default:
      return 'var(--cw-tier-community)';
  }
}

interface ContributorsPoolStageProps {
  dataset: ContributorsDataset;
  locale: Locale;
  dark: boolean;
}

export function ContributorsPoolStage({ dataset, locale, dark }: ContributorsPoolStageProps) {
  const copy = POOL_COPY[locale];
  const { bars, milestones } = useMemo(() => buildEvolutionTimeline(dataset), [dataset]);

  const [zeroG, setZeroG] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [searchCount, setSearchCount] = useState<number | null>(null);
  const [isReplaying, setIsReplaying] = useState(true);
  const [hintFaded, setHintFaded] = useState(false);
  const [isCoarse, setIsCoarse] = useState(false);
  const [currentBarIdx, setCurrentBarIdx] = useState(() => Math.max(0, bars.length - 1));
  const [hoveredBarIdx, setHoveredBarIdx] = useState(-1);
  const [spotlightPeople, setSpotlightPeople] = useState<{
    tagLabel: string;
    people: ContributorEntry[];
  } | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ left: number; barIdx: number } | null>(null);

  const insetRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackAreaRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  // High-frequency DOM refs updated directly inside rAF to keep React render cost at zero
  const statContribRef = useRef<HTMLElement | null>(null);
  const statPrsRef = useRef<HTMLElement | null>(null);
  const statCommitsRef = useRef<HTMLElement | null>(null);
  const statReleasesRef = useRef<HTMLElement | null>(null);
  const ratioRef = useRef<HTMLSpanElement | null>(null);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const cardAvatarRef = useRef<HTMLDivElement | null>(null);
  const cardLoginRef = useRef<HTMLDivElement | null>(null);
  const cardTierDotRef = useRef<HTMLSpanElement | null>(null);
  const cardTierTextRef = useRef<HTMLSpanElement | null>(null);
  const cardStatsRef = useRef<HTMLDivElement | null>(null);
  const cardPrPillRef = useRef<HTMLDivElement | null>(null);
  const cardPrValRef = useRef<HTMLElement | null>(null);
  const cardCommitValRef = useRef<HTMLElement | null>(null);
  const cardFirstTagRef = useRef<HTMLElement | null>(null);
  const cardFirstDateRef = useRef<HTMLSpanElement | null>(null);
  const cardCohortTextRef = useRef<HTMLSpanElement | null>(null);
  const cardCohortWinRef = useRef<HTMLSpanElement | null>(null);
  const cardGithubLinkRef = useRef<HTMLAnchorElement | null>(null);

  const engineRef = useRef<ContributorsPoolEngine | null>(null);
  const barsRef = useRef(bars);
  barsRef.current = bars;
  const copyRef = useRef(copy);
  copyRef.current = copy;
  const currentBarIdxRef = useRef(currentBarIdx);
  currentBarIdxRef.current = currentBarIdx;
  const isScrubbingRef = useRef(false);
  const hasInteractedRef = useRef(false);
  const hintTimerRef = useRef<number | null>(null);

  const markInteracted = () => {
    if (hasInteractedRef.current) return;
    hasInteractedRef.current = true;
    hintTimerRef.current = window.setTimeout(() => setHintFaded(true), 3500);
  };

  // Sync theme mode directly into running engine
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.themeMode = dark ? 'dark' : 'light';
    }
  }, [dark]);

  // Sync remote dataset updates without tearing down physics
  useEffect(() => {
    if (engineRef.current && engineRef.current.dataset !== dataset) {
      engineRef.current.updateDataset(dataset);
      setCurrentBarIdx(Math.max(0, bars.length - 1));
    }
  }, [dataset, bars.length]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsCoarse(Boolean(window.matchMedia?.('(pointer: coarse)')?.matches));

    const canvas = canvasRef.current;
    const inset = insetRef.current;
    if (!canvas || !inset) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let lastCardBodyId: number | null = null;
    let lastCardPeerCount = -1;
    let destroyed = false;
    let isInViewport = true;
    let hasStartedInitialReplay = false;
    let rafId = 0;
    let lastFrameTime = performance.now();

    const hideHoverCard = () => {
      const card = cardRef.current;
      if (!card) return;
      card.classList.remove('visible', 'interactive');
      card.setAttribute('aria-hidden', 'true');
      lastCardBodyId = null;
      lastCardPeerCount = -1;
    };

    const syncHoverCard = (body: PhysicsBody | null, peerCount: number, interactive: boolean) => {
      const card = cardRef.current;
      const engine = engineRef.current;
      if (!card || !engine) return;
      if (!body || body.state !== 'active') {
        hideHoverCard();
        return;
      }
      const c = body.data;
      const curCopy = copyRef.current;
      if (lastCardBodyId !== c.id || lastCardPeerCount !== peerCount) {
        lastCardBodyId = c.id;
        lastCardPeerCount = peerCount;
        const av = engine.avatarCache.get(c.id);
        const avWrap = cardAvatarRef.current;
        if (avWrap) {
          avWrap.style.background = av ? av.color : '#52525b';
          avWrap.innerHTML = '';
          if (av && av.loaded && av.img) {
            const imgEl = document.createElement('img');
            imgEl.src = c.avatar;
            imgEl.alt = c.login;
            imgEl.referrerPolicy = 'no-referrer';
            avWrap.append(imgEl);
          } else {
            avWrap.textContent = av ? av.initials : '?';
          }
        }
        if (cardLoginRef.current) cardLoginRef.current.textContent = `@${c.login}`;
        if (cardTierDotRef.current)
          cardTierDotRef.current.style.background = tierColorCssVar(c.tier);
        if (cardTierTextRef.current) cardTierTextRef.current.textContent = curCopy.tierLabels[c.tier];
        if (cardPrPillRef.current && cardStatsRef.current && cardPrValRef.current) {
          if (c.prs > 0) {
            cardPrPillRef.current.style.display = '';
            cardStatsRef.current.classList.remove('single');
            cardPrValRef.current.textContent = c.prs.toLocaleString();
          } else {
            cardPrPillRef.current.style.display = 'none';
            cardStatsRef.current.classList.add('single');
          }
        }
        if (cardCommitValRef.current)
          cardCommitValRef.current.textContent = c.contributions.toLocaleString();
        if (cardFirstTagRef.current) cardFirstTagRef.current.textContent = c.firstTag;
        if (cardFirstDateRef.current) cardFirstDateRef.current.textContent = c.firstDate;
        if (cardGithubLinkRef.current) cardGithubLinkRef.current.href = c.url;

        const tags = engine.dataset.tags;
        const maxIdx = Math.max(0, tags.length - 1);
        const idx = c.firstTagIndex || 0;
        const loTag = tags[Math.max(0, idx - 3)]?.name ?? '';
        const hiTag = tags[Math.min(maxIdx, idx + 3)]?.name ?? '';
        if (cardCohortTextRef.current) {
          cardCohortTextRef.current.textContent =
            peerCount > 0 ? curCopy.cohortPeers(peerCount) : curCopy.cohortSolo;
        }
        if (cardCohortWinRef.current) {
          cardCohortWinRef.current.textContent = peerCount > 0 ? `${loTag}~${hiTag}` : '';
        }
      }

      card.classList.toggle('interactive', interactive);

      const cardW = Math.min(268, engine.width - 20);
      card.style.width = `${cardW}px`;
      const cardH = interactive ? 190 : 166;
      const margin = 10;

      let left: number;
      let top: number;
      if (interactive && (engine.selectedByTouch || engine.width < 480)) {
        left = (engine.width - cardW) * 0.5;
        top = body.y > engine.height * 0.48 ? margin : engine.height - cardH - margin;
      } else {
        const gap = body.r + 12;
        left = body.x - cardW * 0.5;
        top = body.y - gap - cardH;
        if (top < margin) {
          top = body.y + gap;
          if (top + cardH > engine.height - margin) {
            top = Math.max(margin, engine.height - cardH - margin);
          }
        }
        left = Math.max(margin, Math.min(engine.width - cardW - margin, left));
      }

      card.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
      card.classList.add('visible');
      card.setAttribute('aria-hidden', 'false');
    };

    const engine = new ContributorsPoolEngine(
      dataset,
      {
        onInteracted: markInteracted,
        onTimelineProgress(tagIdx, replaying) {
          const tags = engine.dataset.tags;
          const tag = tags[tagIdx];
          if (!tag) return;
          if (ratioRef.current) {
            ratioRef.current.textContent = `${tag.totalContributors} / ${engine.dataset.contributors.length}`;
          }
          if (statReleasesRef.current) {
            statReleasesRef.current.textContent = String(tagIdx + 1);
          }
          if (!isScrubbingRef.current) {
            const curBars = barsRef.current;
            let targetBar = Math.max(0, curBars.length - 1);
            for (let i = 0; i < curBars.length; i++) {
              const b = curBars[i]!;
              if (!b.isPrelude && tagIdx >= b.startTagIdx && tagIdx <= b.endTagIdx) {
                targetBar = i;
                break;
              }
            }
            const curBar = curBars[currentBarIdxRef.current];
            if (!(tagIdx === 0 && !replaying && curBar?.isPrelude)) {
              setCurrentBarIdx(targetBar);
            }
          }
          setIsReplaying(replaying);
        },
        onCardSync: syncHoverCard,
        onSearchCount(matchedCount) {
          setSearchCount(engine.searchQuery ? matchedCount : null);
        },
      },
      window.Image,
    );
    engine.themeMode = dark ? 'dark' : 'light';
    engineRef.current = engine;

    const reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null;
    engine.prefersReducedMotion = Boolean(reducedMotionQuery?.matches);
    const onReducedMotion = (e: MediaQueryListEvent) => {
      engine.prefersReducedMotion = Boolean(e.matches);
    };
    reducedMotionQuery?.addEventListener?.('change', onReducedMotion);

    const resizeCanvas = () => {
      const rect = inset.getBoundingClientRect();
      const w = Math.max(260, Math.floor(rect.width || 960));
      const h = Math.max(240, Math.floor(rect.height || 440));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      engine.resize(w, h, dpr);
    };
    resizeCanvas();

    const resizeObserver =
      typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(resizeCanvas) : null;
    resizeObserver?.observe(inset);

    const getCanvasPos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const pos = getCanvasPos(e);
      const now = performance.now();
      const p = engine.pointer;
      const isTouch = e.pointerType === 'touch';
      const hit = engine.hitTestBody(pos.x, pos.y, isTouch ? 6 : 0);

      if (isTouch && !hit) {
        if (engine.selectedBody) engine.clearLockedSelection();
        return;
      }

      p.inside = true;
      p.pointerType = e.pointerType || 'mouse';
      p.x = pos.x;
      p.y = pos.y;
      p.prevX = pos.x;
      p.prevY = pos.y;
      p.down = true;
      p.downX = pos.x;
      p.downY = pos.y;
      p.downTime = now;
      p.movedDist = 0;
      p.pointerId = e.pointerId;
      p.trail = [{ x: pos.x, y: pos.y, t: now }];

      if (hit) {
        if (isTouch) e.preventDefault();
        engine.blackHole.holdingBlank = false;
        p.dragBody = hit;
        p.dragOffsetX = hit.x - pos.x;
        p.dragOffsetY = hit.y - pos.y;
        if (!isTouch) p.hoverBody = hit;
        canvas.setPointerCapture?.(e.pointerId);
        canvas.classList.add('dragging');
        canvas.classList.remove('hovering');
        engine.updateCohortPeers(null);
        hideHoverCard();
        markInteracted();
      } else {
        engine.blackHole.holdingBlank = true;
        engine.blackHole.holdStart = now;
        engine.blackHole.x = pos.x;
        engine.blackHole.y = pos.y;
        canvas.setPointerCapture?.(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const pos = getCanvasPos(e);
      const now = performance.now();
      const p = engine.pointer;
      p.pointerType = e.pointerType || 'mouse';
      if (!p.inside) {
        p.prevX = pos.x;
        p.prevY = pos.y;
      }
      p.inside = true;
      p.x = pos.x;
      p.y = pos.y;

      if (!p.dragBody && !engine.blackHole.active) {
        engine.recordWakePoint(pos.x, pos.y, now, p.speed);
      }

      if (p.down) {
        p.movedDist = Math.max(p.movedDist, Math.hypot(pos.x - p.downX, pos.y - p.downY));
        p.trail.push({ x: pos.x, y: pos.y, t: now });
        while (p.trail.length > 6) p.trail.shift();

        if (engine.blackHole.active) {
          engine.blackHole.x = Math.max(24, Math.min(engine.width - 24, pos.x));
          engine.blackHole.y = Math.max(24, Math.min(engine.height - 24, pos.y));
        } else if (engine.blackHole.holdingBlank && p.movedDist > 14) {
          engine.blackHole.holdingBlank = false;
        }
      }

      if (e.pointerType !== 'touch' && !p.dragBody && !engine.blackHole.active) {
        const hit = engine.hitTestBody(pos.x, pos.y);
        p.hoverBody = hit;
        canvas.classList.toggle('hovering', Boolean(hit));
        if (hit) {
          engine.updateCohortPeers(hit);
          syncHoverCard(hit, engine.activeCohortPeers.length, hit === engine.selectedBody);
        } else if (engine.selectedBody && engine.selectedBody.state === 'active') {
          engine.updateCohortPeers(engine.selectedBody);
          syncHoverCard(engine.selectedBody, engine.activeCohortPeers.length, true);
        } else {
          engine.updateCohortPeers(null);
          hideHoverCard();
        }
      }
    };

    const finishPointer = (e: PointerEvent | null, canceled: boolean) => {
      const p = engine.pointer;
      if (!p.down) return;
      const now = performance.now();
      const dragged = p.dragBody;
      const isTouch = e?.pointerType === 'touch' || p.pointerType === 'touch';
      const wasVortex = engine.blackHole.active;

      if (engine.blackHole.active) {
        engine.releaseBlackHole();
      } else {
        engine.blackHole.holdingBlank = false;
      }

      const dtDown = now - p.downTime;
      const isTap = !canceled && p.movedDist < (isTouch ? 11 : 6.5) && dtDown < (isTouch ? 360 : 340);

      if (dragged) {
        if (isTap) {
          if (isTouch) {
            if (engine.selectedBody === dragged) {
              engine.clearLockedSelection();
            } else {
              engine.selectedBody = dragged;
              engine.selectedByTouch = true;
              dragged.vy = Math.min(dragged.vy, -140);
              engine.updateCohortPeers(dragged);
              syncHoverCard(dragged, engine.activeCohortPeers.length, true);
            }
          } else {
            dragged.vy = -210;
            dragged.omega += (Math.random() - 0.5) * 3;
            if (dragged.data.url) {
              window.open(dragged.data.url, '_blank', 'noopener,noreferrer');
            }
          }
        } else if (p.trail.length >= 2) {
          let ref = p.trail[0]!;
          for (let i = p.trail.length - 1; i >= 0; i--) {
            if (now - p.trail[i]!.t <= 95) ref = p.trail[i]!;
            else break;
          }
          const last = p.trail[p.trail.length - 1]!;
          const spanSec = Math.max(0.012, (last.t - ref.t) / 1000);
          let tvx = ((last.x - ref.x) / spanSec) * 0.92;
          let tvy = ((last.y - ref.y) / spanSec) * 0.92;
          const mag = Math.hypot(tvx, tvy);
          if (mag > 1850) {
            tvx = (tvx / mag) * 1850;
            tvy = (tvy / mag) * 1850;
          }
          dragged.vx = tvx;
          dragged.vy = tvy;
          dragged.omega = (tvx / Math.max(14, dragged.r)) * 0.48;
        }
        p.dragBody = null;
        canvas.classList.remove('dragging');
      } else if (!wasVortex && isTap && engine.selectedBody) {
        engine.clearLockedSelection();
      }

      if (e && canvas.hasPointerCapture?.(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
      if (isTouch) {
        p.inside = false;
        p.vx = 0;
        p.vy = 0;
        p.speed = 0;
      }
      p.down = false;
      p.pointerId = null;
      p.trail = [];
    };

    const onPointerUp = (e: PointerEvent) => finishPointer(e, false);
    const onPointerCancel = (e: PointerEvent) => finishPointer(e, true);
    const onPointerLeave = () => {
      const p = engine.pointer;
      p.inside = false;
      p.vx = 0;
      p.vy = 0;
      p.speed = 0;
      if (!p.dragBody && !engine.blackHole.active) {
        p.hoverBody = null;
        canvas.classList.remove('hovering');
        if (engine.selectedBody && engine.selectedBody.state === 'active') {
          engine.updateCohortPeers(engine.selectedBody);
          syncHoverCard(engine.selectedBody, engine.activeCohortPeers.length, true);
        } else {
          engine.updateCohortPeers(null);
          hideHoverCard();
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('pointerleave', onPointerLeave);

    const tick = (now: number) => {
      if (destroyed) return;
      if (!isInViewport) {
        rafId = 0;
        return;
      }
      const rawDt = (now - lastFrameTime) / 1000;
      lastFrameTime = now;
      const dt = Math.min(1 / 30, Math.max(0.001, rawDt));

      engine.step(dt, now);
      if (statContribRef.current) {
        statContribRef.current.textContent = Math.round(
          engine.displayedContributors,
        ).toLocaleString();
      }
      if (statPrsRef.current) {
        statPrsRef.current.textContent = Math.round(engine.displayedPrs).toLocaleString();
      }
      if (statCommitsRef.current) {
        statCommitsRef.current.textContent = Math.round(engine.displayedCommits).toLocaleString();
      }

      const focus = engine.pointer.hoverBody || engine.selectedBody;
      if (
        focus &&
        focus.state === 'active' &&
        !engine.pointer.dragBody &&
        !engine.blackHole.active
      ) {
        syncHoverCard(focus, engine.activeCohortPeers.length, focus === engine.selectedBody);
      }

      const subtitle = copyRef.current.watermarkSubtitle(
        Math.round(engine.displayedContributors),
        Math.round(engine.displayedPrs),
      );
      engine.render(ctx, now, subtitle);

      rafId = window.requestAnimationFrame(tick);
    };

    const ensureLoopRunning = () => {
      if (destroyed || !isInViewport || rafId !== 0) return;
      if (!hasStartedInitialReplay) {
        hasStartedInitialReplay = true;
        if (engine.prefersReducedMotion) {
          engine.syncPoolToTag(Math.max(0, engine.dataset.tags.length - 1), true);
        } else {
          engine.startReplay();
        }
      }
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof window.IntersectionObserver === 'function') {
      intersectionObserver = new window.IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isInViewport = entry.isIntersecting;
          if (isInViewport) {
            ensureLoopRunning();
          } else if (rafId !== 0) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { threshold: 0.05 },
      );
      intersectionObserver.observe(inset);
    }
    ensureLoopRunning();

    return () => {
      destroyed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      reducedMotionQuery?.removeEventListener?.('change', onReducedMotion);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      engineRef.current = null;
    };
    // Mount physics engine once; subsequent dataset/theme changes sync via dedicated effects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Timeline hover / scrub helpers
  const syncTimelineSpotlight = (barIdx: number) => {
    const bar = bars[barIdx];
    const engine = engineRef.current;
    if (!bar || !engine) {
      engine?.clearTimelineHighlight();
      setSpotlightPeople(null);
      return;
    }

    const activeMatched = engine.setTimelineHighlightRange(bar.startTagIdx, bar.endTagIdx);
    let people: ContributorEntry[] = activeMatched;
    if (people.length === 0) {
      people = engine.dataset.contributors
        .filter((c) => c.firstTagIndex >= bar.startTagIdx && c.firstTagIndex <= bar.endTagIdx)
        .sort((a, b) => b.prs - a.prs || b.contributions - a.contributions);
    }

    if (people.length === 0) {
      setSpotlightPeople(null);
    } else {
      const tagLabel = bar.isPrelude
        ? '07-26'
        : bar.startTagName === bar.endTagName
          ? bar.startTagName
          : `${bar.startTagName}–${bar.endTagName}`;
      setSpotlightPeople({ tagLabel, people });
      setHintFaded(true);
    }
  };

  const clearTimelineSpotlight = () => {
    engineRef.current?.clearTimelineHighlight();
    setSpotlightPeople(null);
    setHoveredBarIdx(-1);
    setTooltipPos(null);
  };

  const computeTooltipLeft = (barIdx: number): number => {
    const total = Math.max(1, bars.length - 1);
    const ratio = bars.length <= 1 ? 1 : barIdx / total;
    const trackW = Math.max(220, trackAreaRef.current?.getBoundingClientRect().width || 800);
    const tipW = tooltipRef.current?.offsetWidth || 260;
    const rawLeft = ratio * trackW;
    const minLeft = tipW * 0.5 + 2;
    const maxLeft = Math.max(minLeft, trackW - tipW * 0.5 - 2);
    return Math.round(Math.max(minLeft, Math.min(maxLeft, rawLeft)));
  };

  const selectBarIndex = (barIdx: number, manual: boolean) => {
    if (bars.length === 0) return;
    const clamped = Math.max(0, Math.min(bars.length - 1, barIdx));
    const bar = bars[clamped]!;
    if (manual && engineRef.current) {
      markInteracted();
      engineRef.current.isReplaying = false;
      engineRef.current.syncPoolToTag(bar.endTagIdx, true);
    }
    setCurrentBarIdx(clamped);
  };

  const barIdxFromClientX = (clientX: number): number => {
    const rect = trackAreaRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || bars.length <= 1) return 0;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(ratio * (bars.length - 1));
  };

  const activeBar = bars[Math.max(0, Math.min(bars.length - 1, currentBarIdx))];
  const activeStageId = useMemo<EvolutionMilestoneId>(() => {
    let stage: EvolutionMilestoneId = milestones[0]?.id ?? 'now';
    for (const m of milestones) {
      if (currentBarIdx >= m.barIdx) stage = m.id;
    }
    return stage;
  }, [milestones, currentBarIdx]);

  const totalBarSpan = Math.max(1, bars.length - 1);
  const progressPct = bars.length <= 1 ? 100 : (currentBarIdx / totalBarSpan) * 100;

  const hoveredBar = tooltipPos ? bars[tooltipPos.barIdx] : null;
  const hoveredTipRange = hoveredBar
    ? hoveredBar.isPrelude
      ? hoveredBar.barIdx === 0
        ? 'init'
        : 'init — v0.1.0'
      : hoveredBar.startTagName === hoveredBar.endTagName
        ? hoveredBar.startTagName
        : `${hoveredBar.startTagName} – ${hoveredBar.endTagName}`
    : '';
  const hoveredTipMeta = useMemo(() => {
    if (!hoveredBar) return '';
    const parts: string[] = [];
    if (hoveredBar.date) parts.push(hoveredBar.date);
    if (hoveredBar.milestoneId) {
      const mc = copy.milestones[hoveredBar.milestoneId];
      parts.push(`${mc.label} · ${mc.summary}`);
    } else if (hoveredBar.isPrelude) {
      parts.push(copy.tooltipInitPhase);
    } else {
      parts.push(copy.tooltipReleases(hoveredBar.releaseCount));
      if (hoveredBar.newContributors > 0) {
        parts.push(copy.tooltipNewContributors(hoveredBar.newContributors));
      } else {
        parts.push(copy.tooltipActivity(hoveredBar.activity));
      }
    }
    return ` · ${parts.join(' · ')}`;
  }, [hoveredBar, copy]);

  const activeVersionLabel = activeBar
    ? activeBar.isPrelude
      ? currentBarIdx === 0
        ? 'init'
        : 'pre-v0.1'
      : dataset.tags[activeBar.endTagIdx]?.name ?? activeBar.endTagName
    : dataset.stats.latestTag;

  const activeDateLabel = activeBar
    ? activeBar.isPrelude
      ? activeBar.date
      : dataset.tags[activeBar.endTagIdx]?.date ?? activeBar.date
    : dataset.tags[dataset.tags.length - 1]?.date ?? '';

  return (
    <section className="cw-pool-panel" aria-label={copy.timelineAriaLabel}>
      {/* Top metrics & controls bar */}
      <header className="cw-pool-header">
        <div className="cw-pool-metrics">
          <span>
            <strong ref={statContribRef}>{dataset.stats.contributors.toLocaleString()}</strong>{' '}
            {copy.contributorsUnit}
          </span>
          <span className="cw-pool-metric-sep" aria-hidden="true">
            ·
          </span>
          <span>
            <strong ref={statPrsRef}>{dataset.stats.prs.toLocaleString()}</strong> {copy.prsUnit}
          </span>
          <span className="cw-pool-metric-sep" aria-hidden="true">
            ·
          </span>
          <span>
            <strong ref={statCommitsRef}>{dataset.stats.commits.toLocaleString()}</strong>{' '}
            {copy.commitsUnit}
          </span>
          <span className="cw-pool-metric-sep" aria-hidden="true">
            ·
          </span>
          <span>
            <strong ref={statReleasesRef}>{dataset.stats.releases.toLocaleString()}</strong>{' '}
            {copy.releasesUnit}
          </span>
        </div>

        <div className="cw-pool-toolbar">
          <div className={`cw-pool-search${searchValue ? ' has-query' : ''}`}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="text"
              className="cw-pool-search-input"
              placeholder={copy.searchPlaceholder}
              autoComplete="off"
              spellCheck={false}
              aria-label={copy.searchAriaLabel}
              value={searchValue}
              onChange={(e) => {
                const v = e.target.value;
                setSearchValue(v);
                markInteracted();
                engineRef.current?.setSearchQuery(v);
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === 'Escape') {
                  setSearchValue('');
                  engineRef.current?.setSearchQuery('');
                  (e.target as HTMLInputElement).blur();
                } else if (e.key === 'Enter' && engineRef.current?.searchQuery) {
                  const q = engineRef.current.searchQuery;
                  const hit = engineRef.current.bodies.find(
                    (b) => b.state === 'active' && b.data.login.toLowerCase().includes(q),
                  );
                  if (hit?.data.url) {
                    window.open(hit.data.url, '_blank', 'noopener,noreferrer');
                  }
                }
              }}
            />
            <span className="cw-pool-search-badge">{searchCount ?? ''}</span>
            <button
              type="button"
              className="cw-pool-search-clear"
              aria-label={copy.searchClearAriaLabel}
              onClick={() => {
                setSearchValue('');
                engineRef.current?.setSearchQuery('');
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            className={`cw-pool-btn${zeroG ? ' active' : ''}`}
            aria-pressed={zeroG}
            onClick={() => {
              const active = engineRef.current?.toggleZeroG() ?? false;
              setZeroG(active);
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="7" />
              <path d="M4.5 9.5c4.5-2.5 10.5-2.5 15 0" />
              <path d="M4.5 14.5c4.5 2.5 10.5 2.5 15 0" />
            </svg>
            <span>{copy.zeroGLabel}</span>
          </button>

          <button
            type="button"
            className="cw-pool-btn"
            onClick={() => engineRef.current?.shakePool()}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12h2M18 12h2M7.5 7.5 9 9M15 15l1.5 1.5M16.5 7.5 15 9M9 15l-1.5 1.5" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
            <span>{copy.shakeLabel}</span>
          </button>

          <button
            type="button"
            className="cw-pool-btn"
            onClick={() => {
              markInteracted();
              setZeroG(false);
              engineRef.current?.startReplay();
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            <span>{copy.replayLabel}</span>
          </button>
        </div>
      </header>

      {/* Physics pool stage */}
      <div className="cw-pool-inset" ref={insetRef}>
        <canvas className="cw-pool-canvas" ref={canvasRef} />

        <div className={`cw-pool-hint${hintFaded ? ' faded' : ''}`}>
          {isCoarse ? copy.touchHint : copy.desktopHint}
        </div>

        {/* Version spotlight pill synced with timeline hover/scrub */}
        <div
          className={`cw-ver-spotlight${spotlightPeople ? ' is-visible' : ''}`}
          aria-hidden={!spotlightPeople}
        >
          {spotlightPeople && (
            <>
              <span className="cw-ver-spotlight-tag">{spotlightPeople.tagLabel}</span>
              <div className="cw-ver-spotlight-list">
                {spotlightPeople.people.slice(0, isCoarse ? 2 : 5).map((person) => (
                  <span key={person.id} className="cw-ver-spotlight-person">
                    <span
                      className="cw-ver-spotlight-av"
                      style={{ background: getMorandiColor(person.login) }}
                    >
                      <img
                        src={person.avatar}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      <span>{getInitials(person.login)}</span>
                    </span>
                    <span className="cw-ver-spotlight-name">@{person.login}</span>
                  </span>
                ))}
                {spotlightPeople.people.length > (isCoarse ? 2 : 5) && (
                  <span className="cw-ver-spotlight-more">
                    +{spotlightPeople.people.length - (isCoarse ? 2 : 5)}
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Floating contributor hover/tap detail card */}
        <div className="cw-card" ref={cardRef} role="dialog" aria-hidden="true">
          <div className="cw-card-head">
            <div className="cw-card-avatar" ref={cardAvatarRef} />
            <div className="cw-card-identity">
              <div className="cw-card-login-row">
                <div className="cw-card-login" ref={cardLoginRef} />
                <button
                  type="button"
                  className="cw-card-close"
                  aria-label={copy.closeCardAriaLabel}
                  onClick={(e) => {
                    e.stopPropagation();
                    engineRef.current?.clearLockedSelection();
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="cw-card-tier-row">
                <span className="cw-card-tier-dot" ref={cardTierDotRef} />
                <span ref={cardTierTextRef} />
              </div>
            </div>
          </div>

          <div className="cw-card-stats" ref={cardStatsRef}>
            <div className="cw-card-stat pr" ref={cardPrPillRef}>
              <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z" />
              </svg>
              <strong ref={cardPrValRef} />
              <span>{copy.mergedPrLabel}</span>
            </div>
            <div className="cw-card-stat">
              <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M11.93 8.5a4.002 4.002 0 0 1-7.86 0H.75a.75.75 0 0 1 0-1.5h3.32a4.002 4.002 0 0 1 7.86 0h3.32a.75.75 0 0 1 0 1.5Zm-1.43-.75a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z" />
              </svg>
              <strong ref={cardCommitValRef} />
              <span>{copy.commitsLabel}</span>
            </div>
          </div>

          <div className="cw-card-meta">
            <span>
              {copy.firstJoinedLabel} <code ref={cardFirstTagRef} />
            </span>
            <span ref={cardFirstDateRef} />
          </div>

          <div className="cw-card-cohort">
            <span className="cw-card-cohort-pill">
              <span className="cw-card-cohort-dot" />
              <span ref={cardCohortTextRef} />
            </span>
            <span className="cw-card-cohort-win" ref={cardCohortWinRef} />
          </div>

          <div className="cw-card-foot-desktop">
            <span>{copy.desktopCardHint}</span>
            <span aria-hidden="true">↗</span>
          </div>

          <div className="cw-card-actions">
            <a
              className="cw-card-github"
              ref={cardGithubLinkRef}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{copy.githubProfileButton}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>

      {/* Evolution Histogram Timeline */}
      <footer className="cw-evo">
        <div className="cw-evo-top">
          <div className="cw-evo-left">
            <button
              type="button"
              className="cw-play-btn"
              aria-label={copy.playPauseAriaLabel}
              onClick={() => engineRef.current?.togglePlayPause()}
            >
              {isReplaying ? (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M7 5h3.5v14H7V5Zm6.5 0H17v14h-3.5V5Z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M7 5.5v13l11-6.5-11-6.5Z" />
                </svg>
              )}
            </button>
            <span className="cw-evo-ver">{activeVersionLabel}</span>
            <span className="cw-evo-date">{activeDateLabel}</span>
            <span className="cw-evo-stage">{copy.milestones[activeStageId].label}</span>
            <span className="cw-evo-ratio" ref={ratioRef}>
              {dataset.stats.contributors} / {dataset.stats.contributors}
            </span>
          </div>

          <div className="cw-evo-legend">
            <span className="cw-evo-legend-item">
              <span className="cw-evo-swatch shown" aria-hidden="true" />
              <span>{copy.legendShown}</span>
            </span>
            <span className="cw-evo-legend-item">
              <span className="cw-evo-swatch unshown" aria-hidden="true" />
              <span>{copy.legendUnshown}</span>
            </span>
            <span className="cw-evo-legend-item">
              <span className="cw-evo-swatch node" aria-hidden="true" />
              <span>{copy.legendReleaseNode}</span>
            </span>
          </div>
        </div>

        <div
          className="cw-evo-track-area"
          ref={trackAreaRef}
          role="slider"
          tabIndex={0}
          aria-label={copy.timelineAriaLabel}
          aria-valuemin={0}
          aria-valuemax={Math.max(0, dataset.tags.length - 1)}
          aria-valuenow={activeBar?.endTagIdx ?? Math.max(0, dataset.tags.length - 1)}
          onPointerDown={(e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            isScrubbingRef.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            const idx = barIdxFromClientX(e.clientX);
            setHoveredBarIdx(idx);
            selectBarIndex(idx, true);
            syncTimelineSpotlight(idx);
            setTooltipPos({ left: computeTooltipLeft(idx), barIdx: idx });
          }}
          onPointerMove={(e) => {
            const idx = barIdxFromClientX(e.clientX);
            setHoveredBarIdx(idx);
            if (isScrubbingRef.current) {
              selectBarIndex(idx, true);
            }
            syncTimelineSpotlight(idx);
            setTooltipPos({ left: computeTooltipLeft(idx), barIdx: idx });
          }}
          onPointerUp={(e) => {
            if (!isScrubbingRef.current) return;
            isScrubbingRef.current = false;
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            if (e.pointerType === 'touch') {
              clearTimelineSpotlight();
            }
          }}
          onPointerCancel={(e) => {
            if (!isScrubbingRef.current) return;
            isScrubbingRef.current = false;
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            clearTimelineSpotlight();
          }}
          onPointerLeave={() => {
            if (!isScrubbingRef.current) {
              clearTimelineSpotlight();
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
              e.preventDefault();
              const next = Math.max(0, currentBarIdx - 1);
              selectBarIndex(next, true);
              syncTimelineSpotlight(next);
            } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
              e.preventDefault();
              const next = Math.min(bars.length - 1, currentBarIdx + 1);
              selectBarIndex(next, true);
              syncTimelineSpotlight(next);
            } else if (e.key === 'Home') {
              e.preventDefault();
              selectBarIndex(0, true);
              syncTimelineSpotlight(0);
            } else if (e.key === 'End') {
              e.preventDefault();
              const last = Math.max(0, bars.length - 1);
              selectBarIndex(last, true);
              syncTimelineSpotlight(last);
            }
          }}
        >
          <div
            ref={tooltipRef}
            className={`cw-evo-tooltip${hoveredBar ? ' is-visible' : ''}`}
            style={{ left: tooltipPos ? `${tooltipPos.left}px` : '50%' }}
            aria-hidden={!hoveredBar}
          >
            <span className="cw-evo-tip-range">{hoveredTipRange}</span>
            <span className="cw-evo-tip-meta">{hoveredTipMeta}</span>
          </div>

          <div className="cw-evo-bars">
            {bars.map((b) => {
              const cls = [
                'cw-evo-bar-col',
                b.milestoneId ? 'is-milestone' : '',
                b.barIdx <= currentBarIdx ? 'is-shown' : '',
                b.barIdx === currentBarIdx ? 'is-current' : '',
                b.barIdx === hoveredBarIdx ? 'is-hovered' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <div key={b.barIdx} className={cls}>
                  <span className="cw-evo-bar-fill" style={{ height: `${b.heightPct}%` }} />
                </div>
              );
            })}
          </div>

          <div
            className="cw-evo-playhead"
            style={{ left: `${progressPct.toFixed(3)}%` }}
            aria-hidden="true"
          />

          <div className="cw-evo-rail">
            <div
              className="cw-evo-rail-progress"
              style={{ width: `${progressPct.toFixed(3)}%` }}
            />
            <div className="cw-evo-dots">
              {bars.map((b) => {
                const cls = [
                  'cw-evo-dot',
                  b.milestoneId ? 'is-milestone' : !b.hasReleaseDot ? 'is-empty' : '',
                  b.barIdx <= currentBarIdx ? 'is-shown' : '',
                  b.barIdx === currentBarIdx ? 'is-current' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <span
                    key={b.barIdx}
                    className={cls}
                    style={{ left: `${((b.barIdx / totalBarSpan) * 100).toFixed(3)}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="cw-evo-milestones">
          {milestones.map((m, i) => {
            const mc = copy.milestones[m.id];
            const pos = i === 0 ? 'first' : i === milestones.length - 1 ? 'last' : 'mid';
            const cls = [
              'cw-evo-milestone',
              !m.showBottomLabel ? 'is-crowded-hidden' : '',
              currentBarIdx >= m.barIdx ? 'is-reached' : '',
              currentBarIdx === m.barIdx ? 'is-active' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <button
                key={m.id}
                type="button"
                className={cls}
                data-pos={pos}
                data-mobile={m.mobileVisible ? 'true' : undefined}
                style={{ left: `${m.pct.toFixed(3)}%` }}
                title={`${m.displayTag} · ${m.date} · ${mc.summary}`}
                onClick={() => {
                  selectBarIndex(m.barIdx, true);
                  syncTimelineSpotlight(m.barIdx);
                  setTooltipPos({ left: computeTooltipLeft(m.barIdx), barIdx: m.barIdx });
                }}
                onPointerEnter={() => {
                  setHoveredBarIdx(m.barIdx);
                  syncTimelineSpotlight(m.barIdx);
                  setTooltipPos({ left: computeTooltipLeft(m.barIdx), barIdx: m.barIdx });
                }}
                onPointerLeave={() => {
                  if (!isScrubbingRef.current) {
                    clearTimelineSpotlight();
                  }
                }}
              >
                <span className="cw-evo-ms-tag">{m.displayTag}</span>
                <span className="cw-evo-ms-label">{mc.label}</span>
              </button>
            );
          })}
        </div>
      </footer>
    </section>
  );
}
