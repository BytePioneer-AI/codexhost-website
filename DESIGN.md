# CodexHost Website Design Guide

CodexHost 官网（`chost.dev`）的设计系统、视觉世界观、插画生产管线、前端光学工艺与验收标准。任何面向官网的视觉迭代、新增页面或重绘插画，均应先遵循本指南，保持品牌一致性与工程质感。

---

## 1. 第一性原则与红线

### 核心原则：学底层工艺，绝不借竞品皮囊

- **产品真实界面与活交互舞台永远是主角**：高密度深色开发者工作台的真实截图与实时动画（三端同步、多 Agent 委派流、多机互联）决定可信度；插画承担情绪叙事、节奏切换与留白呼吸感，绝不喧宾夺主。
- **从产品本体生长出双轨品牌体系（工业工具标 × 温暖吉祥物，各打最高分）**：
  - **产品图标轨（Dock / 菜单栏 / 官网顶栏 / Favicon / PWA）**：采用 **莫比乌斯折带 `C`**，默认主标锁定 **`#1 Obsidian Classic（暗夜石墨 · 纯黑白）`**（哑光深石墨阳极氧化超椭圆底 + 纯白瓷扭转折带，零多余色温干扰，大尺寸极简高级、小尺寸黑白反差最锐利）；桌面端另备 6 套 1:1 同源皮肤（`#1 暗夜石墨` / `#2 暗夜青光` / `#3 海港青` / `#4 极简白瓷` / `#5 液态钛金` / `#6 灯塔暖金`）供用户自选，macOS 顶部菜单栏使用方案 A1 无底框单色层级透光模板标（`icon_as_template(true)`）。全站浏览器标签页直接使用真实生成的 `favicon-32.png` / `favicon.ico`（禁用手写扁平 SVG 覆盖）。
  - **品牌吉祥物轨（官网五幕插画 / 开源社区 / 发版与空状态视觉）**：完整保留「海港 / 发光折纸船 / 自然暖棕系吉卜力 2D 水彩水獭 + 海港青围巾与伙伴动物」世界观。官网底部水獭插画区上方不放悬空大图标，仅在左上角导航栏、页脚与三端同步卡片保留小标，严禁把水獭强行塞回 16px 图标或硬嫁接到字母 `C` 末端。
  - **借鉴工艺不借皮囊**：吸收优秀独立软件官网的底层工程纪律（`0.5px` Retina 光学发丝线、96px 柔和渐变区块、狠减法文案、克制留白），但绝不套用外部产品的色温（如北欧极夜普鲁士蓝、极光或毛绒绘本结构）。
- **文案做狠减法**：直给产品事实，不写防御性括号免责说明（如 `自带独立客户端 (无需 Codex)`），不写和上方按钮重复的元信息，不写凑字数通用特性条（如“浅色深色跟着系统”）。

### 明确拉黑的反面清单（严禁回退）

| 雷区 | 原因 | 正确做法 |
| --- | --- | --- |
| 普鲁士蓝 / 偏靛蓝暗色底布 | 会让炭黑真实软件截图发脏、色温打架 | 使用中性深石墨黑（`#11141B` 起步） |
| 死黑底布（`#0B0D11`）+ 低对比次级字 | 暗色下流程线、待回流状态文字与暗夜水彩插画发沉看不清 | 守住下方第 2 节暗色明度与对比度下限 |
| 把动物涂成蓝绿品牌色 / 3D 陶瓷手办 / Low-Poly 三角切面 / 幼态 Q 版 | 丧失活物温度与成人审美高级感 | 自然暖棕/奶油毛色 + 吉卜力 2D 手绘水彩厚涂，仅用**海港青小围巾**做品牌色锚点 |
| 全站反复画同一座海边灯塔 | 视觉单调疲劳 | **一幕一世界不重样**（海港 → 露台工坊 → 溪谷林间 → 木码头 → 水面仰漂） |
| 用假数据模拟小组件替换已有高质量产品实拍 | 真实截图最有说服力，假 UI 会拉低可信度 | 保留真实双语深浅截图（无损 WebP + 点击放大灯箱） |
| 卡片套卡片 / 圆角大黑框包裹交互舞台或透明圆角截图 | 像 PPT 拼接、出现双层套壳边界 | 去盒子化，让交互舞台与透明圆角产品截图直接长在干净画布与发丝线上 |

