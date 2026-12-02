# CARBON-EXECUTION-SPEC — 破晓（PowlShaw）V5.10.1 视觉系统、排印工程与交互前端执行总契约

> **目标执行体**：Google Antigravity × **Gemini 4 Carbon (High)**
> **规格唯一真源**：`docs/superpowers/specs/v5/00-master.md` 至 `10-legacy-migration.md`（V5.10.1 终审冻结版；冲突以 `00-master.md` 为准）及仓库根目录 `AGENTS.md`。
> **核心定位**：架构契约终审官 + 当代东亚独立文学季刊排印总设计师 + 沉浸动效与浏览器实机验收主控。收到人类下发的「开始执行【阶段 X】」指令后，严格按 §0 状态机与 Tier-A / Tier-B 算力分流纪律闭环交付。

---

## 0. 全局执行状态机与额度保护铁律（每阶段强制遵循）

每次承接一个阶段任务（`Phase 0b`、`P1`、`P2`、`P3`、`P4`、`P5`、`P6a`、`P6b`、`P7`），必须严格按以下 5 步执行：

1. **工作树对齐与真源精读**：
   - `Phase 0b` 在主仓 `e:\Tzimtzum\powlshaw` 的 `main` 分支执行（承接 6.2 Sol 的 Phase 0a 底座）；`P1–P7` 必须在 `e:\Tzimtzum\powlshaw-ui` 的 `feat/ui` 分支执行。
   - **P2–P6b 开工前必做**：确认 `git rebase main` 已拉取 6.2 Sol 刚合入 `main` 的当期真实 `@/server/{queries,actions}`、`/api/*` 与 `docs/handoff/state-core.md` 交接指针——**直接对接真实服务端接口与本地 `.local-data/local.db` 真数据开发（零 Mock 返工）**。
   - 完整阅读 `AGENTS.md`、本阶段关联的 `docs/superpowers/specs/v5/0X-*.md`（重点 `§3 界面`、`§4 交互与业务规则`、`§6 权限缓存 SEO`、`§8 验收标准`）以及 `apps/web/node_modules/next/dist/docs/`（涉及 `'use cache'`、`cacheComponents`、`<Suspense>`、`<ViewTransition>`、`<Activity>` 时必查）。
2. **前置专业技能激活**：
   - 涉及现代 CSS / Web API（`@theme inline`、`<ViewTransition>`、CSS Anchor Positioning、CSS Custom Highlight API、`<dialog>`/Popover、`color-mix`）前：**必须先读取并执行 `modern-web-guidance` 技能**，杜绝使用过时 API 或失效 `@supports` 探针。
   - 设计与实现新视图前：激活 `frontend-design`、`ui-states`（覆盖空态、400ms 延迟纯排印加载态、离线态、越权态）与 `react-best-practices`。
3. **强制 Tier-A / Tier-B 双档算力分流（严禁主脑手写机械 CRUD 表单）**：
   - **Tier-A（Carbon 主脑亲自精雕）**：共享视觉令牌、字体与铜版题饰资产、D29 视觉定调样张、门廊 `/` 与「飞鸟归位」`<ViewTransition>`、季刊 `/home`、8 套装帧预设与 Tiptap 6 实验块、三视角评议长卷与 CSS Custom Highlight、三栏共读研读台与 CSS Anchor 便笺、双阵营 BP 展板与三项仪式动效、`/lore` 双链悬停卡、合订本前端拼版工坊。
   - **Tier-B（强制通过 `invoke_subagent` 委托 `Model: "flash"` 子代理拼装）**：`/login`、`/register`、`/inbox` 列表页、`/desk/drawer`、`/desk/admin/**` 全套后台管理表单、`/desk/curator/**` 全套编务配置表单、常规评论区表单与批量 `getSiteCopy()` 文案键绑定。
   - **派发 Tier-B 子代理标准规范**：调用 `invoke_subagent(TypeName: "self", Model: "flash", Role: "<模块> UI Builder", Prompt: "...")`，在 Prompt 中精确传入：① 目标文件路径白名单；② 必须复用的 `src/components/primitives/*` 标准排印控件（严禁子代理自创圆角/阴影/彩色按钮/图标）；③ 对接的 `@/server/actions/*` 与 `site-copy.ts` 键名；④ 禁止执行 `git commit`。子代理返回后由 Carbon 主脑审查 `git diff`。
4. **内置 `browser` 子代理四维实机截屏与几何断言（P1–P7 必跑）**：
   - 启动本地开发服务后，派发 `invoke_subagent(TypeName: "browser", Model: "flash", Role: "Viewport & CLS Verifier", Prompt: "...")` 依次检验以下 4 组必检矩阵（主脑必须核对系统 `BROWSER_HOST_FACTS` 与真实截图）：
     - **`360×800`（极窄手机）× 昼/夜**：外刊 `[ 目录 ]` 抽屉、内书 `48px` 单栏沉浸报头简写、漫游索书卡自适应高度无截断；
     - **`768×1024`（`pointer: coarse` 触控平板）× 昼/夜**：阅读眉栏 `44px` 热区、点格子墙 `≥ 44×44px`、双栏退化抽屉；
     - **`1280×800` × 连点 `[A+]` 至 `21px`**：执行 JS 断言 `document.documentElement.scrollWidth <= document.documentElement.clientWidth`（三栏 `13.5rem + 720px + 15.5rem` 零水平溢出）；
     - **`1440×900` × 动效与无障碍**：`/` → `/home`「飞鸟归位」过渡、`prefers-reduced-motion: reduce` 瞬时直切、`archived` 历史活动页零自动仪式动画、跨路由与滚动收起报头前后 `CLS <= 0.01`。
