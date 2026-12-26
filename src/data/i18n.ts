export type Locale = 'zh' | 'en';
export type PageKey = 'home' | 'download' | 'contributors' | 'account';

export function parseRoute(pathname: string): { page: PageKey; pathLocale: Locale | null } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/en') return { page: 'home', pathLocale: 'en' };
  if (clean.startsWith('/en/download')) return { page: 'download', pathLocale: 'en' };
  if (clean.startsWith('/download')) return { page: 'download', pathLocale: null };
  if (clean.startsWith('/en/contributors')) return { page: 'contributors', pathLocale: 'en' };
  if (clean.startsWith('/contributors')) return { page: 'contributors', pathLocale: null };
  if (clean.startsWith('/en/account')) return { page: 'account', pathLocale: 'en' };
  if (clean.startsWith('/account')) return { page: 'account', pathLocale: null };
  return { page: 'home', pathLocale: null };
}

export function buildRoutePath(page: PageKey, locale: Locale): string {
  if (locale === 'en') {
    if (page === 'download') return '/en/download';
    if (page === 'contributors') return '/en/contributors';
    if (page === 'account') return '/en/account';
    return '/en';
  }
  if (page === 'download') return '/download';
  if (page === 'contributors') return '/contributors';
  if (page === 'account') return '/account';
  return '/';
}

export const PAGE_TITLES: Record<Locale, Record<PageKey, string>> = {
  zh: {
    home: 'CodexHost — Codex 级界面体验，真正好用的多 Agent 协作工作台',
    download: '下载 CodexHost — macOS · Windows · Linux · Android',
    contributors: '贡献者 — CodexHost 开源社区',
    account: '账号控制台 — CodexHost',
  },
  en: {
    home: 'CodexHost — Codex-Grade Interface for Multi-Agent Collaboration',
    download: 'Download CodexHost — macOS · Windows · Linux · Android',
    contributors: 'Contributors — CodexHost Open-Source Community',
    account: 'Account — CodexHost',
  },
};

export function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'zh';
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (queryLang === 'en' || queryLang === 'zh') return queryLang;
  try {
    const saved = localStorage.getItem('codexhost-lang');
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // ignore storage failures
  }
  const navLang = (navigator.language || 'zh-CN').toLowerCase();
  return navLang.startsWith('zh') ? 'zh' : 'en';
}

