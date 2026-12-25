import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Cloud,
  Laptop,
  LayoutGrid,
  LogOut,
  Monitor,
  Shield,
  Smartphone,
  Terminal,
  UserCog,
} from 'lucide-react';
import {
  buildAccountLoginUrl,
  buildAuthorizeDeviceUrl,
  computeUserInitials,
  deleteWebAccount,
  fetchWebAccount,
  getAdminConsoleUrl,
  logoutAllWebDevices,
  logoutWebAccount,
  revokeWebDevice,
  type WebAccountDevice,
  type WebAccountResponse,
  type WebSyncObject,
} from '../data/account';
import { buildRoutePath, type Locale } from '../data/i18n';

interface AccountPageProps {
  locale: Locale;
  onNavigate: (path: string) => void;
  onSessionChange: () => void;
}

const ACCOUNT_COPY = {
  zh: {
    pageHeading: '账号控制台',
    loadingText: '正在同步账号信息…',
    signedOutTitle: '登录你的 CodexHost 账号',
    signedOutDesc: '登录后可查看已授权设备、云端偏好同步状态，并管理账号安全。',
    signInBtn: '前往登录',
    downloadBtn: '下载客户端',
    disabledTitle: '账号已停用',
    disabledDesc: '此账号当前无法使用，如有疑问请联系项目维护者。',
    deletedTitle: '账号已永久删除',
    deletedDesc: '此账号、关联身份、活跃会话及云端同步配置已全部清除。',
    backHomeBtn: '返回首页',
    loadErrorTitle: '暂时无法读取账号信息',
    retryBtn: '重试',
    navOverview: '总览',
    navDevices: '设备',
    navSync: '云端同步',
    navSecurity: '账号与安全',
    navAdmin: '管理后台',
    signOut: '退出登录',
    joinedPrefix: '加入于 ',
    welcomePrefix: '你好，',
    welcomeSub: '查看已登录设备、云端偏好同步状态并管理账号安全。',
    noticeRevoked: '已将该设备下线并吊销对应会话。',
    kpiDevicesTitle: '已登录设备',
    kpiDevicesOnline: '{count} 台当前在线',
    kpiDevicesNone: '暂未连接设备',
    kpiDevicesAllOffline: '当前均处于离线',
    kpiSyncTitle: '云端同步',
    kpiSyncCount: '{count} 项已同步',
    kpiSyncNone: '尚未同步',
    kpiSyncUpdated: '最近同步 · {time}',
    kpiSyncIdle: '在客户端开启后自动同步',
    kpiRelayTitle: '官方中继',
    kpiRelayReady: 'Relay v2 已就绪',
    kpiRelaySub: '端到端加密通道',
    devicesTitle: '设备与会话管理',
    devicesDesc: '当前已授权访问此 CodexHost 账号的客户端与活跃会话。',
    authorizeDevice: '授权新设备',
    onlineLabel: '在线',
    lastActivePrefix: '最近活跃 · ',
    revokeBtn: '下线',
    revokingBtn: '处理中…',
    emptyDevicesTitle: '还没有已连接的设备',
    emptyDevicesStep1Title: '在电脑或终端打开 CodexHost',
    emptyDevicesStep1Desc: '打开 CodexHost 桌面端或 CLI，在账号设置中发起登录。',
    emptyDevicesStep2Title: '完成设备配对授权',
    emptyDevicesStep2Desc: '在浏览器核对 8 位配对码，或点击右上角「授权新设备」手动输入。',
    syncTitle: '云端同步与隐私透明',
    syncDesc: '用于跨设备漫游的偏好与配置模块。',
    syncEmpty: '暂无已同步模块。在 CodexHost 客户端开启云同步后，已选偏好将自动在此展示。',
    syncUpdatedLabel: '最近同步 ',
    privacyNote: '仅同步你选择的偏好配置；代码仓库、对话内容与模型 API Key 始终留在你的本地设备。',
    securityTitle: '账号与安全',
    securityDesc: '管理已绑定的登录方式、全局会话与账号注销。',
    providersTitle: '已绑定登录方式',
    providersDesc: '可用于登录此账号的第三方身份认证。',
    logoutAllTitle: '退出全部设备',
    logoutAllDesc: '立即吊销所有已授权设备的会话令牌，各端需重新登录。',
    logoutAllBtn: '退出全部设备',
    dangerTitle: '删除账号',
    dangerDesc: '永久删除此账号、身份绑定、全部活跃会话及云端同步配置。',
    deleteStartBtn: '删除账号',
    deleteConfirmPrompt: '此操作不可恢复，所有云端配置、设备记录与活跃会话将被永久清除。',
    deleteConfirmBtn: '确认永久删除',
    deleteCancelBtn: '取消',
    modRoles: '角色与提示词',
    modPreferences: '应用偏好设置',
    modSkills: '技能与扩展配置',
    modAvatars: '自定义头像（{count} 项）',
    justNow: '刚刚',
    minsAgo: '{n} 分钟前',
    hoursAgo: '{n} 小时前',
    daysAgo: '{n} 天前',
    platformDesktop: '桌面端',
    platformWeb: 'Web',
    platformCli: 'CLI',
    platformMobile: '移动端',
    actionFailed: '操作失败，请稍后重试。',
  },
  en: {
    pageHeading: 'Account',
    loadingText: 'Loading account information…',
    signedOutTitle: 'Sign in to your CodexHost account',
    signedOutDesc:
      'Review authorized devices, inspect cloud preference sync, and manage account security.',
    signInBtn: 'Sign in',
    downloadBtn: 'Download',
    disabledTitle: 'Account disabled',
    disabledDesc: 'This account is currently disabled. Contact the maintainers if you need help.',
    deletedTitle: 'Account permanently deleted',
    deletedDesc: 'Your account, linked providers, active sessions, and cloud sync data are removed.',
    backHomeBtn: 'Back to home',
    loadErrorTitle: 'Unable to load account right now',
    retryBtn: 'Retry',
    navOverview: 'Overview',
    navDevices: 'Devices',
    navSync: 'Cloud Sync',
    navSecurity: 'Account & Security',
    navAdmin: 'Admin Console',
    signOut: 'Sign out',
    joinedPrefix: 'Joined ',
    welcomePrefix: 'Welcome back, ',
    welcomeSub: 'Manage signed-in devices, cloud preferences, and account security.',
    noticeRevoked: 'Device has been signed out and its session revoked.',
    kpiDevicesTitle: 'Signed-in Devices',
    kpiDevicesOnline: '{count} online now',
    kpiDevicesNone: 'No active devices',
    kpiDevicesAllOffline: 'All currently offline',
    kpiSyncTitle: 'Cloud Sync',
    kpiSyncCount: '{count} synced',
    kpiSyncNone: 'Not synced yet',
    kpiSyncUpdated: 'Updated {time}',
    kpiSyncIdle: 'Ready when you enable sync',
    kpiRelayTitle: 'Official Relay',
    kpiRelayReady: 'Relay v2 Ready',
    kpiRelaySub: 'End-to-end encrypted channel',
    devicesTitle: 'Devices & Sessions',
    devicesDesc: 'Clients currently authorized to access your CodexHost account.',
    authorizeDevice: 'Authorize Device',
    onlineLabel: 'Online',
    lastActivePrefix: 'Last active ',
    revokeBtn: 'Sign out',
    revokingBtn: 'Signing out…',
    emptyDevicesTitle: 'No devices connected yet',
    emptyDevicesStep1Title: 'Open CodexHost on your machine',
    emptyDevicesStep1Desc:
      'Launch CodexHost Desktop or CLI and start sign-in from Account settings.',
    emptyDevicesStep2Title: 'Authorize with pairing code',
    emptyDevicesStep2Desc:
      'Confirm the 8-character code in your browser or click Authorize Device above.',
    syncTitle: 'Cloud Sync & Privacy',
    syncDesc: 'Configuration modules stored for roaming across your devices.',
    syncEmpty:
      'No cloud-synced modules yet. Enable sync in CodexHost settings to roam preferences.',
    syncUpdatedLabel: 'Last synced ',
    privacyNote:
      'Only your selected preferences sync here. Code repositories, conversations, and model API keys always stay on your local device.',
    securityTitle: 'Account & Security',
    securityDesc: 'Sign-in providers, session controls, and account lifecycle.',
    providersTitle: 'Linked Sign-in Methods',
    providersDesc: 'Identity providers connected to this account.',
    logoutAllTitle: 'Sign Out All Devices',
    logoutAllDesc: 'Revoke all active client sessions and require sign-in on every device.',
    logoutAllBtn: 'Sign out all devices',
    dangerTitle: 'Delete Account',
    dangerDesc:
      'Permanently delete your account, linked providers, active sessions, and cloud-synced settings.',
    deleteStartBtn: 'Delete Account',
    deleteConfirmPrompt:
      'This cannot be undone. All cloud-synced settings, devices, and active sessions will be permanently removed.',
    deleteConfirmBtn: 'Confirm Permanent Deletion',
    deleteCancelBtn: 'Cancel',
    modRoles: 'Roles & Prompts',
    modPreferences: 'App Preferences',
    modSkills: 'Skills Configuration',
    modAvatars: 'Custom Avatars ({count})',
    justNow: 'just now',
    minsAgo: '{n}m ago',
    hoursAgo: '{n}h ago',
    daysAgo: '{n}d ago',
    platformDesktop: 'Desktop',
    platformWeb: 'Web',
    platformCli: 'CLI',
    platformMobile: 'Mobile',
    actionFailed: 'Action failed. Please try again.',
  },
} as const;