---

## 2. 色盘与暗色可读性规范

所有语义色均同时提供 **RGB 通道变量（`--*-rgb`）** 与完整色值（位于 `src/index.css`），保证 Tailwind `rgb(var(--*-rgb) / <alpha-value>)` 透明度修饰符全站可用。

### Light Mode（海雾白 · Glacial Harbor Mist）

| Token | Hex / Value | 用途 |
| --- | --- | --- |
| `--canvas` | `#F7F9FB` | 主画布底色 |
| `--canvas-subtle` | `#EFF3F7` | 柔和过渡区块底色 |
| `--surface-card` | `#FFFFFF` | 纯净浮层与卡片面 |
| `--surface-muted` | `#E8EEF4` | 次级胶囊与底槽 |
| `--hairline` / `--hairline-strong` | `rgba(11, 22, 35, 0.08)` / `0.14` | 结构发丝线与悬停描边 |
| `--ink` | `#0B1623` | 主标题与正文 |
| `--ink-secondary` | `#47586B` | 说明文案 |
| `--ink-muted` | `#6B7D90` | 辅助元信息 |
| `--brand-teal` | `#1A8F7D` | **全站唯一主信号色（海港青）** |
| `--brand-amber` | `#C88A4B` | 极克制暖光点缀（仅呼应纸船暖光） |

### Dark Mode（中性提亮深石墨 · Luminous Charcoal Slate）

暗色模式严禁回退至接近纯黑或偏蓝底色，必须维持以下明度与对比度下限：

| Token | Hex / Value | 用途与底线说明 |
| --- | --- | --- |
| `--canvas` | `#11141B` | 主画布（中性深石墨，不偏靛蓝） |
| `--canvas-subtle` | `#161A24` | 柔和区块底色 |
| `--surface-card` | `#1B202C` | 浮层与节点面 |
| `--surface-muted` | `#222836` | 次级底槽 |
| `--hairline` / `--hairline-strong` | `rgba(240, 246, 252, 0.12)` / `0.21` | 暗色结构线（不可低于 `0.12`） |
| `--ink` | `#F5F7FA` | 主标题与高亮文本 |
| `--ink-secondary` | `#BAC4D4` | 说明文案（保持高对比通透） |
| `--ink-muted` | `#8E9BB0` | 次级标签与脚注（不可压回 `#6C7788` 以下） |
| `--brand-teal` | `#36D3BC` | 暗色唯一主信号色（统一三端/委派/多机动画） |
| `--brand-amber` | `#E0AE78` | 极克制暖光点缀 |

### 暗色可读性附加守则

- **流程线与待激活状态**：SVG 轨道线暗色透明度保持在 `0.19` 左右；`DelegationFlowStage` 待回流/执行中条目文字透明度不低于 `0.72 / 0.88`，避免文字沉入黑底。
- **暗夜水彩插画通透提亮**：暗色下对全出血水彩图统一施加轻微提亮与反差校准：
  ```css
  .dark .hero-art-mask img,
  .dark .chapter-band-4edge img,
  .dark .closing-art-mask img {
    filter: brightness(1.12) contrast(1.03);
  }
  ```

---

## 3. 专属美术圣经与 1:1 昼夜出图管线

### 五幕不重样视觉叙事