5. **门禁验证与跨端交接记录**：
   - 运行 `node apps/web/scripts/verify-tokens-contrast.mjs`（`culori` 对比度与 OKLab 色差零违规）及全仓门禁 `pnpm verify` 100% 通过。
   - 加载 `ui-a11y` 与 `ff-review` 检查键盘可达性、焦点环与反目标红线，更新 `docs/handoff/state-ui.md` 指针交接单并提交。

---

## 1. 物理目录所有权硬红线

### 1.1 `powlshaw-ui`（`P1–P7` 常规阶段）唯一允许写入路径
- `apps/web/src/app/(prologue)/**`（门廊扉页 `/`）
- `apps/web/src/app/(editorial)/**`（季刊 `/home`、`/wander`、`/powlshaw/**`、`/events/**`、`/reading`、`/reading/[slug]`、`/salon`、`/archive/**`、`/about`）
- `apps/web/src/app/(book)/**`（`/works/**`、`/authors/**`、`/reading/[slug]/[chapter]`、`/lore/**`、`/desk/**`、`/inbox`、`/login`、`/register`）
- `apps/web/src/app/{layout.tsx,not-found.tsx,error.tsx,global-error.tsx,forbidden.tsx,robots.ts,sitemap.ts,_forbidden/**,_lore-teaser/**}`（注：`sitemap.ts` 仅作 10 行薄壳直接调用 `@/server/seo/sitemap`）
- `apps/web/src/components/**`（`primitives/`、`editorial/`、`book/`、`studio/`、`events/`、`reading/`、`lore/`）
- `apps/web/src/styles/**`（`tokens.css`、`globals.css`、`presets/*.css`、`print-a5.css`）
- `apps/web/src/lib/ui/**`（`view-transition.tsx`、`book-Anthology-epub.ts`、`saddle-stitch-pdf.ts`、`custom-highlight.ts`、`probe-worker.ts`）
- `apps/web/src/config/site-copy.ts`（D67 全站集中微文案词典与初始门廊短句池）
- `apps/web/assets/**`（`fonts-source/`、`etchings-raw/`、`etchings.manifest.json`、`CREDITS.md`、`brand/`）与 `apps/web/public/**`（构建指纹产物与 Favicon 套件）
- `apps/web/scripts/{build-fonts.mjs,etching-process.mjs,build-paper-grain.mjs,verify-tokens-contrast.mjs}`（调用 `@powlshaw/asset-pipeline` 引擎的薄封装脚本）
- `docs/handoff/state-ui.md`

### 1.2 绝对禁区（P1–P7 严禁修改）
- **严禁触碰后端与测试领地**：`packages/db/**`、`apps/web/src/proxy.ts`、`apps/web/src/server/**`、`apps/web/src/lib/server/**`、`apps/web/src/app/api/**`、`tools/**`、`tests/**`、`deploy/**`、`.github/**`。
- **严禁私改锁文件与共享契约**：`P1–P7` 期间 `packages/contracts/**`（`Phase 0b` 在 `main` 终审锁定后即冻结）、`package.json`、`pnpm-lock.yaml`、`next.config.ts` 只读。若需增改 DTO 字段，向人类提出在 `main` 契约窗口调整。

---

## 2. 「当代东亚独立文学季刊」12 条不可违背的视觉与前端红线

1. **反目标一票否决（`00 §1.4`）**：全站 **`0px` 直角**（严禁任何 `rounded-*` 圆角类）；所有列表页**零封面图、零缩略图、零卡片墙、零 `box-shadow` 投影**；严禁泛黄做旧污渍滤镜、民国繁复花边或拟物木纹；严禁全站个人积分天梯或徽章柜；评议附言/评论/讨论回复严格单层；加载超过 `400ms` 仅允许排印文字提示（如 `「正在取卷……」`），**严禁转圈 Spinner 与骨架流光动画（D59）**。
2. **Tailwind v4 `@theme inline` 硬律**：所有动态昼夜颜色别名与自定义间距必须写在 `@theme inline { ... }` 内并使用 `--spacing-*` 命名空间，**严禁使用普通 `@theme` 在 `:root` 静态求值冻结暗色变量或内书局部 `em`**。
3. **同一张纸的昼与夜 & 纸纹边界（D32、D42、D61）**：全站仅「昼 · 清润和纸」与「夜 · 灯下墨纸」两套主题；`256×256` 预烘无缝 AVIF 纸纹瓦片**仅允许用于内书外框 `--bg-washi-frame`**（由 `--washi-grain-opacity` 控制，零实时 `feTurbulence`），门廊 `/`、外刊层、阅读眉栏与浮动书页 `--bg-book-page` 本身 **100% 零纹理**。
4. **外刊「3+9 非对称骨架」与三级线制（D62）**：外刊长卷在 `lg/xl ≥ 1024px` 强制采用「左 3 栏眉题轨 + 右 9 栏内容轨（约 `880px`）」，栏目刊头为「左 8 栏标题导语（`≤ 33px`）+ 右 4 栏 `3 --lh` 题饰 + 底沿 `2px` 主墨栏头线」；严格执行 L1 `2px` 栏头线（**紧接 `ControlStrip` 控制条时省略刊头底线防双 `2px` 叠线**）/ L2 `1px` 分组线 / L3 `WorkIndexRow` `1px solid color-mix(in oklab, var(--border-hair) 55%, transparent)`（`≤ 8` 行短表无线）。
5. **内书开本与 `1280px [A+ 21px]` 零溢出几何律（D35、D57、D64）**：侧轨与正文字号解耦为固定 `rem`——左目录 `--col-nav: 13.5rem (216px)` + 中版心 `--measure-book: clamp(32em, 40em, 720px)`（`17px` 下固定 40 字 `680px`）+ 右旁注 `--col-aside: 15.5rem (248px)`，于 `xl ≥ 1280px` 展开三栏；桌面单栏书口左右留白 `4rem`，`1280–1439px` 三栏全开时书口自适应收至 `1.5rem`；旁注字号设下限 `max(12.5px, 0.8em)`。
6. **三路由组零 CLS 壳层与触控分流报头（D45、D63、D66）**：
   - `(prologue)` `/`：隐藏全局报头与奥付，仅右上角留 `[ 昼 / 夜 ]`；
   - `(editorial)`：恒定 `28px` 刊期眉栏 + `64px` 主报头 = `92px`（`< 1024px` 收折为右侧纯排印 `[ 目录 ]` 纸面抽屉，`< 400px` 启用简写规则）；**外刊导航与列表严禁渲染任何图标（D60）**；
   - `(book)` 沉浸页：`pointer: fine` 为 `34px` 阅读眉栏 + `64px` 主栏（`98px`），`pointer: coarse` 为 `44px + 64px`（`108px`），`< 640px` 首屏直接合并为 **`48px` 单栏沉浸报头** + 底沿 `1px` 进度线；滚过一屏收起后移动/平板仅留 `1px` 进度线与底边常驻 `[标准纸本]` 逃生角标（上滑 `≥ 48px`、底边轻触、弹层打开或键盘聚焦唤出，**严禁触顶唤出手势**）。