export const COPY = {
  zh: {
    nav: {
      collab: '协作',
      multiHost: '多机',
      ecosystem: '生态',
      contributors: '贡献者',
      community: '社区',
      docs: '文档',
      download: '下载',
      signIn: '登录',
      account: '账号',
      switchLang: 'English',
    },
    hero: {
      releaseNote: '多 Agent 群聊、跨 Agent 委派与多机互联',
      title: 'Codex 级界面体验，真正好用的多 Agent 协作工作台',
      subtitle:
        '把 20+ 款编程 Agent 收进一个界面：并行委派、拉群协作、多机互联跨机派活，手机随时同步。',
      downloadOs: {
        macos: '下载 macOS 版',
        windows: '下载 Windows 版',
        linux: '下载 Linux 版',
      },
      archShort: {
        'macos-arm64': 'Apple 芯片',
        'macos-x64': 'Intel 芯片',
        'windows-x64': '64 位',
        'windows-arm64': 'ARM64',
        'linux-x64': 'x64',
        'linux-arm64': 'ARM64',
      },
      otherPlatformsCta: '其他平台和手机',
      githubCta: '在 GitHub 上查看',
      installCmd: 'curl -fsSL https://chost.dev/install.sh | bash',
      copiedCmd: '已复制安装命令',
      metaStandalone: '无需安装 Codex，开箱即用',
      metaWinLinux: 'Windows / Linux',
      metaMobile: '手机端',
      metaOpen: '开源免费',
      moreAgents: '+8',
      tabs: [
        { id: 'delegation', label: '多 Agent 委派' },
        { id: 'groupchat', label: '多 Agent 群聊' },
        { id: 'standalone', label: '独立客户端' },
        { id: 'handoff', label: '上下文交接' },
        { id: 'multihost', label: '多机互联' },
        { id: 'native', label: '原生能力与扩展' },
      ] as const,
    },
    dualForm: {
      eyebrow: '三端实时同步',
      title: '一个后台，三端实时同步',
      lead: '独立桌面端、官方 Codex Desktop 与 Web / 手机共用同一后台，本机与远程会话实时一致。',
      items: [],
    },
    collab: {
      eyebrow: '多 Agent 协作',
      title: '拉群协作、并行委派与无损交接',
      lead: '把不同 Agent 与自定义角色拉进群聊协作，或打 # 并行派发独立子任务、跑完自动汇总回流。',
      bullets: [],
    },
    multiHost: {
      eyebrow: '跨机互联',
      title: '多机互联，跨机委派',
      lead: 'Mac、Linux 与 Windows 一键双向互通，不同机器上的不同 Agent 直接跨机派活并自动回流，手机随时审批与接管。',
      peerTitle: '',
      peerDesc: '',
      cards: [],
    },
    native: {
      eyebrow: '原生能力与扩展',
      title: '用你已有的，按你习惯扩展',
      lead: '保留各家原生协议，复用本机账号，扩展一次安装双端生效。',
      items: [],
    },
    faq: {
      eyebrow: '常见问题',
      title: '你可能想确认的 4 件事',
      items: [
        {
          q: '没装官方 Codex Desktop 或用 Linux 能用吗？',
          a: '可以。自带轻量独立桌面端与 Web 端，macOS / Windows / Linux 开箱即用；装了官方客户端也可随时切换增强模式。',
        },
        {
          q: '收费吗？代码和账号会经过第三方服务器吗？',
          a: 'LGPL-3.0 开源免费，无需注册账号；代码与凭据全部留在本机直连官方服务，不经过第三方代理。',
        },
        {
          q: '手机端怎么连上自己的电脑？',
          a: 'iOS 通过 TestFlight 安装、Android 直接装 APK，打开电脑端扫码即可直连；局域网、Tailscale 或端到端加密 Relay 均开箱即用。',
        },
        {
          q: '它和普通多模型聊天壳有什么区别？',
          a: '它直连各家编程 Agent 原生运行时，完整保留文件编辑、Worktree 隔离、Plan Mode、后台终端与子会话委派。',
        },
      ],
    },
    community: {
      githubTitle: '开源透明',
      githubDesc: 'LGPL-3.0 开源协议。',
      githubLink: 'GitHub 仓库',
      telegramTitle: 'Telegram 群',
      wechatTitle: '微信交流群',
      wechatDesc: '扫码加入微信交流群；如二维码过期或群满，可添加个人微信 a28417416（备注「CodexHost」）拉你进群。',
      wechatZoom: '点击查看大图',
      wechatModalTitle: '加入 CodexHost 微信交流群',
      wechatModalDesc: '打开微信扫码加入交流群；如二维码过期或群满，也可添加个人微信 a28417416（备注「CodexHost」）拉你进群。',
      close: '关闭',
    },
    bottomCta: {
      title: '一个工作台，调度你的全部编程 Agent',
      subtitle: 'LGPL-3.0 开源免费 · 本地优先 · macOS / Windows / Linux / 手机端',
      otherPlatforms: '全平台与手机端',
      meta: '',
      notifBadge: '',
      notifTitle: '',
      notifBody: '',
      notifAction: '',
    },
    footer: {
      license: 'LGPL-3.0 开源协议',
      download: '下载',
      changelog: '更新日志',
      docs: '文档',
    },
    downloadPage: {
      pillSuffix: '更新说明',
      title: '下载 CodexHost',
      subtitle: '开源免费，不用注册账号，一切都在本机运行。',
      osNames: {
        macos: 'CodexHost macOS 版',
        windows: 'CodexHost Windows 版',
        linux: 'CodexHost Linux 版',
      },
      archLabels: {
        'macos-arm64': 'Apple 芯片 (M1–M4)',
        'macos-x64': 'Intel 芯片',
        'windows-x64': '64 位 (x64)',
        'windows-arm64': 'ARM64',
        'linux-x64': '64 位 (x64)',
        'linux-arm64': 'ARM64',
      },
      switchArch: {
        macos: { arm64: 'Intel 芯片', x64: 'Apple 芯片' },
        windows: { x64: 'ARM64', arm64: '64 位 (x64)' },
        linux: { x64: 'ARM64', arm64: '64 位 (x64)' },
      },
      downloadBtn: {
        macos: '下载 macOS 版',
        windows: '下载 Windows 版',
        linux: '下载 Linux 版',
      },
      fromGithub: '从 GitHub 下载',
      detectedPrefix: '已自动匹配当前设备：',
      tips: {
        macos: '不确定是哪种芯片？点苹果菜单里的「关于本机」，看「芯片」或「处理器」。',
        windows: '绝大多数 Windows 电脑选择 64 位 (x64)；搭载高通骁龙的设备选 ARM64。',
        linux: '主流桌面与 x86 服务器选 64 位 (x64)；树莓派或 ARM 云主机选 ARM64。',
      },
      stepsHeading: '三步装好',
      copy: '复制',
      copied: '已复制',
      steps: {
        macos: [
          {
            title: '打开 .dmg 拖入「应用程序」',
            desc: '安装包已通过 Apple 官方签名与公证，双击 .dmg 拖进「应用程序」即可直接打开。',
          },
          {
            title: '或使用终端一键安装',
            desc: '在「终端」粘贴运行，自动校验 SHA-256 与签名并安装到「应用程序」：',
            command: 'curl -fsSL https://chost.dev/install.sh | bash',
          },
          {
            title: '开箱即用，自动识别本机 Agent',
            desc: '启动后自动发现本机已登录的 Codex、Claude Code、Pi 等工具，无需重复登录，内置自动更新检查。',
          },
        ],
        windows: [
          {
            title: '运行安装程序',
            desc: '双击下载的 .exe 文件完成安装，支持 Windows 10 / 11。',
          },
          {
            title: '如遇 SmartScreen 提示',
            desc: '点击「更多信息」→「仍要运行」即可继续安装。',
          },
          {
            title: '自动识别本机 Agent',
            desc: '启动后自动检测本机与 WSL 中已安装的编程 Agent，开箱即用。',
          },
        ],
        linux: [
          {
            title: '解压安装包',
            desc: '解压下载的 .tar.gz 压缩包至常用目录：',
            command: 'tar -xzf {{LINUX_TARBALL}}',
          },
          {
            title: '启动桌面或独立 Web 模式',
            desc: '直接运行解压目录内的 codexhost，或在无图形界面服务器以 Web 模式常驻。',
          },
          {
            title: '自动识别本机 Agent',
            desc: '自动读取当前 PATH 下已安装的 CLI Agent 与本机凭据，无需额外配置。',
          },
        ],
      },
      allTitle: '全部文件',
      allChangelog: '更新说明',
      allGithubRelease: 'GitHub Release',
      allGroupDesktop: '电脑',
      allGroupMobile: '手机和平板',
      allArchShort: {
        'macos-arm64': 'Apple 芯片',
        'macos-x64': 'Intel',
        'windows-x64': 'x64',
        'windows-arm64': 'ARM',
        'linux-x64': 'x64',
        'linux-arm64': 'ARM',
      },
      allIosLabel: 'iPhone 和 iPad',
      allIosRequirement: 'iOS 17 及以上',
      allIosJoinAction: '加入测试',
      allAndroidRequirement: 'Android 通用包',
      allGithubMirror: 'GitHub',
      allFooterNote: '文件按地区加速分发，连不上时每个文件都可直接从 GitHub 下载。',
      allHistoryLink: '历史版本',
      downloadAction: '下载',
      mobileTitle: '手机端',
      mobileSubtitle: '离开电脑也能随时跟进任务进度、语音输入与审批确认。',
      mobileAppsTitle: 'iOS & Android 客户端',
      mobileIosName: 'iPhone (TestFlight)',
      mobileAndroidName: 'Android APK',
      mobilePairDesc: '装好后在电脑端「设置 → 远程访问」扫配对码即可连接，支持局域网、Tailscale 与加密 Relay，也可直接用手机浏览器访问。',
      mobileQrCaption: '扫码安装',
      mobileQrDescBefore: '扫一扫，或在手机打开 ',
      mobileQrDescAfter: '，自动跳转对应系统的客户端。',
      mobileQrAriaLabel: '扫描二维码访问 chost.dev/m 下载 CodexHost 手机客户端',
      cliTitle: '开发者命令行',
      cliSubtitle: '也可直接在终端安装与升级。',
      cliMacosLabel: 'macOS 一键安装',
      cliNpmLabel: 'npm 全局安装 CLI',
      cliWingetLabel: 'Windows winget 安装',
    },
  },
  en: {
    nav: {
      collab: 'Workflow',
      multiHost: 'Multi-Host',
      ecosystem: 'Ecosystem',
      contributors: 'Contributors',
      community: 'Community',
      docs: 'Docs',
      download: 'Download',
      signIn: 'Sign in',
      account: 'Account',
      switchLang: '中文',
    },
    hero: {
      releaseNote: 'Multi-agent group chats, delegation & cross-machine mesh',
      title: 'Codex-grade interface. Multi-agent collaboration that just works.',
      subtitle:
        'Unify 20+ coding agents in one clean interface—parallel delegation, multi-agent group chats, and cross-machine dispatch synced across desktop, web, and mobile.',
      downloadOs: {
        macos: 'Download for macOS',
        windows: 'Download for Windows',
        linux: 'Download for Linux',
      },
      archShort: {
        'macos-arm64': 'Apple Silicon',
        'macos-x64': 'Intel',
        'windows-x64': 'x64',
        'windows-arm64': 'ARM64',
        'linux-x64': 'x64',
        'linux-arm64': 'ARM64',
      },
      otherPlatformsCta: 'Other platforms & mobile',
      githubCta: 'View on GitHub',
      installCmd: 'curl -fsSL https://chost.dev/install.sh | bash',
      copiedCmd: 'Install command copied',
      metaStandalone: 'Standalone app, no Codex needed',
      metaWinLinux: 'Windows & Linux',
      metaMobile: 'Mobile',
      metaOpen: 'Open Source & Free',
      moreAgents: '+8',
      tabs: [
        { id: 'delegation', label: 'Delegation' },
        { id: 'groupchat', label: 'Group Chats' },
        { id: 'standalone', label: 'Standalone App' },
        { id: 'handoff', label: 'Handoff' },
        { id: 'multihost', label: 'Multi-Host' },
        { id: 'native', label: 'Native & Extensions' },
      ] as const,
    },
    dualForm: {
      eyebrow: 'Live 3-client sync',
      title: 'One Host. Three clients, live in sync.',
      lead: 'Standalone Desktop, official Codex Desktop, and Web / mobile share one Host—every local and remote session stays in sync.',
      items: [],
    },
    collab: {
      eyebrow: 'Multi-Agent Collaboration',
      title: 'Group chats, parallel delegation, and lossless handoff.',
      lead: 'Team up multiple agents and custom roles in one Group Chat, or dispatch parallel child sessions with automatic report-back.',
      bullets: [],
    },
    multiHost: {
      eyebrow: 'Multi-Machine Mesh & Mobile',
      title: 'Bidirectional mesh. Cross-node delegation.',
      lead: 'Link Macs, Linux servers, and Windows rigs with one click so agents delegate directly across machines—and steer from your phone anywhere.',
      peerTitle: '',
      peerDesc: '',
      cards: [],
    },
    native: {
      eyebrow: 'Native & Extensible',
      title: 'Keep your tools. Extend your way.',
      lead: 'Native protocols, local credentials, and cross-surface extensions.',
      items: [],
    },
    faq: {
      eyebrow: 'FAQ',
      title: '4 quick answers',
      items: [
        {
          q: 'Can I use it on Linux or without Codex Desktop installed?',
          a: 'Yes. CodexHost includes a lightweight standalone Desktop and Web UI for macOS, Windows, and Linux.',
        },
        {
          q: 'Is it free? Does my code or key pass through your servers?',
          a: 'LGPL-3.0 open source and free, no account needed. Agents connect directly from your machine—zero third-party proxy.',
        },
        {
          q: 'How does the mobile app connect to my computer?',
          a: 'Install via TestFlight on iOS or APK on Android, then scan the QR code in desktop CodexHost—works over LAN, Tailscale, or end-to-end encrypted Relay.',
        },
        {
          q: 'How is this different from a multi-model chat wrapper?',
          a: 'CodexHost drives real coding agent runtimes over native protocols—keeping worktrees, Plan Mode, background terminals, and subagents intact.',
        },
      ],
    },
    community: {
      githubTitle: 'Open source',
      githubDesc: 'LGPL-3.0 open source.',
      githubLink: 'GitHub',
      telegramTitle: 'Telegram',
      wechatTitle: 'WeChat Group',
      wechatDesc: 'Scan to join the WeChat group, or add WeChat ID a28417416 with note “CodexHost”.',
      wechatZoom: 'Click to enlarge',
      wechatModalTitle: 'Join CodexHost WeChat Group',
      wechatModalDesc: 'Scan with WeChat to join the group. If the QR code has expired or the group is full, add WeChat ID a28417416 with note “CodexHost”.',
      close: 'Close',
    },
    bottomCta: {
      title: 'Every coding agent, one workspace.',
      subtitle: 'LGPL-3.0 Open Source · Local-first · macOS / Windows / Linux / Mobile',
      otherPlatforms: 'All platforms',
      meta: '',
      notifBadge: '',
      notifTitle: '',
      notifBody: '',
      notifAction: '',
    },
    footer: {
      license: 'LGPL-3.0 Open Source',
      download: 'Download',
      changelog: 'Changelog',
      docs: 'Docs',
    },
    downloadPage: {
      pillSuffix: 'Release notes',
      title: 'Download CodexHost',
      subtitle: 'Open source, free, no account required. Everything runs on your own machine.',
      osNames: {
        macos: 'CodexHost for macOS',
        windows: 'CodexHost for Windows',
        linux: 'CodexHost for Linux',
      },
      archLabels: {
        'macos-arm64': 'Apple Silicon (M1–M4)',
        'macos-x64': 'Intel',
        'windows-x64': '64-bit (x64)',
        'windows-arm64': 'ARM64',
        'linux-x64': '64-bit (x64)',
        'linux-arm64': 'ARM64',
      },
      switchArch: {
        macos: { arm64: 'Intel', x64: 'Apple Silicon' },
        windows: { x64: 'ARM64', arm64: '64-bit (x64)' },
        linux: { x64: 'ARM64', arm64: '64-bit (x64)' },
      },
      downloadBtn: {
        macos: 'Download for macOS',
        windows: 'Download for Windows',
        linux: 'Download for Linux',
      },
      fromGithub: 'Download from GitHub',
      detectedPrefix: 'Matched for this device: ',
      tips: {
        macos: 'Not sure which chip? Open the Apple menu → About This Mac and check Chip or Processor.',
        windows: 'Choose 64-bit (x64) for most Windows PCs, or ARM64 for Snapdragon devices.',
        linux: 'Choose 64-bit (x64) for standard workstations/servers, or ARM64 for ARM hosts.',
      },
      stepsHeading: 'Up and running in 3 steps',
      copy: 'Copy',
      copied: 'Copied',
      steps: {
        macos: [
          {
            title: 'Open .dmg and drag to Applications',
            desc: 'Signed and notarized by Apple—open the .dmg and drag codexhost.app into Applications to launch directly.',
          },
          {
            title: 'Or install from Terminal',
            desc: 'Run in Terminal to verify SHA-256 and signature and install into Applications:',
            command: 'curl -fsSL https://chost.dev/install.sh | bash',
          },
          {
            title: 'Ready out of the box',
            desc: 'Auto-detects Codex, Claude Code, Pi, and other local agents with no extra sign-in, plus built-in update checks.',
          },
        ],
        windows: [
          {
            title: 'Run the installer',
            desc: 'Double-click the downloaded .exe to install on Windows 10 or 11.',
          },
          {
            title: 'If SmartScreen appears',
            desc: 'Click “More info” and choose “Run anyway” to finish setup.',
          },
          {
            title: 'Auto-detects your local agents',
            desc: 'Automatically finds installed agents on Windows and inside WSL.',
          },
        ],
        linux: [
          {
            title: 'Extract the archive',
            desc: 'Unpack the .tar.gz bundle to your preferred directory:',
            command: 'tar -xzf {{LINUX_TARBALL}}',
          },
          {
            title: 'Launch Desktop or Web daemon',
            desc: 'Run codexhost directly on desktop Linux or start it in Web mode on headless servers.',
          },
          {
            title: 'Auto-detects your local agents',
            desc: 'Picks up installed CLI agents and local credentials from your environment.',
          },
        ],
      },
      allTitle: 'All files',
      allChangelog: 'Release notes',
      allGithubRelease: 'GitHub Release',
      allGroupDesktop: 'Desktop',
      allGroupMobile: 'Phone & Tablet',
      allArchShort: {
        'macos-arm64': 'Apple Silicon',
        'macos-x64': 'Intel',
        'windows-x64': 'x64',
        'windows-arm64': 'ARM',
        'linux-x64': 'x64',
        'linux-arm64': 'ARM',
      },
      allIosLabel: 'iPhone & iPad',
      allIosRequirement: 'iOS 17 and later',
      allIosJoinAction: 'Join beta',
      allAndroidRequirement: 'Universal APK',
      allGithubMirror: 'GitHub',
      allFooterNote: 'Served via region-aware CDN; every file can also be downloaded directly from GitHub.',
      allHistoryLink: 'All releases',
      downloadAction: 'Download',
      mobileTitle: 'Mobile',
      mobileSubtitle: 'Steer runs, dictate voice prompts, and approve actions from anywhere.',
      mobileAppsTitle: 'iOS & Android Apps',
      mobileIosName: 'iPhone (TestFlight)',
      mobileAndroidName: 'Android APK',
      mobilePairDesc: 'After installing, scan the pairing QR in desktop Settings → Remote access to connect over LAN, Tailscale, or encrypted Relay. You can also open your Host URL in any mobile browser.',
      mobileQrCaption: 'Scan to install',
      mobileQrDescBefore: 'Scan with your phone or open ',
      mobileQrDescAfter: ' — routes straight to iOS TestFlight or the latest Android APK.',
      mobileQrAriaLabel: 'Scan QR code to open chost.dev/m and install CodexHost mobile app',
      cliTitle: 'Command Line',
      cliSubtitle: 'Install or upgrade straight from your terminal.',
      cliMacosLabel: 'macOS one-line install',
      cliNpmLabel: 'Install CLI via npm',
      cliWingetLabel: 'Install on Windows via winget',
    },
  },
} as const;