| 位置 | 资源名（`public/art/`） | 画面叙事 | 构图安全留白区 |
| --- | --- | --- | --- |
| 第 1 幕 · 首屏 Hero | `hero-horizon-{light,dark}.webp` | 宁静港湾远景灯塔 + 发光白折纸船启航 | 顶部 52–55% 纯净天空，中间 60% 开阔海面不挡产品窗 |
| 第 2 幕 · 多 Agent 协作 | `chapter-collab-{light,dark}.webp` | 四萌宠围露台马灯与蓝图共商协作（水獭/松鼠/猫头鹰/三花猫） | 2.4:1 超宽矮横幅（`1344×556`），主体压左下、右侧 50% 留空托标题 |
| 第 3 幕 · 多机互联 | `chapter-mesh-{light,dark}.webp` | 林间溪谷放飞发光纸船连向远方木屋群 + 飞翔雪鸮 | 2.58:1 超宽矮横幅（`1344×520`），主体压左下、右侧 50% 留空托标题 |
| 第 4 幕 · 开源社区 | `community-harbor-{light,dark}.webp` | 双水獭并肩坐木码头共守发光纸船灯 | 四边羽化全景画卷，紧贴下方开源宣言与贡献者网格 |
| 第 5 幕 · 底部收尾 CTA | `closing-harbor-{light,dark}.webp` | 水獭仰漂水面眯眼微笑捧暖光球 | 顶部 52–55% 纯净星夜/晨雾天空，稳托收尾标题与下载按钮 |

> `/download` 下载页顶部轻量化复用 `hero-horizon-{light,dark}.webp`，不额外堆砌复杂角色插画。

### 可直接复用的 Prompt 关键词配方

- **画风锚点**：
  `Studio Ghibli hand-painted watercolor-gouache illustration, delicate brushwork, muted atmospheric grain, refined adult editorial polish`
- **主角与群像锚点**：
  - 主角：`warm milk-tea brown and fluffy cream-white river otter wearing a small soft harbor-teal knit scarf (#2EC4AE)`
  - 多 Agent / 跨机伙伴：`chestnut squirrel`, `round barn owl / flying snowy owl`, `calico kitten`, `fluffy fox cub`
  - 贯穿意象：`crisp white origami paper boat glowing softly from inside like a frosted paper lantern (NO open candle flame)`
- **底色与氛围安全区锚点**：
  - 暗夜：`deep obsidian-graphite night sky (#0B0D11 to #141B23)`
  - 白昼：`airy luminous pale sea-mist morning sky (#F7F9FB fading to #E5EEF4)` + `translucent pale sea-glass blue-teal water`
- **硬性负面排除词**：
  `zero 3D plastic or vinyl toy look, zero low-poly sharp triangles, zero aurora, zero neon, zero teal/blue-dyed animal fur, zero chibi exaggeration, zero text, zero watermark`

### 四步 1:1 昼夜对齐出图 SOP

1. **盲选定妆 → 暗夜母版**：先用多方案对比板敲定主角颜值，再以定妆基准图作 `STYLE & CHARACTER REFERENCE` 生成暗夜母版，并在 Prompt 中硬性声明留白安全区（首屏/底部 `TOP 52–55%` 空天；中段 `RIGHT 50%` 空天、主角压左下）。
2. **图生图锁定 1:1 白昼版**：以暗夜母版作为直接输入，开头写死：
   `Exact 1:1 composition-locked daytime transformation... DO NOT move, resize, or redraw any animal or element`
   确保 `View Transitions` 昼夜叠化时所有动物、灯塔、船只 **0 像素位移**。
3. **中段超宽预裁切**：中段开章图裁去顶部冗余空天至 **`2.4:1–2.6:1`**（如 `1344×556` / `1344×520`），避免在矮容器中被 `object-cover` 削掉动物耳朵或翅膀。
4. **肉眼验图入库**：上线前逐张核对无截头裁脸、无多余明火/水印、昼夜双版严丝合缝。

### 图片与资源编码铁律