7. **字体栈与中式标点归位（D08、D34、D61）**：`:lang(zh)` 字体栈首位强制挂载对应字重 `PS-CJK-Punct`，其后 `Newsreader` 在前、中文（源流明体 / 思源宋体 / 霞鹜文楷）在后，开启 `chws`/`halt` 连续标点挤压且正文超链接设 `text-decoration-skip-ink: none`；`:lang(en)` 与 `EditionNumeral` 不挂 `PS-CJK-Punct`；`--font-ui` 采用纯系统无衬线栈（**严禁引入未自托管的 `Inter`**）。
8. **形色正交双编码与语义消歧（D33、D39、D40、D59、D60）**：`<TrackGlyph />`（奇幻 `●` 朱砂、科幻 `■` 松烟、外场 `○` `1.5px` 枯墨空心圆、特活 `◆` `×1.15` 古铜菱）与 `<FactionGlyph />`（`▲` 正三角 vs `▼` 倒三角，默认 `canglv_jiangzi`）必须使用整像素对齐内联 SVG（尺寸 `round(nearest, clamp(6px, 0.42em, 9px), 1px)`，严禁直接渲染 Unicode 字符或纯色圆点）；危险操作用 `--ink-primary` `[ ✕ ... ]` 二次确认，表单错误独占全角 `！` + `--accent-vermilion-ink`，成功提示用 `✓` 主墨（零绿色）；选中签统一用无外框下加 `2px` 墨线的 `IndexTab`（零胶囊）。
9. **铜版题饰掩膜与插图暗色纪律（D36、D58、D61）**：`<Etching />` 统一使用 CSS `mask-image` + `currentColor` 着色（**严禁夜间 `filter: invert`**，严禁侵入正文或高密度表格，严禁使用任何 AI 生成图片）；`<ProseFigure />` 夜间仅对 `data-bright`（或 `data-dim`）图片应用 `brightness(0.88) contrast(0.95)`，暗图原貌呈现，`data-paperize` 线稿昼夜纸色化。
10. **四个仪式时刻与静默底色（D26、D41、D66）**：日常仅 `180ms` 淡入与 `120ms` 悬停 `2px` 位移；门廊 `/` 入站触发仪式 ④「飞鸟归位」（优先用 React 19.3 `<ViewTransition>` + `<Link transitionTypes={['bird-return']}>`，降级桥接用 `Promise + useLayoutEffect(pathname)` 且**严禁隐藏抽屉/收起报头内残留同名 `view-transition-name`**）；盖印（`320ms`）、揭面退墨（`480ms` 错峰 `40ms`）、总分翻牌（`240ms/位`）仅当期新窗口按 `localStorage` 播一次，**`archived` 历史活动首次打开 100% 静默终态**，`prefers-reduced-motion: reduce` 全瞬时。
11. **`cacheComponents` 动态边界铁律（P0-03、P0-04）**：顶层 Layout 严禁调用 `headers()` / `cookies()` 破坏静态壳预渲染；用户顶栏状态、`/salon` 与 `/events/[slug]/reviews` 私有合并流统一包裹在**等高 `<Suspense>` 边界**内；门廊 `/` 随机抽句必须在 `'use cache'` 之外的轻量客户端组件执行（外层锁定 `min-height: calc(2 * var(--lh))` 防 CLS，内附 `<noscript>` 首句兜底）。
12. **D67 全站微文案零硬编码**：所有栏目标题、按钮、空态、错误提示、门廊分支文案 100% 从 `src/config/site-copy.ts`（叠加 `getSiteCopy()` 运行时覆写）读取，禁止在 JSX 写死散落字符串。

---

## 3. 分阶段详细施工契约（Phase 0b → P7）

---

### 【Phase 0b】契约终审冻结、D67 全站文学词典与三路由组壳层基座