type CopyShape = (typeof ACCOUNT_COPY)['zh'] | (typeof ACCOUNT_COPY)['en'];

function tpl(str: string, vars: Record<string, string | number>): string {
  return str.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

function formatJoinedMonth(ts: number, locale: Locale): string {
  if (!ts || !Number.isFinite(ts)) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth();
  if (locale === 'zh') return `${year} 年 ${month + 1} 月`;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[month]} ${year}`;
}

function formatRelativeTime(ts: number, nowMs: number, t: CopyShape): string {
  if (!ts || !Number.isFinite(ts)) return '';
  const diff = Math.max(0, nowMs - ts);
  if (diff < 60_000) return t.justNow;
  const mins = Math.floor(diff / 60_000);
  if (mins < 60) return tpl(t.minsAgo, { n: mins });
  const hours = Math.floor(mins / 60);
  if (hours < 24) return tpl(t.hoursAgo, { n: hours });
  const days = Math.floor(hours / 24);
  if (days < 30) return tpl(t.daysAgo, { n: days });
  const d = new Date(ts);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

function formatPlatformLabel(raw: string, t: CopyShape): string {
  const s = (raw || '').trim();
  const lower = s.toLowerCase();
  if (lower.includes('darwin') || lower.includes('mac')) return 'macOS';
  if (lower.includes('win')) return 'Windows';
  if (lower.includes('linux')) return 'Linux';
  if (lower.includes('ios') || lower.includes('android') || lower.includes('mobile')) {
    return t.platformMobile;
  }
  if (lower === 'desktop') return t.platformDesktop;
  if (lower === 'web') return t.platformWeb;
  if (lower === 'cli') return t.platformCli;
  return s || t.platformDesktop;
}

function renderDeviceIcon(rawPlatform: string) {
  const lower = (rawPlatform || '').toLowerCase();
  if (lower.includes('cli') || lower.includes('linux') || lower.includes('ssh')) {
    return <Terminal className="w-4 h-4" strokeWidth={1.7} />;
  }
  if (lower.includes('ios') || lower.includes('android') || lower.includes('mobile')) {
    return <Smartphone className="w-4 h-4" strokeWidth={1.7} />;
  }
  return <Laptop className="w-4 h-4" strokeWidth={1.7} />;
}

function buildSyncModules(syncObjects: WebSyncObject[], t: CopyShape) {
  const modules: Array<{ key: string; label: string; updatedAt: number }> = [];
  let avatarCount = 0;
  let avatarLatest = 0;

  for (const obj of syncObjects) {
    if (obj.key === 'v1/roles.json') {
      modules.push({ key: obj.key, label: t.modRoles, updatedAt: obj.updatedAt });
    } else if (obj.key === 'v1/preferences.json') {
      modules.push({ key: obj.key, label: t.modPreferences, updatedAt: obj.updatedAt });
    } else if (obj.key === 'v1/skills.json') {
      modules.push({ key: obj.key, label: t.modSkills, updatedAt: obj.updatedAt });
    } else if (obj.key.startsWith('v1/avatars/')) {
      avatarCount += 1;
      if (obj.updatedAt > avatarLatest) avatarLatest = obj.updatedAt;
    } else {
      modules.push({ key: obj.key, label: obj.key, updatedAt: obj.updatedAt });
    }
  }

  if (avatarCount > 0) {
    modules.push({
      key: 'v1/avatars/*',
      label: tpl(t.modAvatars, { count: avatarCount }),
      updatedAt: avatarLatest,
    });
  }

  modules.sort((a, b) => b.updatedAt - a.updatedAt);
  return modules;
}

function formatProviderName(raw: string): string {
  const key = raw.toLowerCase();
  if (key === 'github') return 'GitHub';
  if (key === 'google') return 'Google';
  if (key === 'apple') return 'Apple';
  return raw;
}

type ViewState =
  | { kind: 'loading' }
  | { kind: 'signed-out' }
  | { kind: 'disabled' }
  | { kind: 'deleted' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; data: WebAccountResponse };

export function AccountPage({ locale, onNavigate, onSessionChange }: AccountPageProps) {
  const t = ACCOUNT_COPY[locale];
  const [view, setView] = useState<ViewState>({ kind: 'loading' });
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadAccount = useCallback(async () => {
    const res = await fetchWebAccount();
    if (res.status === 'ok') {
      setView({ kind: 'ready', data: res.data });
    } else if (res.status === 'unauthorized') {
      setView({ kind: 'signed-out' });
    } else if (res.status === 'disabled') {
      setView({ kind: 'disabled' });
    } else {
      setView({ kind: 'error', message: res.message });
    }
  }, []);

  useEffect(() => {
    void loadAccount();
  }, [loadAccount]);

  const handleRevokeDevice = async (device: WebAccountDevice) => {
    if (view.kind !== 'ready') return;
    const key = device.deviceId || device.sessionId || device.name;
    setBusyKey(key);
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await revokeWebDevice(view.data.csrfToken, {
        deviceId: device.deviceId,
        sessionId: device.sessionId,
      });
      if (!res.ok) {
        setErrorMsg(t.actionFailed);
      } else {
        setNotice(t.noticeRevoked);
        await loadAccount();
      }
    } catch {
      setErrorMsg(t.actionFailed);
    } finally {
      setBusyKey(null);
    }
  };

  const handleLogout = async () => {
    if (view.kind !== 'ready') return;
    setBusyKey('logout');
    setErrorMsg(null);
    try {
      await logoutWebAccount(view.data.csrfToken);
      setView({ kind: 'signed-out' });
      onSessionChange();
    } catch {
      setErrorMsg(t.actionFailed);
    } finally {
      setBusyKey(null);
    }
  };

  const handleLogoutAll = async () => {
    if (view.kind !== 'ready') return;
    setBusyKey('logout-all');
    setErrorMsg(null);
    try {
      const res = await logoutAllWebDevices(view.data.csrfToken);
      if (!res.ok) {
        setErrorMsg(t.actionFailed);
      } else {
        setView({ kind: 'signed-out' });
        onSessionChange();
      }
    } catch {
      setErrorMsg(t.actionFailed);
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteAccount = async () => {
    if (view.kind !== 'ready') return;
    setBusyKey('delete');
    setErrorMsg(null);
    try {
      const res = await deleteWebAccount(view.data.csrfToken);
      if (!res.ok) {
        setErrorMsg(t.actionFailed);
      } else {
        setView({ kind: 'deleted' });
        setConfirmDelete(false);
        onSessionChange();
      }
    } catch {
      setErrorMsg(t.actionFailed);
    } finally {
      setBusyKey(null);
    }
  };

  const loginUrl = buildAccountLoginUrl(locale);
  const downloadPath = buildRoutePath('download', locale);
  const homePath = buildRoutePath('home', locale);

  if (view.kind === 'loading') {
    return (
      <main className="min-h-[72vh] bg-canvas-subtle pt-28 pb-20">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-6">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink mb-2">
            {t.pageHeading}
          </h1>
          <p className="text-sm text-ink-secondary">{t.loadingText}</p>
        </div>
      </main>
    );
  }

  if (view.kind === 'signed-out' || view.kind === 'disabled' || view.kind === 'deleted' || view.kind === 'error') {
    const title =
      view.kind === 'signed-out'
        ? t.signedOutTitle
        : view.kind === 'disabled'
          ? t.disabledTitle
          : view.kind === 'deleted'
            ? t.deletedTitle
            : t.loadErrorTitle;
    const desc =
      view.kind === 'signed-out'
        ? t.signedOutDesc
        : view.kind === 'disabled'
          ? t.disabledDesc
          : view.kind === 'deleted'
            ? t.deletedDesc
            : view.message;

    return (
      <main className="min-h-[72vh] bg-canvas-subtle pt-28 pb-20 flex items-start justify-center">
        <div className="w-full max-w-[440px] mx-5 bg-surface-card border border-hairline rounded-2xl p-8 shadow-subtle">
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-ink">{title}</h1>
          <p className="mt-2 text-sm text-ink-secondary leading-relaxed">{desc}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {view.kind === 'error' ? (
              <button
                type="button"
                onClick={() => void loadAccount()}
                className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-cta text-cta-ink text-sm font-medium hover:bg-cta-hover transition-colors"
              >
                {t.retryBtn}
              </button>
            ) : view.kind === 'signed-out' ? (
              <>
                <a
                  href={loginUrl}
                  className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-cta text-cta-ink text-sm font-medium hover:bg-cta-hover transition-colors"
                >
                  {t.signInBtn}
                </a>
                <a
                  href={downloadPath}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(downloadPath);
                  }}
                  className="inline-flex items-center justify-center h-9 px-4 rounded-lg border border-hairline-strong text-sm font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors"
                >
                  {t.downloadBtn}
                </a>
              </>
            ) : (
              <a
                href={homePath}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(homePath);
                }}
                className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-cta text-cta-ink text-sm font-medium hover:bg-cta-hover transition-colors"
              >
                {t.backHomeBtn}
              </a>
            )}
          </div>
        </div>
      </main>
    );
  }

  const { user, isAdmin, devices, syncObjects, serverNowMs } = view.data;
  const nowMs = serverNowMs || Date.now();
  const initials = computeUserInitials(user.displayName, user.email);
  const safeAvatarUrl =
    typeof user.avatarUrl === 'string' && /^https?:\/\//i.test(user.avatarUrl) ? user.avatarUrl : '';
  const joinedText = formatJoinedMonth(user.createdAt, locale);
  const onlineCount = devices.filter((d) => d.online).length;
  const syncModules = buildSyncModules(syncObjects, t);
  const latestSyncAt = syncModules.length > 0 ? syncModules[0].updatedAt : 0;

  const deviceSubText =
    devices.length === 0
      ? t.kpiDevicesNone
      : onlineCount > 0
        ? tpl(t.kpiDevicesOnline, { count: onlineCount })
        : t.kpiDevicesAllOffline;

  const syncValueText =
    syncModules.length > 0 ? tpl(t.kpiSyncCount, { count: syncModules.length }) : t.kpiSyncNone;
  const syncSubText =
    latestSyncAt > 0
      ? tpl(t.kpiSyncUpdated, { time: formatRelativeTime(latestSyncAt, nowMs, t) })
      : t.kpiSyncIdle;

  return (
    <main className="min-h-[82vh] bg-canvas-subtle pt-24 pb-20">
      <div className="max-w-[1120px] mx-auto px-5 sm:px-6 grid grid-cols-1 md:grid-cols-[224px_minmax(0,1fr)] gap-8 lg:gap-10 items-start">
        {/* Frameless left navigation rail */}
        <aside className="md:sticky md:top-20 pb-4 md:pb-0 border-b md:border-b-0 border-hairline">
          <div className="flex md:flex-col items-center md:items-start gap-3 md:gap-0 pb-4 md:pb-5 md:border-b border-hairline">
            <div className="w-11 h-11 rounded-[11px] overflow-hidden border border-hairline bg-surface-muted text-ink font-semibold text-sm flex items-center justify-center shrink-0 md:mb-3">
              {safeAvatarUrl ? (
                <img
                  src={safeAvatarUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <div className="min-w-0 flex-1 md:w-full">
              <p className="text-[15px] font-semibold tracking-[-0.015em] text-ink truncate">
                {user.displayName}
              </p>
              {user.email ? (
                <p className="text-[12.5px] text-ink-secondary truncate mt-0.5">{user.email}</p>
              ) : null}
              {joinedText ? (
                <p className="text-[11.5px] text-ink-muted tabular-nums mt-1.5">
                  {t.joinedPrefix}
                  {joinedText}
                </p>
              ) : null}
            </div>
          </div>

          <nav
            aria-label="Account sections"
            className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pt-1 md:pt-3"
          >
            <a
              href="#overview"
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13.5px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors whitespace-nowrap"
            >
              <LayoutGrid className="w-4 h-4 shrink-0" strokeWidth={1.7} />
              <span>{t.navOverview}</span>
            </a>
            <a
              href="#devices"
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13.5px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors whitespace-nowrap"
            >
              <Monitor className="w-4 h-4 shrink-0" strokeWidth={1.7} />
              <span>{t.navDevices}</span>
            </a>
            <a
              href="#sync"
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13.5px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors whitespace-nowrap"
            >
              <Cloud className="w-4 h-4 shrink-0" strokeWidth={1.7} />
              <span>{t.navSync}</span>
            </a>
            <a
              href="#security"
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13.5px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors whitespace-nowrap"
            >
              <Shield className="w-4 h-4 shrink-0" strokeWidth={1.7} />
              <span>{t.navSecurity}</span>
            </a>

            {isAdmin ? (
              <>
                <div className="hidden md:block my-2 border-t border-hairline" />
                <a
                  href={getAdminConsoleUrl()}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13.5px] font-medium text-[var(--sync-accent)] hover:bg-surface-muted transition-colors whitespace-nowrap"
                >
                  <UserCog className="w-4 h-4 shrink-0" strokeWidth={1.7} />
                  <span className="flex-1">{t.navAdmin}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-75 shrink-0" strokeWidth={1.8} />
                </a>
              </>
            ) : null}
          </nav>

          <div className="hidden md:block mt-3 pt-3 border-t border-hairline">
            <button
              type="button"
              disabled={busyKey === 'logout'}
              onClick={() => void handleLogout()}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors disabled:opacity-50"
            >
              <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.7} />
              <span>{t.signOut}</span>
            </button>
          </div>
        </aside>

        {/* Right workspace */}
        <div className="flex flex-col gap-5 min-w-0">
          {notice ? (
            <div
              role="status"
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[13px] font-medium"
            >
              <Check className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span>{notice}</span>
            </div>
          ) : null}

          {errorMsg ? (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl border border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400 text-[13px] font-medium"
            >
              {errorMsg}
            </div>
          ) : null}

          {/* Overview */}
          <section id="overview" className="scroll-mt-20">
            <div className="mb-4">
              <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-ink leading-tight">
                {t.welcomePrefix}
                {user.displayName}
              </h1>
              <p className="mt-1 text-sm text-ink-secondary">{t.welcomeSub}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 bg-surface-card border border-hairline rounded-xl overflow-hidden shadow-subtle divide-y sm:divide-y-0 sm:divide-x divide-hairline">
              <div className="px-5 py-4">
                <div className="text-[12.5px] font-medium text-ink-muted mb-2">
                  {t.kpiDevicesTitle}
                </div>
                <div className="text-[22px] font-semibold tracking-[-0.02em] text-ink tabular-nums leading-snug">
                  {devices.length}
                </div>
                <div className="text-[12.5px] text-ink-secondary mt-1">{deviceSubText}</div>
              </div>

              <div className="px-5 py-4">
                <div className="text-[12.5px] font-medium text-ink-muted mb-2">
                  {t.kpiSyncTitle}
                </div>
                <div className="text-[17px] font-semibold tracking-[-0.015em] text-ink tabular-nums leading-snug pt-0.5">
                  {syncValueText}
                </div>
                <div className="text-[12.5px] text-ink-secondary mt-1.5">{syncSubText}</div>
              </div>

              <div className="px-5 py-4">
                <div className="text-[12.5px] font-medium text-ink-muted mb-2">
                  {t.kpiRelayTitle}
                </div>
                <div className="text-[17px] font-semibold tracking-[-0.015em] text-ink leading-snug pt-0.5 flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t.kpiRelayReady}</span>
                </div>
                <div className="text-[12.5px] text-ink-secondary mt-1.5">{t.kpiRelaySub}</div>
              </div>
            </div>
          </section>

          {/* Devices & Sessions */}
          <section
            id="devices"
            className="scroll-mt-20 bg-surface-card border border-hairline rounded-xl p-5 sm:p-6 shadow-subtle"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-ink">
                  {t.devicesTitle}
                </h2>
                <p className="text-[13px] text-ink-secondary mt-0.5">{t.devicesDesc}</p>
              </div>
              <a
                href={buildAuthorizeDeviceUrl(locale)}
                className="inline-flex items-center justify-center h-8 px-3.5 rounded-lg bg-cta text-cta-ink text-[13px] font-medium hover:bg-cta-hover transition-colors shrink-0 self-start"
              >
                {t.authorizeDevice}
              </a>
            </div>

            {devices.length === 0 ? (
              <div className="rounded-xl bg-surface-muted/70 border border-hairline p-4 sm:p-5">
                <p className="text-[13.5px] font-medium text-ink mb-3">{t.emptyDevicesTitle}</p>
                <ol className="space-y-3">
                  <li className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full border border-hairline-strong bg-surface-card text-[11.5px] font-semibold text-ink flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      1
                    </span>
                    <div>
                      <p className="text-[13px] font-medium text-ink">{t.emptyDevicesStep1Title}</p>
                      <p className="text-[12.5px] text-ink-secondary mt-0.5">
                        {t.emptyDevicesStep1Desc}
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full border border-hairline-strong bg-surface-card text-[11.5px] font-semibold text-ink flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      2
                    </span>
                    <div>
                      <p className="text-[13px] font-medium text-ink">{t.emptyDevicesStep2Title}</p>
                      <p className="text-[12.5px] text-ink-secondary mt-0.5">
                        {t.emptyDevicesStep2Desc}
                      </p>
                    </div>
                  </li>
                </ol>
              </div>
            ) : (
              <ul className="divide-y divide-hairline">
                {devices.map((d) => {
                  const rowKey = d.deviceId || d.sessionId || d.name;
                  const platformLabel = formatPlatformLabel(d.platform, t);
                  const isBusy = busyKey === rowKey;
                  return (
                    <li
                      key={rowKey}
                      className="py-3.5 first:pt-1 last:pb-1 flex items-center gap-3.5 flex-wrap sm:flex-nowrap"
                    >
                      <div className="w-9 h-9 rounded-lg bg-surface-muted border border-hairline text-ink-secondary flex items-center justify-center shrink-0">
                        {renderDeviceIcon(d.platform)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[14px] font-medium text-ink truncate">
                            {d.name}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-muted border border-hairline text-[11.5px] text-ink-secondary">
                            <span>{platformLabel}</span>
                            {d.appVersion ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">
                                  v{d.appVersion.replace(/^v/i, '')}
                                </span>
                              </>
                            ) : null}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[12px]">
                          {d.online ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-emerald-500"
                                aria-hidden="true"
                              />
                              {t.onlineLabel}
                            </span>
                          ) : (
                            <span className="text-ink-muted tabular-nums">
                              {t.lastActivePrefix}
                              {formatRelativeTime(d.lastActiveAt, nowMs, t)}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleRevokeDevice(d)}
                        className="h-8 px-3 rounded-lg border border-hairline-strong text-[12.5px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors disabled:opacity-50 shrink-0"
                      >
                        {isBusy ? t.revokingBtn : t.revokeBtn}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Cloud Sync & Privacy */}
          <section
            id="sync"
            className="scroll-mt-20 bg-surface-card border border-hairline rounded-xl p-5 sm:p-6 shadow-subtle"
          >
            <div className="mb-4">
              <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-ink">
                {t.syncTitle}
              </h2>
              <p className="text-[13px] text-ink-secondary mt-0.5">{t.syncDesc}</p>
            </div>

            {syncModules.length === 0 ? (
              <p className="text-[13.5px] text-ink-secondary py-1">{t.syncEmpty}</p>
            ) : (
              <ul className="divide-y divide-hairline">
                {syncModules.map((m) => (
                  <li
                    key={m.key}
                    className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
                  >
                    <span className="text-[13.5px] font-medium text-ink">{m.label}</span>
                    <span className="text-[12.5px] text-ink-muted tabular-nums shrink-0">
                      {t.syncUpdatedLabel}
                      {formatRelativeTime(m.updatedAt, nowMs, t)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 px-3.5 py-3 rounded-lg bg-surface-muted/75 border border-hairline flex items-start gap-2.5 text-[12.5px] text-ink-secondary leading-relaxed">
              <Shield
                className="w-4 h-4 shrink-0 mt-0.5 text-[var(--sync-accent)]"
                strokeWidth={1.7}
              />
              <span>{t.privacyNote}</span>
            </div>
          </section>

          {/* Account & Security */}
          <section
            id="security"
            className="scroll-mt-20 bg-surface-card border border-hairline rounded-xl p-5 sm:p-6 shadow-subtle"
          >
            <div className="mb-4">
              <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-ink">
                {t.securityTitle}
              </h2>
              <p className="text-[13px] text-ink-secondary mt-0.5">{t.securityDesc}</p>
            </div>

            <div className="divide-y divide-hairline">
              <div className="py-4 first:pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[14px] font-medium text-ink">{t.providersTitle}</p>
                  <p className="text-[12.5px] text-ink-secondary mt-0.5">{t.providersDesc}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {user.providers.map((p) => (
                    <span
                      key={p}
                      className="inline-flex items-center px-2.5 py-1 rounded-lg bg-surface-muted border border-hairline text-[12.5px] font-medium text-ink"
                    >
                      {formatProviderName(p)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[14px] font-medium text-ink">{t.logoutAllTitle}</p>
                  <p className="text-[12.5px] text-ink-secondary mt-0.5">{t.logoutAllDesc}</p>
                </div>
                <button
                  type="button"
                  disabled={busyKey === 'logout-all'}
                  onClick={() => void handleLogoutAll()}
                  className="h-8 px-3.5 rounded-lg border border-hairline-strong text-[12.5px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors disabled:opacity-50 self-start sm:self-auto shrink-0"
                >
                  {t.logoutAllBtn}
                </button>
              </div>

              <div className="py-4 last:pb-1 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[14px] font-medium text-ink">{t.dangerTitle}</p>
                    <p className="text-[12.5px] text-ink-secondary mt-0.5">{t.dangerDesc}</p>
                  </div>
                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="h-8 px-3.5 rounded-lg border border-red-500/30 text-[12.5px] font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors self-start sm:self-auto shrink-0"
                    >
                      {t.deleteStartBtn}
                    </button>
                  ) : null}
                </div>

                {confirmDelete ? (
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/25">
                    <p className="text-[13px] text-red-700 dark:text-red-300 leading-relaxed mb-3">
                      {t.deleteConfirmPrompt}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={busyKey === 'delete'}
                        onClick={() => void handleDeleteAccount()}
                        className="h-8 px-3.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[12.5px] font-medium transition-colors disabled:opacity-50"
                      >
                        {t.deleteConfirmBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="h-8 px-3.5 rounded-lg border border-hairline-strong bg-surface-card text-[12.5px] font-medium text-ink-secondary hover:text-ink transition-colors"
                      >
                        {t.deleteCancelBtn}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