| 资源类型 | 编码参数 | 强制原因 |
| --- | --- | --- |
| 品牌产品图标（`public/app-icon.webp`、`favicon-32.png`、`favicon.ico`、`apple-touch-icon.png`、`icons/codexhost-*.png`） | 全部基于 `#1 暗夜石墨（纯黑白）` 满幅超椭圆原图导出：`app-icon.webp` 用 `cwebp -lossless -z 6`（`256×256`）；`apple-touch-icon.png` 补齐深石墨实体底边防 iOS 切白边；禁用手写扁平 `favicon*.svg` | 全端 1:1 对齐 `#1 暗夜石墨` 桌面默认主标，确保浏览器标签页、顶栏与 Dock 像素级一致 |
| 吉卜力水彩插画（`public/art/`） | `cwebp -q 96 -sharp_yuv -m 6` | 保持画笔肌理与色彩锐度（PSNR ≥ 49 dB），杜绝 20–30 KB 过度压缩发糊 |
| 带中英文细字的 UI 产品截图（`public/shots/`） | **`cwebp -lossless -z 6`** | 严禁有损 4:2:0 色度下采样（会立刻糊掉 11–13px 细字与 1px 边框）；无损 WebP 像素级锐利且比 PNG 省约 50% 体积 |
| 高频小图（`public/avatars/*.webp`） | `cwebp -q 90 -resize 96 96` | 本地静态化替代外链直连，消除国内弱网滚到底部的空白圆圈 |

---

## 4. 版式节奏、光学微工艺与交互手感铁律

### 版式与一屏同显原则

- **中段开章矮横带**：`#collab` 与 `#multi-host` 的插画横带桌面端控制在 **`260px–320px`** 紧凑高度，配合四边羽化（`.chapter-band-4edge`）与右侧文字底晕（`.art-text-halo`），确保在 `1440×900` 桌面视口内**「插画氛围 + 标题 + 核心交互舞台」一屏完整同显**。
- **移动端绝不压脸**：`< md` 窄屏下，所有带叠字的章节横带必须强制切回**「上图（保持 `aspect-[1344/556]` 等真实纵横比露出全部动物）+ 下文（标题自然排在插画下方）」**的堆叠布局。
- **去硬分割与呼吸带**：
  - 区块底色切换采用 **96px 柔和渐变带（`.section-band`）**，减少生硬横线；
  - 首屏产品展示区宽度收束在 **`max-w-[880px]`**，为左右两侧港湾灯塔与折纸船留出充足呼吸空间；
  - 顶栏与浮层卡片采用 **`0.5px` Retina 镜面发丝阴影** 替代粗重的 `1px` 实线边框；
  - 中文主标题通过 `html:lang(zh) h1, h2 { letter-spacing: -0.02em; }` 做光学字距校准。

### 产品截图与零抖动交互底线

- **透明圆角截图去外框**：`public/shots/` 截图自带透明圆角与原生窗口阴影，容器保持 `bg-transparent` 无外框悬浮，避免双层套壳。
- **首屏 0px 跳动切 Tab**：场景切换条轻量化置于主图**上方**（底部海港青滑块指示，无重黑实心胶囊）；主图舞台锁定固定 `aspect-[16/10]` 并将 6 个场景图层保持挂载做 `opacity` 叠化，彻底消灭卸载重载造成的下方内容闪屏塌陷。
- **全屏无损点击放大 Lightbox**：所有核心实拍展示位（`HeroShowcase`、`MultiHostStage`、`EcosystemShowcase`）统一接入 `ShotLightbox`，支持点击放大查看无损原图、键盘 `←`/`→` 切换与 `Esc` 关闭。

### 电影级丝滑过渡与健壮性