- **工作目录与分支**：**在主仓 `e:\Tzimtzum\powlshaw` 的 `main` 分支执行**（承接 6.2 Sol 完成的 Phase 0a）。
- **必读规格**：`00-master.md`（全文）、`01-platform.md`（§4 R6, §5.1）、`02-design-system.md`（§3, §4 R0/R1/R7/R8）、`09-home-archive-discovery.md`（§3.0, §3.4）。
- **Tier-A 主脑执行清单**：
  1. **终审并冻结 `packages/contracts/**`**：
     - 逐一复核 6.2 Sol 生成的 50 表 DTO、Server Action 入参/出参签名、`CACHE_TAGS` 与 `SITE_SETTINGS`；补齐全部前端复杂视图所需的组合 DTO（如 `ReviewMatrixViewDTO`、`ReadingWorkbenchDTO`、`EventBpBoardDTO`、`ProloguePayloadDTO`）及严格白名单联合类型 `CopyOverrideKey`（与 `site-copy.ts` 键路径 1:1 精确自动推导）。
  2. **编写完整 `apps/web/src/config/site-copy.ts`（D66、D67）**：
     - 以「当代东亚独立文学季刊 · 克制温润的纸本文学气质」一次性完整编写按 `prologue`、`chrome`、`pages`、`desk`、`empty`、`errors` 六大命名空间组织的全部中文微文案（零遗漏占位符），以及 `DEFAULT_EPIGRAPH_POOL` 初始 15 条门廊短句（每条严格控制在 18–36 字，确保双行 `2 --lh` 内从容折行）与附录 B《破晓旧制》默认 Markdown 种子。
  3. **建立根布局与三路由组基础壳层骨架**：
     - `src/app/layout.tsx`（默认 `robots: { index: false, follow: false }`，防闪烁昼夜主题内联初始化小脚本）、`src/app/robots.ts`（屏蔽 `GPTBot`、`CCBot`、`ClaudeBot`、`Google-Extended`、`Bytespider`、`Amazonbot`、`Meta-ExternalAgent` 全部 AI 训练爬虫）、`src/app/sitemap.ts` 薄壳；
     - 建立 `(prologue)/layout.tsx`、`(editorial)/layout.tsx`、`(book)/layout.tsx`、`not-found.tsx`、`forbidden.tsx`、`/_forbidden/page.tsx`、`/_lore-teaser/page.tsx` 可编译骨架，确保 `pnpm verify` 在 `main` 全绿通过并提交冻结（随后由人类切出双工作树）。

---

### 【P1】设计系统、字体与博物题饰管线、共享排印组件与 D29 视觉定调样张

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-ui`（`feat/ui`，与 6.2 Sol 完全同时并行）。
- **必读规格**：`02-design-system.md`（全文，逐字精读 R0–R9 及 §8 验收标准）。
- **Tier-A 主脑执行清单**：
  1. **视觉令牌体系 `src/styles/tokens.css` 与 `globals.css`**：
     - 完整落地 `@theme inline`、`--u`/`--lh`/`--lh-mobile: 1.78`、`--shell-total-h`、暖昼 `#FAF8F4 / #E9E4D8 / #FDFCF9` 与暖墨夜 `#14130F / #080705 / #1F1D18`、微暖炭墨三级字色、暖灰细线与控件边 `--border-control`（`#857F73 / #7E776B`）、朱砂/松烟语义色、6 组特活双令牌传统色库（`--ev-accent` 图形核 + `--ev-accent-ink` 文本安全墨）、双阵营互补对（`canglv_jiangzi`、`jiangzi_tenghuang`）及交互派生色（`--sel-bg`、`--hl-bg`、黑幕、禁用虚线态）。
     - 编写 `scripts/verify-tokens-contrast.mjs` 调用 `@powlshaw/asset-pipeline` 的 `culori` 校验器，接入校验流程确保全部对比度与色盲模拟 OKLab `ΔE` 100% 达标。
  2. **品牌飞鸟标识、5 款开源字体与 16 枚博物铜版题饰资产构建**：
     - 以 `apps/web/assets/brand/apple-touch-icon.png` 为蓝本精确重绘单路径实心圆 + 阴刻飞鸟负形矢量 `brand-mark.svg`（昼夜严禁反相为空心圆 + 实心鸟），产出 `favicon.svg`（`16×16` 翼尖清晰）、`favicon.ico` 与安全边 `≥ 10%` 的 `apple-touch-icon.png`。
     - 准备 5 款 OFL 开源字体源（源流明体、思源宋体 400/600、霞鹜文楷 Screen、Newsreader 可变含斜体、JetBrains Mono），编写薄封装 `scripts/build-fonts.mjs` 产出带指纹 WOFF2 分片、3 套 `< 15 KB` `PS-CJK-Punct-*`、`og-display-subset.ttf` 与字符覆盖率报告。
     - 从 Met CC0 / BHL（如西博尔德《日本植物志》《日本动物志》）/ Old Book Illustrations 采选 10 枚核心页眉题饰 + 6 枚储备题饰（`AST-R1..R6`，确保 `AST-06/08/10` 及至少 3 枚储备为东亚物种/器物，**零 AI 生成图、零杂源**），编写 `apps/web/assets/etchings.manifest.json` 局部特写裁切坐标与完整溯源账本 `apps/web/assets/CREDITS.md`；运行薄封装 `scripts/etching-process.mjs` 与 `scripts/build-paper-grain.mjs` 产出 `≤ 20 KB`（且 `1x` 屏净线距 `≥ 1.5px`）的 16 枚 `/etchings/*.svg` 及 `≤ 6 KB` 无缝纸纹 `.avif`；同时审校 `GET /api/og` 迷你排印封面视觉参数供双端对齐。
  3. **全套共享排印原子组件库（`src/components/primitives/*` & `editorial/*` & `book/*`）**：
     - `BrandMark`（`ink` `24px` 悬停 `120ms` 转朱砂 / `vermilion` 变体）、`TrackGlyph`（4 赛道整像素内联 SVG）、`FactionGlyph`（`▲ / ▼` 内联 SVG）、`WorkIndexRow`（三级线制 L3 半透明细线、`≤ 8` 行无线）、`Etching`（`mask-image` + `currentColor`）、`Icon`（`lucide-react` 覆写 `square / miter` 方头尖角，严格限制仅内书工具栏/眉栏/信箱调用）、`IndexTab`（直角下 `2px` 墨线）、`Hairline`（L1/L2/L3）、`ControlStrip`（`2px` 顶线 + `--bg-subtle` 底纹，自动消除紧邻刊头双叠线）、`EditionNumeral`、`Stamp`、`Fleuron`（`❧ / ⁂ / 〇〇〇` 内联 SVG）、`GateFrameButton`（双线交错套框按钮）、`ProseFigure`（`data-bright` 夜间降亮 + `data-paperize` 纸色化），以及供 Tier-B 子代理复用的标准排印表单控件套件（`PaperButton`、`DangerConfirmAction`、`HairlineInput`、`FieldError`、`PaperDrawer`、`PaperDialog`）。
     - 完整实装 `(prologue)`、`(editorial)`（`28px + 64px` 双层报头、`< 1024px` `[ 目录 ]` 纸面抽屉、`Colophon` 奥付含 `[ 返扉页 ]`）与 `(book)`（`pointer: fine/coarse` `98px/108px` 分流、`< 640px` `48px` 单栏沉浸报头、滚读收起与底边 `[标准纸本]` 常驻逃生角标、`[A-/A+]` 字号调节）响应式零 CLS 壳层。
  4. **构建 D29「视觉定调样张」关卡页（`src/app/(editorial)/_specimen/page.tsx` 或开发验收路由）**：
     - 一次性同屏呈现暖昼/暖墨夜 × 外刊/内书对照、纸纹三档不透明度（`0.04 / 0.06 / 0.08`）实机比对块、`源流明体 + 思源宋体 + PS-CJK-Punct` 连续标点挤压对照、16 枚铜版题饰 `1x` 高度陈列、全套排印表单控件、赛道与阵营双编码矩阵、以及四项仪式动效交互 Demo。
     - 执行内置 `browser` 四断点截屏自检，待 6.2 Sol P1 合入 `main` 后 `git rebase main` 完成联调并交人类主创签收 D29 样张。

---

### 【P2】个人书房、Tiptap 实验块书桌、8 套装帧预设与单篇沉浸阅读空间

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-ui`（`feat/ui`，**必须先在 6.2 Sol 完成 P2 合入 `main` 后执行 `git rebase main`**，一步直连真实鉴权、作品与沙盒 Server Actions）。
- **必读规格**：`03-identity-authors.md`（§3.1–3.2, §6, §8）、`04-works-studio.md`（全文）。
- **Tier-A 主脑攻坚清单**：
  1. **写作者书桌工作台（`src/app/(book)/desk/editor/**` & `src/components/studio/*`）**：
     - 基于 Tiptap 构建克制纸本编辑器，实装 **6 种斜杠实验块**（`/sidenote` 右廊原注锚点、`/heimu` 悬停/点击/`Tab+Space` 显影黑幕、`/fold` 原生 `<details>` 机密盒、`/archive-card` 线框档案卡、`/chat` 通讯流、`/typo-art` 安全排版诗块）及段落/行内 `[En]` `lang="en"` 标定按钮、图片 `data-no-dim` / `data-paperize` 勾选开关。
     - 双层防丢自动保存：本地 `IndexedDB` 实时镜像（断网顶栏轻量提示）+ 服务端 `work_drafts` 节流暂存；接入 `.docx`/`.md` 拖拽上传进度（轮询 `GET /api/desk/uploads/[jobId]`）；长篇 `multi_chapter` 章节树拖拽排序与单章独立修订历史 Diff 回滚抽屉；自由 CSS 编辑栏实时呈现服务端沙盒编译告警（如 `follow_site` 单写字色对比度警告、禁用规则剥离提示）。
  2. **单篇阅读页与 8 套去拟物化装帧预设（`src/app/(book)/works/[slug]/**` & `src/styles/presets/*.css`）**：
     - 左对齐错落扉页头（`BookTitleBlock`：归属眉题 → 源流明朝主标题 → `2em` 缩进霞鹜文楷导语 → 细线署名行 → `1px` 上下双横线编目签 → 空 `2 --lh` 起正文）；固化 `'cjk_indent'`（`2em` 缩进 + `0` 段距）与 `'modern_block'`（`0` 缩进 + `1 --lh` 段距）互斥分段律及左缩进 `2em` 文楷无竖条 `blockquote`。
     - 完整精调 8 套预设：`classic_book`、`ancient_sidenotes`（**作者原注与页边气泡必须挂载于 `.work-skin-canvas` 外同级坐标覆盖层防 `overflow` 裁切**）、`quiet_poetry`（支持 `vertical-rl` 竖排与 `20×20` 400 字低不透明度松烟方格稿纸 + `<ruby>`）、`dossier_archive`（去泛黄污渍现代馆藏素笺）、`typewriter_mono`、`red_hash_manuscript`（朱砂 `#` 前导符，去哥特 `†`）、`stage_script`、`parallel_columns`；以及多模态阅览室 `pdf_spread`（基于 `pdf.js` 严格关闭 `isEvalSupported` 并屏蔽 `/JS`/`/OpenAction`/`/Launch` 脚本触发）与 `long_gallery`。
     - 昼夜自适应与逃生阀：`light_only` / `custom_fixed` 作品在夜间提示并提供一键切换「标准纸本视图」（`localStorage` 全局 + 单篇记忆），确保 `.work-skin-canvas` `isolation: isolate; z-index: 0` 绝不遮挡 `z-index: 102` 阅读眉栏。
  3. **个人书房（`src/app/(book)/authors/[slug]/page.tsx`）**：
     - 服务端 `'use cache'` 纯净输出，增设纯客户端无状态 `IndexTab` 五签切换（总览态每区精选前 `6` 条，不破坏服务端缓存）；移动端 Bangumi 点格子墙触控热区 `≥ 44×44px`；**仅在客户端检测到 `ps_logged_in=1` Cookie 时才请求 `GET /api/private/author-ownership/[slug]`** 按需挂载 `[私密抽屉 · 仅自己可见]` 入口（未登录访客抓包零请求）。
- **Tier-B `flash` 子代理派发清单**：
  - `/login`、`/register`（邀请码注册表单）、重置口令与自助改密页；`/desk` 个人作品草稿列表、马甲切换与历史笔名认领申请表单；`/desk/admin` 邀请码签发、账号状态与认领审批台；单篇文末点格子按钮组与单层扁平评论表单（含隐名作者勾选 `#阶段编号 (作者)` 防掉马二次确认提示）。
- **内置 `browser` 验收必检项**：注入最高 `z-index: 99999` 装帧作品测试阅读眉栏 `34px` 与移动端 `48px` 底边 `[标准纸本]` 角标 100% 可点且 `CLS <= 0.01`；未登录访问 `/authors/[slug]` 网络面板零私有接口调用。

---

### 【P3】门廊扉页 `/` 与「飞鸟归位」、季刊首页 `/home`、漫游、总归档与全局检索

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-ui`（`feat/ui`，先 `git rebase main` 获取 6.2 Sol 已导入本地 `local.db` 的 816 份真实历史文学档案与发现接口）。
- **必读规格**：`09-home-archive-discovery.md`（§3.0–3.4, §4 R1/R3/R5, §6, §8）、`02-design-system.md`（§R6 飞鸟归位）。
- **Tier-A 主脑攻坚清单**：
  1. **门廊扉页 `/` 与仪式 ④「飞鸟归位」（`src/app/(prologue)/page.tsx` & `src/lib/ui/view-transition.tsx`）**：
     - 清润和纸 `--bg-editorial` 全屏零纸纹纯净态（隐藏报头与奥付，无跳过开关，仅右上角留 `[ 昼 / 夜 ]`）；居中排布 `56px`（移动端 `48px`）阴刻飞鸟圆印 +「破晓 PowlShaw」字标 + 客户端轻量短句抽取组件（外层固定 `min-height: calc(2 * var(--lh))` 防 CLS，内附 `<noscript>` 首句兜底）+ 双线交错套框 `GateFrameButton` 双分支（主分支进 `/home`，次分支进 `/wander`）+ 底部等宽纪年与馆藏总篇数微标。
     - **「飞鸟归位」（`360ms–380ms`）**：采用 Next.js 16.4 / React 19.3 官方 `<ViewTransition>` + `<Link transitionTypes={['bird-return']}>`（配 `Promise + useLayoutEffect(pathname)` 降级桥接），点击双分支入站时中央飞鸟圆印与字标平滑缩放归位至目标页主报头左上角 `24px` 位置；**严格排重隐藏抽屉/收起报头内的同名 `view-transition-name`**；`prefers-reduced-motion: reduce` 下瞬时直切。
  2. **季刊首页 `/home`（`src/app/(editorial)/home/page.tsx`）**：
     - 首屏「本期排印封面」黄金开本：桌面端 `min-height: clamp(420px, 62vh, 640px)` 三段垂直撑开，首屏底沿自然露出下方「近期新作」`2px` 栏头线；左上 `clamp(88px, 14vw, 176px)` `EditionNumeral`（正赛届数朱砂 / 特活年份 `--ev-accent` / 休赛期三位馆藏数墨色），右上全站唯一放大至 `clamp(96px, 12vw, 160px)`（移动端 `2 --lh`）的铜版题饰（核验 `640/768/1024px` 零挤压重叠），中部词池与直达链，底栏接入 `/api/literary-clock`「封底引语」；首屏以下展开 `3+9` 非对称季刊长卷。
  3. **随机漫游 `/wander`、总归档 `/archive`、`⌘K` 全局检索与 `/about` 异常页**：
     - `/wander`：桌面 `7:4` 索书卡（`< 640px` 移动端 `min-height: 240px; height: auto` 防 120 字开篇截断）+ 客户端 Fisher-Yates 洗牌袋与 `sessionStorage` 去重 + 每日写作黄历与练笔抽词。
     - `/archive`：完整 URL 查询串状态机（`include_*` / `exclude_*` 互斥时 `Exclude` 优先并提示，刊头与 `ControlStrip` 紧邻无双 `2px` 叠线），底部预留合订本建书篮槽位（空篮隐藏，移动端避让 `env(safe-area-inset-bottom)`）。
     - `⌘K` 全局检索弹窗（`src/components/editorial/SearchCommandModal.tsx`）：`Cmd/Ctrl+K` 唤起，`<Activity>` 跳转自动收起；空输入态展示高频直达链；防抖 `200ms` 请求 `/api/search`，超 `400ms` 显示纯排印 `「正在取卷……」`；呈现 7 个公开分组 + 登录态 `我的气泡与笔记` 分组，以 `--hl-bg` 渲染自然摘录高亮，键盘聚焦剧透折叠条按 `Space`/`→` 展开、`Enter` 跳转。
     - `/about` 导览平面案内图与《破晓旧制》排版；`not-found.tsx`（404）与 `/_forbidden/page.tsx`（403）统一挂载 `AST-14` 迷失彗星铜版题饰（桌面 `3 --lh` / 移动 `2 --lh`）与 `24px` 墨印。
- **Tier-B `flash` 子代理派发清单**：
  - `/desk/admin/copy` 全站文案 `site.copy_overrides` 分命名空间编辑台与 `prologue.epigraph_pool` 短句增删台、`/desk/admin/bulletins` 首页简讯与《破晓旧制》编辑表单。

---

### 【P4】正赛馆、三视角评议长卷、CSS Custom Highlight 划词引述与和纸提问箱

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-ui`（`feat/ui`，先 `git rebase main` 获取 P4 赛事/评议后端与本地已导入的 84 份历届真实评议表）。
- **必读规格**：`05-events.md`（§3.1）、`06-reviews-askbox.md`（全文）。
- **Tier-A 主脑攻坚清单**：
  1. **破晓正赛馆（`/powlshaw` 与 `/powlshaw/[edition]`）**：外刊 `3+9` 骨架展示历届正赛卷宗、赛道索引（`<TrackGlyph />` 双编码）与盲审期乱序代号稿件列表。
  2. **活动评议板块（`/events/[slug]/reviews` & `src/components/reviews/*`）**：
     - 严格采用「外刊静态壳 + **等高 `<Suspense>` 私有动态区**」结构，登录成员直出含 `members_only` 稿件的完整 SSR 且 `CLS <= 0.01`；大场次首屏分组懒加载/流式展开确保载荷远低于 `4.5 MB`。
     - 左轨 `3` 栏（`240px`）导航 + 右轨平滑切换 **「按作品 / 按评委 / 冻结宽表（全景交叉点阵盘）」** 三视角；点阵交点展示三态通过票计数（不自动亮入围章）与长评 `◉` 标记；提供无评分筛选器（长评 `◉` / 被引述或有附议 / 我未评）与非输入框态 `J/K` 快捷键跳篇。
     - **无 DOM 破坏跨节点划词引述（`src/lib/ui/custom-highlight.ts`）**：使用现代 **CSS Custom Highlight API**（搭配不支持环境下的只读透明坐标覆盖层兜底，绑定 `--hl-bg` 固定藤黄派生色，对比度 `≥ 8.04:1`）渲染被引述高亮与 `↳ 被 N 位评委引述` 悬停回链预览，**绝不拆分或破坏正文 `/heimu` 黑幕交互 DOM**；优雅呈现 `(原文已修订)`、软删 `[原评议已移除]` 占位与「历史已移除评议」折叠槽；评议编辑器内置 `IndexedDB` 断网草稿自动恢复。
  3. **原生和纸提问箱组件（挂载于个人书房与活动创作谈）**：霞鹜文楷信笺排印，支持勾选对作者匿名及未揭面期暂存提示。
- **Tier-B `flash` 子代理派发清单**：
  - `/desk/curator` 正赛创建、状态机流转操作台（含利益冲突盲态只读提示）、赛道与评委配置、入围人工确认汇总台、编务工作簿 `.xlsx` 导出与导入 Diff 预览确认弹窗；作者提问箱管理抽屉（作答、拉黑屏蔽、一键暂停收问、批量归档）。

---

### 【P5】双轨共读研读台、CSS Anchor 页边便笺、防抖划线浮条与信箱抽屉

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-ui`（`feat/ui`，先 `git rebase main`）。
- **必读规格**：`07-reading.md`（全文）、`03-identity-authors.md`（§3.3–3.4）。
- **Tier-A 主脑攻坚清单**：
  1. **共读书目目录 `/reading` 与主页 `/reading/[slug]`**：公开缓存面零成员名单泄露；书评流按读者当前阅读进度自动折遮 `max_spoiler_chapter_index` 超前书评。
  2. **三栏双态分章研读工作台 `/reading/[slug]/[chapter]` 与单篇轨道一气泡（`src/components/reading/*`）**：
     - 未登录访客访问单篇 `/works/[slug]` 时 **DOM 绝对不渲染气泡开关且零网络请求**；登录成员开启后渲染点状下划线且正文零重排。
     - `xl ≥ 1280px` 完整展开三栏（左目录 `13.5rem`〔严格隐藏超前锁定章节的气泡密度墨点〕 + 中书页 `clamp(32em, 40em, 720px)` + 右便笺走廊 `15.5rem`，`1280–1439px` 自适应书口 `1.5rem` 严保 `[A+ 21px]` 零溢出）；`640–1279px` 平板退化为两栏 + 左抽屉；`< 640px` 移动端退化为 `48px` 单栏沉浸壳层 + 句末上标 `(3)` + 底部上拉抽屉。
     - **CSS Anchor Positioning 页边便笺**（配 Firefox/Safari 坐标计算降级，严防弹层卡死在 `(0, 0)`）及文末「历史段落留批」折叠区。
     - **移动端触控划线交互与进度同步**：监听防抖 `selectionchange` 弹出避让系统原生复制菜单的排印浮条；滚动节流 + `visibilitychange` `navigator.sendBeacon` 离线进度上报。
  3. **长篇书评编辑器 `/reading/[slug]/essays/new`**：侧栏筛选本人划线笔记并一键插入带章节出处的文楷引文块，实时统计并提示原书引用 `1000` 字上限。
- **Tier-B `flash` 子代理派发清单**：
  - `/inbox` 站内信箱列表页（`50` 字截断、分组筛选、一键已读、个人与隔离马甲通知 RSS 令牌管理）与报头未读小印；`/desk/drawer` 本人私密抽屉；`/desk/admin/reading` 共读书籍上传（`.epub`/`.txt`、`copyright_basis` 必填、拆章进度条）与 `taken_down` 紧急下架二次确认面板。

---

### 【P6a】特活微站、双阵营 BP 对决展板、规则构筑台与三项事件仪式动效

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-ui`（`feat/ui`，先 `git rebase main`）。
- **必读规格**：`05-events.md`（§3.2–3.3, §4 R4–R6, §8）、`02-design-system.md`（§R1 特活色库, §R6 三项仪式, §R9）。
- **Tier-A 主脑攻坚清单**：
  1. **特活索引 `/events` 与微站 `/events/[slug]`**：
     - 动态注入特活专属 `--ev-accent` 与 `--ev-accent-ink` 双令牌及题饰（含子轮次继承与月度 `owl`/`compass` 回退）；对二期可插拔画板枚举（`literary_map`、`sandbox_tree`、`guess_connections`）按一期规范高质量渲染**标准只读归档目录 + 单篇扉页 `1px` 上下双横线馆藏编目签（规则凭证卡）**；实装 `aquinas_parallel` 双稿逐段水平锁步对照阅读器与 `cowrite_postscripts` 合写分栏后记席。
  2. **双阵营 Tag BP 对决展板与乐观投撤票（D30、D39、D57、D59）**：
     - 默认采用 `canglv_jiangzi`（`▲ 苍绿 vs ▼ 绛紫`，备选 `jiangzi_tenghuang`），所有阵营标识强制同时渲染内联 SVG `<FactionGlyph />`（`▲ / ▼`）与名称；对战组采用双层 `WorkIndexRow` 呈现锁定必写 3 Tag 与 Ban 词记录；接入 `GET /api/events/[slug]/vote-counts` 短缓存轮询 + 客户端显式 `add/remove` 乐观更新与失败回滚（D22 下架稿对访客渲染脱敏占位行）。
  3. **规则词条构筑台、2s 熔断 Web Worker 探针与单机试玩模拟器**：
     - `src/lib/ui/probe-worker.ts`：在独立 Web Worker（兼容 CSP `worker-src 'self' blob:`）运行正则与比值自检探针，硬设 **`2000ms` 超时 `worker.terminate()` 强杀熔断**防灾难性回溯卡死主线程；单机试玩模式（词条拼装、`5 抽 3` BP 抽卡模拟、仪式预览）确保浏览器网络面板 **0 次写请求**。
  4. **三项事件单次仪式动效（`src/components/events/RitualMoments.tsx`）**：
     - 精确实现入围盖印（`320ms`）、盲审揭面退墨（`480ms` 错峰 `40ms`）、双阵营总分翻牌（`240ms/位`）：仅在当期新事件窗口按对象 `localStorage` 播放一次；**首次打开 `archived` 历年归档活动页必须 100% 静默直出终态**；`prefers-reduced-motion: reduce` 全瞬时。
- **Tier-B `flash` 子代理派发清单**：
  - `/desk/curator/[slug]` 五维能力组合配置表单、`rule_snapshots` 危机合约/BP 词池编辑器、对战组 BP 录入台、合写共享词表抽屉与阵营积分复核结算台。

---

### 【P6b】公共讨论室 `/salon`、世界观共创馆 `/lore` 与合订本装订工坊

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-ui`（`feat/ui`，先 `git rebase main`）。
- **必读规格**：`08-salon-lore.md`（全文）、`09-home-archive-discovery.md`（§3.3, §4 R2, §8）。
- **Tier-A 主脑攻坚清单**：
  1. **公共讨论室 `/salon`（D65）**：
     - 外刊 `3+9` 非对称骨架 + 等高 `<Suspense>` 登录直出含 `members_only` 完整流（`CLS <= 0.01`），帖内正文限宽 `40em`；`[摘句]` 彻底去除四方框，采用东亚文学杂志**「拔句（Pull-quote）」**舒朗版式；单层回复、四签切换与排序切换。
  2. **世界观共创馆 `/lore` 与暗夜弦月预告扉页 `/_lore-teaser`**：
     - 精雕 `/_lore-teaser` 灰测预告扉页（`AST` 弦月意象、零词条数据泄露）；宇宙目录与词条内书页（正典/演绎层级标识）；实装 **`[[词名]]` 单层双链悬停预览卡**（防互指递归，未揭面/剧透关联作品自动折叠脱敏）。
  3. **合订本建书篮与双模装订工坊（`src/lib/ui/{book-anthology-epub,saddle-stitch-pdf}.ts` & `/archive/print`）**：
     - **纯前端 EPUB 3.0 生成器**：在浏览器端用 `fflate` 打包标准 EPUB 3.0（拉取归一化横排正文与 CORS 白名单插图、嵌入扉页与目录，确保生成包 100% 通过 `epubcheck`）。
     - **两步实体小册子拼版（D21、D50）**：① `/archive/print` 基于 `Paged.js` + `@page { size: A5; }` 渲染带页眉页码、扉页朱印且已将 `quiet_poetry` 竖排诗横排归一化的印刷版供浏览器另存 A5 PDF；② 纯前端拖入 A5 PDF 调用 `@powlshaw/contracts` 的 `computeSaddleStitchSheets` 与 `pdf-lib` 输出 A4 横向双面骑马钉重排 PDF（8 页精确输出 `(8,1),(2,7),(6,3),(4,5)`）。
- **Tier-B `flash` 子代理派发清单**：
  - `/salon` 发帖/限时 30m 编辑表单与一键摘句弹窗（共读章节内禁用公开流选项）；`/lore` 词条编辑器（含 `409` 并发冲突差异提示与 30 版历史回滚抽屉）；`/desk/admin/lore` 全局三态与灰测白名单管理面板。

---

### 【P7】全站四断点视觉终审、跨浏览器降级核验与无障碍 ≥ 95 收口

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-ui`（`feat/ui`，先 `git rebase main`）。
- **Tier-A 主脑攻坚清单**：
  1. 驱动内置 `browser` 子代理与 Playwright 完整扫描全站全部 16 组公开与受控路由（`360px / 768px / 1280px / 1440px` × 昼/夜 × `[A+ 21px]` × `prefers-reduced-motion: reduce`）。
  2. 逐页核查零圆角、零外刊图标、零双 `2px` 叠线、零水平溢出、全站跨路由与沉浸报头收起 `CLS <= 0.01`、焦点环 `2px` 松烟完整可见、键盘 `Tab` / `Esc` / `Space` 无死胡同，修复一切视觉与 A11y 瑕疵直至 **Lighthouse Accessibility ≥ 95**。