- **昼夜 & 中英切换**：优先走浏览器原生 **`document.startViewTransition()`**（`420ms cubic-bezier(0.22, 1, 0.36, 1)`，尊重 `prefers-reduced-motion`），切换前先对目标主题首屏大图做 `img.decode()` 预解码（上限 `160ms` 超时兜底），低版本浏览器自动回退 `.theme-switching` CSS 过渡。
- **StrictMode 防主题重置**：初始挂载必须等 `themeReady` 读取完 `localStorage` / `prefers-color-scheme` 后再同步 `documentElement.classList`，防止开发环境或首帧把用户暗色偏好冲回浅色。
- **SVG 动效空路径保护**：所有 `getPointAtLength()` 动画循环必须先校验 `!len || len <= 0 || !el.getAttribute('d')`，防止窄屏隐藏 SVG 或首帧尚未测长时抛出 `InvalidStateError`。

---

## 5. 双 Agent 分工与独立 QA 闭环

大型官网改版与多轮迭代采用 **「主刀实现 + 独立美术/验收」** 双角闭环，避免“自己改完自己看不出盲区”：

1. **主刀实现方（前端设计师）**：把控色盘 Token、光学微工艺、响应式排版、动效过渡、代码清理与生产构建，改动后先自拍关键屏确认再交棒。
2. **独立美术与 QA 审查方**：负责按第 3 节 SOP 产出 1:1 昼夜插画，并在**完全独立的 Playwright 真机视角**执行全端验收，不达标直接打回返修。

### 独立 Playwright QA 验收硬门禁

每次重大改动上线前，必须全部通过以下检查项：

- **必测视口矩阵**：`1440×900 @2x`（Dark + Light）+ `390×844 @2x`（Mobile Dark/Light）+ `/en` 英文路由 + `/download` 下载页 + `ShotLightbox` 点击放大交互。
- **零容忍工程指标**：
  - `npm run build`（`tsc -b` + 客户端打包 + SSR 打包 + 4 路预渲染）与 `node --test tests/release-pipeline.test.mjs` 全绿；
  - 浏览器 `Console Error === 0`、`Page Error === 0`；
  - 全站可见 `<img>` 均满足 `complete && naturalWidth > 0`（零裂图）；
  - 连续点击首屏全部 6 个 Tab，下方板块纵向位移 **`0px`**；
  - `390px` 移动端水平溢出 **`0px`**（`document.documentElement.scrollWidth <= window.innerWidth`）。
- **人工肉眼复核 4 项**：
  1. 中段「插画横带 + 标题 + 交互舞台」桌面端一屏同显；
  2. 暗色下所有次级文案、流程线、暗夜动物细节清晰通透不发闷；
  3. 移动端 `< md` 零标题压脸、按钮与卡片间距呼吸自然；
  4. 昼夜切换丝滑无闪屏、插画元素零跳动。

---

## 6. 下一轮设计的演进空间

当前版本已稳固视觉骨架与工程底线，后续几轮迭代可按优先级向以下 4 个方向继续拔高：

1. **4K 超清插画资产**：当前原生出图分辨率为 `1344×756`，后续可接入原生 4K 生图或高质量无损超分管线，进一步提升 27" 5K / 4K 巨屏下的水彩纸纹锐度。
2. **自托管高辨识度字体栈 + Token Lint 护栏**：引入自托管 `@fontsource-variable` 字体组合（如 `Manrope` 标题 + `Inter` 正文 + `JetBrains Mono` 代码），并用轻量脚本/Lint 禁止散落裸色值，防止多轮改版后色温与对比度漂移。
3. **克制的生命力微动效**：在严格遵守 60fps 与 `prefers-reduced-motion` 的前提下，为灯塔微光、漂浮折纸船或溪谷萤火补上极克制的呼吸感微动效。
4. **跨端品牌宇宙一体化**：将这套「海港青围巾水獭 + 发光折纸船 + 伙伴动物」视觉体系延伸至桌面客户端开屏、空状态插画、版本发布海报与 GitHub README，形成完整的 CodexHost 品牌识别资产。
