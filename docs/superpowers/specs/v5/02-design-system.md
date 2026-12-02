# 02 视觉设计系统、字体工程与共享组件（V5.10.1）

> 阶段：P1 ｜ 依赖：01 ｜ 关联决策：D08、D11、D13、D19、D20、D26、D29、D31–D45、D56–D67

## 1. 目标与范围

本规格定义破晓全站统一的视觉北极星、尺度与网格体系、「同一张纸」暖昼/暖墨夜双主题令牌、特活传统色库与赛道形色双编码、全开源自托管字体与中式标点归位体系、作品级色彩契约、排印共享组件、25 项美术资产（含飞鸟品牌印与矢量化博物铜版题饰）、排印式控件语言、高密度制图师图法以及沉浸阅读与克制仪式动效规则。

### 1.1 美学北极星：当代东亚独立文学季刊（D31）

参照夏叶社、点灭社的现代改版及 The White Review 的现代网格，全站视觉严格划分三层边界：

| 层级 | 风格倾向 | 允许元素 | 严禁元素（出现即视为违规） |
| --- | --- | --- | --- |
| **外刊层** | 现代季刊骨架 | 极低饱和清润和纸、`1px` 暖灰细线、`Newsreader` 刊期大数字、`TrackGlyph` 形色双编码点、大面积留白 | 民国繁复花边、泛黄做旧滤镜、纸纹瓦片、装饰性粗边框、圆角阴影卡片 |
| **内书层** | 东亚活字温度 | 源流明体 / 思源宋体 / 霞鹜文楷三级字阶、双层和纸画布、`0px` 直角浮动书页、克制飞鸟圆印与实体奥付 | 侵入正文阅读区的题饰或装饰底纹、拟物木纹书架 |
| **装饰图形** | 单色博物藏书票 | 仅限页眉题饰、文末奥付、漫游索书卡、世界观预告扉页、首页排印封面 | 侵入作品正文、评议交叉矩阵、阵营 BP 展板等高密度信息表格 |

**不在本模块范围**：各页面具体线框排布归 `03`–`09`；单篇自由 CSS 编译器与安全白名单规则归 `04`。

## 2. 使用场景

1. 作为读者，我要在外刊目录与内书阅读页之间切换时，感受到「同一张和纸」在昼光与夜灯下的温润延续，跨路由与滚动收起报头均不出现布局跳动（`CLS <= 0.01`）。
2. 作为创作者，我要使用站点统一的 `--ws-*` 作品级变量编写自定义装帧，并在中英混排时获得端正的全角中文弯引号与破折号。
3. 作为维护者，我要使网站完全构建在 SIL OFL 开源字体与矢量化公版铜版画之上，通过自动化脚本验证字形覆盖、标点归位与全令牌对比度。
4. 作为色弱、键盘与屏幕阅读器用户，我要依靠「形状 + 颜色」双编码辨识赛道与阵营，并在任意现代浏览器下凭借清晰的松烟焦点环稳定操作弹层、索引签与预览卡。

## 3. 界面

### 3.1 外刊 / 内书双态画布、非对称骨架与预烘纸纹（D31、D42、D61、D62、D64）

- **门廊层**（`/`，独立路由组 `app/(prologue)`，D66）：与外刊层共享 `--bg-editorial` 清润和纸纯净色面（方案 A，零纸纹，确保向 `/home` 与 `/wander` 执行「飞鸟归位」过渡时背景零色差），隐藏全局报头与页脚奥付，全屏 `100dvh` 居中留白。
- **外刊层**（`/home`, `/powlshaw`, `/events`, `/events/[slug]/reviews`, `/reading`, `/salon`, `/archive`, `/wander`, `/about`, `/login`, `/register`, `/reset-password`）：铺满 `--bg-editorial` 纯净色面，**不叠加任何纸纹**，零圆角阴影卡片；在 `lg/xl (≥ 1024px)` 下长卷页面采用**「左 3 栏眉题轨 + 右 9 栏内容轨（净宽约 `880px`）」非对称季刊骨架**，并依靠 **`2px` 主墨栏头线 / `1px` 分组细线 / `WorkIndexRow` 半透明细线或 SVG 细点线（`≤ 8` 行短表无线）三级线制**建立节奏（D62）。
- **内书层**（`/works/[slug]`, `/reading/[slug]/[chapter]`, `/authors/[slug]`, `/lore`, `/desk`, `/inbox`）：
  - **外框衬底（`--bg-washi-frame`）**：仅在此处平铺构建期预烘生成的带内容指纹 `256×256` 无缝 AVIF 纸纤维灰度瓦片（`/textures/washi-grain.<hash>.avif`，体积 `≤ 6 KB`，**彻底删除实时 SVG `feTurbulence` 滤镜**）；叠加不透明度由令牌 **`--washi-grain-opacity`** 驱动（暂定中档：昼间 `mix-blend-mode: multiply; opacity: 0.06`，夜间 `mix-blend-mode: screen; opacity: 0.04`，由 P1 D29 样张并排展示昼 `0.04/0.06/0.08`、夜 `0.03/0.04/0.05` 三档经实机目视签收定稿，D61），`pointer-events: none`；顶部 `.ps-system-ui` 护眼阅读眉栏保持纯实色不叠纸纹。
  - **浮动书页（`--bg-book-page`）**：居中承载 `0px` 直角纯净书页，**书页本身不加纹理**，保障长文阅读清晰度；桌面端（`≥ 1024px`）浮页外沿增加 **`1px solid var(--border-hair)`** 墨框强化浮页与衬底之间的边界辨识。书页内部遵循东亚文库本开本留白（桌面/平板天头 `3 --lh`〔约 `98px`〕、地脚 `4 --lh`；单栏态与 `≥ 1440px` 宽屏书口左右内边距 `--page-padding-inline: 4rem`〔`64px`，单栏纸宽约 `808px`〕，`1280px–1439px` 三栏全开时自适应收至 `1.5rem`〔`24px`〕保零溢出，移动端天头 `1.5 --lh`、地脚 `2.5 --lh`、左右 `1.25rem`，D64）。
- **纯打印层**（`/archive/print`）：彻底剥离全局顶眉栏、主报头、外框衬底纸纹与导航壳层，仅输出供 `Paged.js` 与浏览器原生打印使用的纯净印刷排印画布（`@page { size: A5; }`）。

### 3.2 四断点响应式与全局壳层尺度（D35、D45、D62–D64）

| 断点 | 宽度范围 | 全局壳层高度与报头收折（物理锁死） | 外刊网格 | 内书工作台布局 | 正文字号 / 行距基线 `--lh` | 旁注字号 / 行高 |
| --- | --- | --- | --- | --- | --- | --- |
| 移动端（`sm`） | `< 640px` | 外刊 `28px` 刊期眉栏 + `64px` 主栏（`92px`，主栏收折为 `BrandMark · [⌘K] · [目录]` 抽屉）；内书首屏合并 **`48px` 单栏沉浸报头** | 4 栏（栏距 `1em`，上下单栏叠排） | 单栏书页（左右内边距 `1.25rem`），目录与旁注均收折为抽屉 | `16px / 1.78`（`28.48px`，窄屏行距校准） | `max(12.5px, 0.8em) / 1.75`（底端抽屉） |
| 平板端（`md`） | `640px–1023px` | 外刊 `28px + 64px`（主栏频道收折入右侧 `[目录]` 抽屉）；内书按输入精度分流（触控 `pointer: coarse` **`44px` + `64px`**，键鼠 `pointer: fine` **`34px` + `64px`**） | 8/12 栏过渡（上下叠排） | 左侧目录收折为侧滑抽屉，中央书页优先保底 `clamp(32em, 40em, 720px)` 版心，旁注收折为抽屉 | `16.5px / 1.92`（`31.68px`） | `max(12.5px, 0.8em) / 1.75` |
| 窄桌面（`lg`） | `1024px–1279px` | 外刊 `28px + 64px`（`28px` 右置 `[漫游]·[昼/夜]`，`64px` 展开 5–6 频道 + 右高频三项）；内书 `34px`（触控屏 `44px`）+ `64px` | 12 栏（最大宽 `1200px`，长卷启用 **3+9 非对称骨架**） | 左侧目录（`13.5rem`）自动收折为侧滑抽屉，保护中央书页版心与右走廊（`15.5rem`）不发生水平溢出或挤压 | `17px / 1.92`（`32.64px`，默认版心 `40em = 680px`） | `max(12.5px, 0.8em) / 1.75`（右走廊 `15.5rem`） |
| 宽桌面（`xl`） | `≥ 1280px` | 外刊 `28px + 64px`；内书 `34px`（触控屏 `44px`）+ `64px` | 12 栏（最大宽 `1200px`，长卷启用 **3+9 非对称骨架**） | 完整三栏展开（左目录 `13.5rem [216px]` + 中书页盒 + 右走廊 `15.5rem [248px]`，`[A+]` 放至 `21px` 零水平溢出） | `17px / 1.92`（`32.64px`，默认版心 `40em = 680px`） | `max(12.5px, 0.8em) / 1.75`（右走廊 `15.5rem`） |

> 注：左右侧栏统一采用根级固定 `rem`（`216px` + `248px`）与正文 `--book-font-size` 解耦。单栏态与 `≥ 1440px` 宽屏下浮动书页书口左右留白为 `4rem (64px)`（默认纸面总宽 `808px`）；在 `1280px–1439px` 且三栏同时展开时，`--page-padding-inline` 自动收至 `1.5rem (24px)` 并将书页外盒最大宽钳制为 `720px`（`216 + 16 + 720 + 16 + 248 = 1216px` 净宽），确保 `xl (≥ 1280px)` 笔记本逻辑视口在任意 `[A-/A+]` 字号档位（`14px–21px`）下均零水平溢出；`md/lg`（`640px–1279px`）统一将左侧目录收折为侧滑抽屉。

## 4. 交互与业务规则

### R0 统一尺度、非对称网格与内书开本体系（D35、D58、D60、D62、D64）

全站废除零散写死的业务像素值，建立以正文字宽与行距为母体的排印尺度系统：

| 维度 | 令牌 / 规范定义 |
| --- | --- |
| 基础栅格单位 | `--u: 1em`（桌面端 `17px`），桌面/平板行距基线 `--lh: 1.92em`（桌面端约 `32.64px`），移动端（`< 640px`）正文行距收紧为 `--lh-mobile: 1.78em`（`28.48px`，防止 21 字窄行宽下段落松散断裂，D57） |
| 垂直与水平间距刻度 | 仅允许取 `¼ / ½ / 1 / 2 / 3 / 4` 个 `--lh`；Tailwind CSS v4 必须通过 **`@theme inline`** 映射至 `--spacing-*` 命名空间（`--spacing-q`、`--spacing-h`、`--spacing-1`..`--spacing-4`）及语义颜色别名（防止普通 `@theme` 在 `:root` 静态求值冻结暗色覆写与内书 `--book-font-size` 局部 `em`） |
| 字阶（1.25 大三度）与首屏单一视觉重心 | 基于 `1em = 17px` 映射为 `12px (0.706rem)` / `13.6px (0.8rem)` / `17px (1rem)` / `21px (1.25rem)` / `26.5px (1.56rem)` / `33px (1.95rem)` / `41.5px (2.44rem)` / `52px (3.05rem)`；`EditionNumeral` 正赛届次头为 `96px+`，首页排印封面大数字采用流体缩放 **`clamp(88px, 14vw, 176px)`**；**首屏单一视觉重心铁律（D62）**：每个外刊页首屏仅允许 1 个主视觉重心（超大 `EditionNumeral`、`3 --lh` 题饰、或 `≥ 41.5px` 大标题三选一；带 `3 --lh` 题饰的栏目索引页主标题上限锁为 `33px`，唯首页排印封面允许以大数字为主重心、右上 `clamp(96px, 12vw, 160px)` 题饰为次重心）；**内书正文容器内**的局部副标题（`1.25em`）随 `--book-font-size` 等比缩放，引文、旁注与图注统一设为 **`--font-marginalia-size: max(12.5px, 0.8em)`** |
| 外刊 3+9 非对称网格与三级线制 | 12 栏等宽网格，栏距 `1em`，容器最大宽 `1200px`，移动端折为 4 栏。**① 3+9 非对称骨架（D62）**：`lg/xl ≥ 1024px` 下，首页封面以下各段、`/events`、`/reading`、`/salon`、`/about` 采用**左 3 栏眉题轨（悬挂栏目眉题、年份标尺、筛选或简短导语）+ 右 9 栏内容主轨（净宽约 `880px`）**，各栏目页刊头统一为**「左 8 栏标题导语（`≤ 33px`）+ 右 4 栏右对齐 `3 --lh` 题饰 + 底沿 `2px` 栏头线」**（`03` 登录框占居中 4 栏、`06` 评议左吸附目录轨占 3 栏 `240px / 15rem`、`09` `/archive` 全表占 `960px–1040px`、`09` 漫游索书卡桌面端占居中 6 栏保持 `aspect-ratio: 7 / 4`，`< 640px` 移动端改为 `min-height: 240px; height: auto;`）；**② 三级线制**：L1 栏头线 `2px solid var(--ink-primary)`（线上留 `3 --lh`、眉题距线 `½ --lh`；若紧邻下方为 `ControlStrip` 自动省略刊头底线防双 `2px` 叠线）；L2 栏目内年度/届次分组 `1px solid var(--border-hair)`；L3 `WorkIndexRow` 行间改用 `1px solid color-mix(in oklab, var(--border-hair) 55%, transparent)`（或统一 SVG `stroke-dasharray="1 2"` 细线，消除 Chrome/Firefox/Safari 下 `1px dotted` 点形差异；`≤ 8` 行短列表隐藏行间线）；**③ 首页封面开本**：桌面端 `min-height: clamp(420px, 62vh, 640px)` 三段垂直撑开，首屏底沿自然露出下方「近期新作」`2px` 栏头线 |
| 内书开本、扉页与三栏工作台 | 标准阅读版心采用 **`--measure-book: clamp(32em, 40em, 720px)`**（默认 `17px` 下精确固定 **40 字 `680px`**）；浮动书页桌面天头 `--page-padding-top: calc(3 * var(--lh))`、地脚 `--page-padding-bottom: calc(4 * var(--lh))`，书口左右 `--page-padding-inline: 4rem`（`1280px–1439px` 三栏态收至 `1.5rem`、移动端 `1.25rem`）；单篇正文顶置**左对齐错落扉页头**（归属眉题 → 明朝主标题 → 缩进 `2em` 文楷导语 → 细线署名行 → `1px` 双横线编目签 → 空 `2 --lh` 起正文），正文实行**缩进与段距二选一互斥律**（默认 `'cjk_indent'` 首行缩进 `2em` + 段距 `0`；可选 `'modern_block'` 无缩进 + 段距 `1 --lh`）与左缩进 `2em` 霞鹜文楷 `blockquote`（D64）；三栏侧轨固定 `rem`：**左目录 `--col-nav: 13.5rem`（`216px`）、右走廊 `--col-aside: 15.5rem`（`248px`）**（单篇气泡可用页边阈值 `--margin-bubble-min: 11rem`），完整三栏展开限定为 **`xl`（`≥ 1280px`）** |
| 物理像素硬锁与字号缩放边界 | 外刊报头（`--header-eyebrow-h: 28px` + `--header-main-h: 64px`）、内书精度分流阅读眉栏（`pointer: fine` `--reader-eyebrow-h: 34px`、`pointer: coarse` `--reader-eyebrow-h: 44px`、`< 640px` 移动端内书合并单栏 `--reader-mobile-bar-h: 48px`）、`1px/2px` 分隔墨线、品牌印章（`24px/32px/48px`）与动态 OG 画布（`1200×630`）保持 `px` 物理硬锁（赛道与阵营形符改为 `round(nearest, clamp(6px, 0.42em, 9px), 1px)` 整像素对齐响应式 SVG，D60）；**`[A-/A+]` 字号调节仅驱动内书正文区的 `--book-font-size`**，侧栏宽度锁定 `rem` 永不随字号膨胀 |

```css
/* tokens.css 核心尺度、内书开本与触控热区基线（V5.10.1 冻结） */
:root {
  --col-nav: 13.5rem;            /* 固定 216px，与 --book-font-size 解耦 */
  --col-aside: 15.5rem;          /* 固定 248px */
  --measure-book: clamp(32em, 40em, 720px);
  --lh: 1.92em;
  --lh-mobile: 1.78em;
  --font-marginalia-size: max(12.5px, 0.8em);
  --page-padding-top: calc(3 * var(--lh));
  --page-padding-bottom: calc(4 * var(--lh));
  --page-padding-inline: 4rem;   /* 单栏及 >=1440px 宽屏 64px；1280-1439px 三栏态收至 1.5rem，移动端 1.25rem */
  --washi-grain-opacity: 0.06;   /* 暂定中档，夜间覆写为 0.04，经 D29 样张三档实机签收锁定 */
  --header-eyebrow-h: 28px;
  --header-main-h: 64px;
  --reader-eyebrow-h: 34px;
  --reader-mobile-bar-h: 48px;
  --shell-total-h: calc(var(--header-eyebrow-h) + var(--header-main-h)); /* (editorial) 默认 92px */
}
[data-shell="book"] {
  --shell-total-h: calc(var(--reader-eyebrow-h) + var(--header-main-h)); /* fine: 98px; coarse: 108px */
}
@media (pointer: coarse) {
  :root { --reader-eyebrow-h: 44px; }
}
@media (max-width: 639px) {
  [data-shell="book"] { --shell-total-h: var(--reader-mobile-bar-h); } /* 移动端单栏 48px */
}
```

### R1 暖昼 / 暖墨夜色彩令牌、赛道双编码与特活色库（D32、D33、D39）

#### 1. 同一张纸的昼与夜（D32）

全站提供 **「昼 · 清润和纸」** 与 **「夜 · 灯下墨纸」** 两套主题（`<html data-theme="light" | "dark">`）。昼夜色温同源微暖，取消原夜间冷蓝底与矩阵冷灰线特例。下表所有前景色分别对 4 类昼间底色与 4 类夜间底色取实算最低 WCAG 对比度，并纳入 CI `culori` 自动回归校验：

| 语义令牌 | 昼 · 清润和纸 | 夜 · 灯下墨纸 | 实算四底最低对比度（昼 / 夜，含 `--bg-washi-frame` 与 `--bg-subtle`） | 用途 |
| --- | --- | --- | --- | --- |
| `--bg-editorial` | `#FAF8F4` | `#14130F` | 层间差 `editorial ↔ subtle`: `1.14:1` / `1.23:1` | 外刊公共画布 |
| `--bg-washi-frame` | `#E9E4D8` | `#080705` | 层间差 `washi ↔ book`: **`1.24:1` / `1.20:1`**（D57） | 内书外框衬底（叠预烘纸纹，拉开浮页层次） |
| `--bg-book-page` | `#FDFCF9` | `#1F1D18` | — | 浮动书页、便笺、抽屉底色（桌面端外沿加 `1px solid var(--border-hair)` 墨框） |
| `--bg-subtle` | `#EEE9DD` | `#29261F` | — | 悬停条带、高密度控制栏底纹、矩阵表头底、现代卷宗底 |
| `--ink-primary` | `#1A1916` | `#ECE6D9` | `13.86:1` / `12.14:1`（AAA） | 标题、正文、目录主行、高密度控制条 `2px` 顶线、墨印 |
| `--ink-secondary` | `#3D3A34` | `#C6BEAF` | `8.93:1` / `8.18:1`（AAA） | 导语、附言、引文、默认题饰着色 |
| `--ink-muted` | `#5C5850` | `#9C9486` | `5.58:1` / `5.03:1`（AA+） | 序号、字数、日期、未选中索引签 |
| `--border-hair` | `#DCD7CC` | `#36322A` | 装饰结构线（仅作装饰分隔线） | 全站统一 `1px` 装饰分隔细线（含评议矩阵，禁用冷灰特例；不得用于交互控件边界） |
| `--border-control` | `#857F73` | `#7E776B` | `3.13:1` / `3.41:1`（WCAG 2.1 SC 1.4.11 ≥ 3:1） | 文本输入框默认底线与表单控件非文本边界（D56、D57） |
| `--accent-vermilion` | `#B8332A` | `#E07B70` | `4.67:1` / `5.20:1`（夜间 `≥ 5.0:1`，仅图形与超大装饰数字） | 飞鸟朱印、奇幻实心圆、封面大数字（**严禁用于 `< 24px` 文字及 `NEW`/`UPD` 微戳**） |
| `--accent-vermilion-ink` | `#8C1D16` | `#F0A297` | `7.19:1` / `7.42:1`（AAA） | 重点文本、表单校验错误（配全角 `！` 前导符）、`NEW`/`UPD` 微戳、修订戳、互斥告警及**全部 `< 24px` 朱砂色文字**（危险操作已迁出至主墨 `[ ✕ ]`，D59） |
| `--accent-indigo` | `#264663` | `#86A3BA` | `7.74:1` / `5.72:1` | 科幻实心方、`:focus-visible` 松烟焦点环 |
| `--accent-indigo-ink` | `#1D364D` | `#AFC6D8` | `9.81:1` / `8.55:1`（AAA） | 正文链接、互文速链、双链词条 |

> 注：原冷灰昼间墨色组（`#181A1F` / `#3A3F4A` / `#565B66`）仅在 P1 视觉定调样张（D29）中留作对照参考，默认基线采用上表微暖墨色。
> 主题防闪烁与无 JS 兜底：根布局 SSR 输出 `<html>` 时**不硬编码 `data-theme="light"` 属性**；CSS 默认在 `:root` 定义昼间变量，并通过 `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ... } }` 提供原生无 JS 暗色兜底；`<head>` 同步内联脚本在开启 JS 时优先读取 `localStorage.getItem('ps-theme')`，未设置时按 `prefers-color-scheme: dark` 立即写入 `data-theme="light" | "dark"`。

#### 2. 赛道形色双编码 `<TrackGlyph />`（D33、D60）

全站作品列表、评议矩阵、编年轴、阵营 BP 展板、动态 OG 图与 `⌘K` 检索结果统一使用 `<TrackGlyph track="fantasy | scifi | out_of_comp | special" />`（全站赛道枚举统一为 `fantasy | scifi | out_of_comp | special`，严禁使用 `sf` 等简写；`/archive` 筛选参数统一为 `include_track`，保留 `?track=` 兼容别名重定向），**统一由整像素对齐的内联 `<svg>` 绘制（严禁直接输出 Unicode 字符以消除跨系统字形漂移），尺寸随当前字号流体缩放 `width/height: round(nearest, clamp(6px, 0.42em, 9px), 1px)`（桌面 `17px` 正文下为 `7px`，不支持 CSS `round()` 时回退 `clamp(6px, 0.42em, 9px)`），严禁出现仅靠颜色区分的圆点**：

| 枚举键 (`track_variant`) | CSS 变量名 | 赛道语义 | SVG 几何形状与尺度（下表符号仅作文档记号） | 昼间色 | 夜间色 | 昼 / 夜最低对比度 |
| --- | --- | --- | --- | --- | --- | --- |
| `fantasy` | `--track-fantasy` | 奇幻 | `●` 实心圆（基准 `0.42em`，钳制 `6px–9px`） | `#B8332A` 朱砂 | `#E07B70` | `4.67:1` / `5.20:1` |
| `scifi` | `--track-scifi` | 科幻 | `■` 实心方（基准 `0.42em`，钳制 `6px–9px`） | `#264663` 松烟 | `#86A3BA` | `7.74:1` / `5.72:1` |
| `out_of_comp` | `--track-out-of-comp` | 外场 / 自由 / 茶水间 | `○` 空心圆（钳制 `6px–9px`，**`1.5px` 描边**保 `1x` 屏内孔清晰） | `#69645C` 枯墨 | `#999184` | `4.63:1` / `4.84:1` |
| `special` | `--track-special` | 特活 | `◆` 实心菱（施加 `×1.15` 视觉面积补偿） | `#7A5C38` 古铜 | `#B8946A` | `4.85:1` / `5.38:1` |

组件必须内建 `aria-label`（如 `"奇幻赛道"`）并在悬停或聚焦时显示语义提示。

#### 3. 特活双令牌传统色库：`--ev-accent` 图形核与 `--ev-accent-ink` 文本墨色（D39、D57、D59、D60）

每个特殊活动（`05` `events.accent_key`）可从以下 6 组传统色中选配 **1 组双令牌色核**（配合 1 枚专属铜版题饰；底色、字体与网格严禁开放自定义），将图形/大数字色核 `--ev-accent` 与 `13.6px` 眉栏文本安全墨色 `--ev-accent-ink`（四底实算对比度全部 `≥ 5.5:1`）解耦，彻底消除昼间藤黄/驼绒在小字上偏暗浊的问题：

| `accent_key` | 色名 | 图形核 `--ev-accent`（昼 / 夜） | 图形最低对比度 | 文本墨 `--ev-accent-ink`（昼 / 夜） | 文本最低对比度（≥ 5.5:1） |
| --- | --- | --- | --- | --- | --- |
| `shiqing` | 石青 | `#1F5C78` / `#7DB0C8` | `5.79:1` / `6.41:1` | `#1B526B` / `#86B8CF` | `6.71:1` / `7.02:1` |
| `tenghuang` | 藤黄 | `#8C6200` / `#DDB052` | `4.29:1` / `7.48:1` | `#755100` / `#E3B85F` | `5.64:1` / `8.11:1` |
| `tuorong` | 驼绒 | `#80603F` / `#C9A47F` | `4.52:1` / `6.54:1` | `#6B4F33` / `#D1AE8B` | `5.93:1` / `7.29:1` |
| `canglv` | 苍绿 | `#3B6649` / `#8DBE9B` | `5.20:1` / `7.17:1` | `#31583E` / `#94C4A2` | `6.38:1` / `7.67:1` |
| `jiangzi` | 绛紫 | `#6A3858` / `#C68FB3` | `7.14:1` / `5.74:1` | `#6A3858` / `#CC97BA` | `7.14:1` / `6.26:1` |
| `zheshi` | 赭石 | `#9A4520` / `#DE9268` | `5.10:1` / `6.05:1` | `#873B1A` / `#E39A72` | `6.20:1` / `6.56:1` |

- **可用边界**：`--ev-accent` 仅限页眉铜版题饰着色、局部强调细线、OG 迷你封面顶栏头线与首页排印封面大数字（`≥ 88px`）；`--ev-accent-ink` 用于活动微站顶眉栏文字、OG 眉题与 `< 24px` 特活标签；**明文禁止将 `--ev-accent` 或 `--ev-accent-ink` 作为实心背景色块平涂**；正文超链接始终保持 `--accent-indigo-ink`。
- **双阵营专属旗印 `<FactionGlyph />`、去撞色互补对与 CI 色差门禁（D33、D39、D59、D60）**：`● / ■ / ○ / ◆` 四枚形符由 `<TrackGlyph />` 赛道独占；双阵营对抗（`faction_bp_battle`）统一采用专属内联 SVG 组件 `<FactionGlyph faction="faction_a | faction_b" />` 渲染 **`▲` 实心正三角（`faction_a`）vs `▼` 实心倒三角（`faction_b`）**（尺寸同 `<TrackGlyph />` 取 `round(nearest, clamp(6px, 0.42em, 9px), 1px)` 并施加 `×1.15` 视觉面积补偿，内建 `aria-label` 与阵营名文字）。为根除与赛道同行并列时的撞色混淆，**彻底移除 `vermilion_indigo`（撞奇幻/科幻）、`shiqing_zheshi`（夜间石青对松烟 OKLab `ΔE = 0.036`）与 `tuorong_shiqing`（昼间驼绒对古铜 `ΔE = 0.017`）**，仅保留经实算验证的两组正交互补对：
  1. **默认对 `canglv_jiangzi`**：`▲ 苍绿（#3B6649 / #8DBE9B）vs ▼ 绛紫（#6A3858 / #C68FB3）`（对全部四赛道最小 OKLab `ΔE ≥ 0.074`，双色自身互比 `ΔE = 0.160 / 0.159`）；
  2. **备选高色盲友好对 `jiangzi_tenghuang`**：`▲ 绛紫（#6A3858 / #C68FB3）vs ▼ 藤黄（#8C6200 / #DDB052）`（正常与 Protan/Deutan 色弱模拟下双色互比 `ΔE` 均 `≥ 0.162`，与奇幻 `●`、科幻 `■` 主赛道 `ΔE ≥ 0.10`）。
  - **CI 自动门禁**：`culori` 脚本强制校验任一预设阵营色对与有色实心主赛道（`●`、`■`）的昼夜 OKLab `ΔE ≥ 0.07`、双色自身正常视觉 `ΔE ≥ 0.14` 且 Viénot Protan/Deutan 红绿色弱模拟后 `ΔE ≥ 0.06`（若实机校准需拉大色弱明度差，允许在满足四底 WCAG 对比度阈值前提下微调明度）。

#### 4. 全站交互状态派生色表（零新色相，D59）

全站常见交互、批注与校验状态统一从既有色板确定性派生，**严禁引入荧光绿、高饱和黄等计划外新色相**，所有半透明叠色组合同步纳入 CI `culori` 四底最低对比度回归校验：

| 状态 / 交互场景 | 令牌与 CSS 规范（昼 / 夜） | 实算四底主墨最低对比度（昼 / 夜） | 行为与视觉约束 |
| --- | --- | --- | --- |
| **文本选区 `::selection`** | `--sel-bg: color-mix(in oklab, var(--accent-indigo) 18%, transparent)`；`color` 保持当前墨色 | `10.20:1` / `9.20:1`（AAA） | 清淡松烟水洗感，不反转文字色 |
| **引述与检索命中高亮** | `--hl-bg`：昼 `color-mix(in oklab, #8C6200 22%, transparent)` / 夜 `color-mix(in oklab, #DDB052 22%, transparent)` | `10.53:1` / `8.04:1`（AAA） | 固定绑定传统色库藤黄图形核（**不随特活 `--ev-accent` 变化**），统一供 `06` 评议引述 Custom Highlight、`09` `⌘K` 与全文检索摘录高亮复用 |
| **行内黑幕 `.ps-block-heimu`** | 默认 `background: var(--ink-primary); color: var(--ink-primary)`；显影态底转 `var(--bg-subtle)`、字保 `var(--ink-primary)` | 显影后 `13.86:1` / `12.14:1`（AAA） | 悬停/触控激活/键盘 `Enter`/`Space` 触发 `120ms` 显影（`prefers-reduced-motion` 下瞬时显影），未显影态零透字 |
| **控件禁用态 `:disabled`** | 文字 `var(--ink-muted)`，底线或边框 `1px dashed var(--border-control)`，`cursor: not-allowed` | `5.58:1` / `5.03:1`（AA+） | **严禁施加全局 `opacity < 1`** 导致纸面发灰糊字，依靠弱墨 + 虚线传达不可用语义 |
| **表单校验错误 / 成功反馈** | 错误：`var(--accent-vermilion-ink)` + 全角 **`！`** 前导符；成功：`var(--ink-primary)` + **`✓`** 前导符 | 错误 `7.19:1 / 7.42:1`；成功 `13.86:1 / 12.14:1` | 与 `[ ✕ ]` 主墨危险操作严格形色正交消歧；**成功提示严禁使用绿色** |
| **异步加载占位** | 延迟 `400ms` 后于等高容器内渲染 `--ink-muted` 排印文案 `「正在取卷……」` | `5.58:1` / `5.03:1` | **严禁旋转 Spinner 图标与骨架屏流光**；容器预留确定高度确保 `CLS <= 0.01` |
| **正文超链接 `a`** | `color: var(--accent-indigo-ink)`；`text-decoration: underline 1px color-mix(in oklab, currentColor 45%, transparent)`；`text-underline-offset: 0.2em` | `9.81:1` / `8.55:1`（AAA） | `:lang(zh)` 强制声明 **`text-decoration-skip-ink: none`** 防止汉字底笔切碎下划线；悬停时下划线转为 `2px` 实色 `currentColor` |

### R2 作品级色彩变量契约（D11）

单篇装帧模板与作者自定义 CSS（归 `04`）必须使用以下 7 个作品级变量写色，不得绕过变量将整篇底色/字色写死为不适配夜间的硬编码色值（特殊声明 `light_only` / `custom_only` 除外）：

| 作品变量 | 默认映射令牌 | 用途 |
| --- | --- | --- |
| `--ws-paper` | `var(--bg-book-page)` | 作品画布底色 |
| `--ws-ink` | `var(--ink-primary)` | 作品主正文墨色 |
| `--ws-ink-soft` | `var(--ink-secondary)` | 副标题、引文、舞台提示墨色 |
| `--ws-muted` | `var(--ink-muted)` | 脚注标记、时间戳、辅助元数据 |
| `--ws-hair` | `var(--border-hair)` | 分割线、稿纸格线与框线 |
| `--ws-accent` | `var(--accent-vermilion-ink)` | 主强调文字、边框色与阅读进度线 |
| `--ws-accent-alt` | `var(--accent-indigo-ink)` | 次强调文字与链接色 |

如「现代馆藏卷宗体」的素笺底或科幻青瓷底，均通过对应预设类名在 `[data-theme="light"]` 与 `[data-theme="dark"]` 下分别重定义 `--ws-*` 实现，禁止叠加泛黄污渍滤镜。

### R3 开源自托管字体、中式标点归位与视觉定调样张（D08、D19、D29、D34）

全站建立在 5 款 SIL OFL 开源字体加 `system-ui` 之上，零商业授权依赖；**全站所有 WebFont `@font-face` 统一显式声明 `font-display: swap`**，保障首屏文本立即可读且不触发长时隐形文字闪烁（FOIT）。

#### 1. 中西标点归位子集 `PS-CJK-Punct`（D34）

为解决「西文在前」字体栈导致中文弯引号、破折号、省略号与间隔号落入 `Newsreader` 窄字形、以及跨字体文件导致相邻中文标点无法触发 OpenType 挤压的问题，`build-fonts.mjs` 从思源宋体、源流明体、霞鹜文楷中分别抽取标点子集，**码位覆盖原中西共用标点与中文全角标点全集**：
- 中西共用标点：`U+2018-2019` `‘’`、`U+201C-201D` `“”`、`U+2014` `—`、`U+2015` `―`、`U+2E3A` `⸺`、`U+2026` `…`、`U+00B7` `·`；
- 中文全角标点：`，。、；：？！《》「」『』（）【】`（`U+FF0C`、`U+3002`、`U+3001`、`U+FF1B`、`U+FF1A`、`U+FF1F`、`U+FF01`、`U+300A-300B`、`U+300C-300F`、`U+FF08-FF09`、`U+3010-3011`），确保连续标点（如 `。”`、`》，`、`（「`）全部落在同一字体文件内，正确触发 OpenType `chws` / `halt` 标点挤压。

产物生成 `PS-CJK-Punct-Body`（同时产出 **`400` 与 `600` 双字重子集**，防止 `<strong>` 内弯引号触发伪粗体或回退西文）、`PS-CJK-Punct-Display`（`400` / `500`）与 `PS-CJK-Punct-Kai`（`400`），且**子集化必须完整保留原字体的 OpenType `GSUB` 连字替换表与 `chws`/`halt`/`vhal`/`kern` 表**以确保连续双破折号 `——` 合字不断裂、相邻全角标点正确挤压：
- 中文默认语境 `:lang(zh)` 将对应 `PS-CJK-Punct-*` 置于栈首；
- 外文段落/行内片段 `:lang(en)` 与 `EditionNumeral` 显式移除该子集，保留 `Newsreader` 原生西文标点。

#### 2. 五级排印栈定义

1. **`--font-display-serif`（刊头、作品标题、目录主标题）**：
   - `:lang(zh)`：`'PS-CJK-Punct-Display', 'Newsreader', 'GenRyuMin', 'Source Han Serif SC', serif`
   - 展示标题固定轻至中字重（`400` / `500`）防笔画粘连，中文 `letter-spacing: 0.03em`；西文刊期大数字与外文斜体启用 `Newsreader` `opsz` 光学尺寸并设 `-0.015em` 紧凑字距。
   - 右对齐栏目眉题（如 `近期新作`）统一收编至字阶 **`13.6px (0.8rem)`**、`letter-spacing: 0.14em`、`color: var(--ink-muted)`。
2. **`--font-body-serif`（长篇小说、评议长卷、共读书页、书评）**：
   - `:lang(zh)`：`'PS-CJK-Punct-Body', 'Newsreader', 'Source Han Serif SC', serif`
   - 正文字重 `400`、加粗强调 `600`（严禁伪粗体）；桌面 `17px` / 移动 `16px`（内书正文容器由 `--book-font-size` 驱动，供 `[A-/A+]` 独立缩放），桌面与平板行距 `--lh: 1.92em`，`< 640px` 移动端收紧至 `--lh-mobile: 1.78em`；西文与行内数字启用 `font-feature-settings: "kern" 1, "liga" 1, "onum" 1`。
   - **中文细节排印（渐进增强）**：开启 `text-spacing-trim: trim-start`、`hanging-punctuation: allow-end` 与 `text-autospace: normal`；不支持的旧版浏览器平滑回退。
3. **`--font-marginalia`（作者原注、作品导语题记、正文 `blockquote` 引文块、共读便笺、提问箱信笺）**：
   - `:lang(zh)`：`'PS-CJK-Punct-Kai', 'Newsreader Italic', 'LXGW WenKai Screen', serif`
   - 外刊层字阶 `13.6px (0.8rem)`、行高 `1.75`；**内书正文容器内旁注与图注统一采用 `--font-marginalia-size: max(12.5px, 0.8em)`**，随 `--book-font-size` 等比缩放的同时锁定 `12.5px` 物理下限（防止 `[A-]` 缩至 `14px` 时霞鹜文楷细笔断裂发虚）；正文 `blockquote` 引文块采用整块左缩进 `2em`（窄屏 `1.5em`）+ 上下各空 `1 --lh`（废除博客式左侧粗灰竖条，D64）；拉丁字符定向映射至 **`Newsreader Italic`** 斜体 `@font-face`，与霞鹜文楷的手札书写意味自然呼应。
4. **`--font-mono`（序号、字数、时间戳、矩阵坐标、打字机模板）**：`'JetBrains Mono', ui-monospace, monospace`，强制 `font-variant-numeric: tabular-nums`。
5. **`--font-ui`（表单、排印按钮、索引签、高密度控制条、`≤ 12px` 密集图表标签）**：`system-ui, -apple-system, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "HarmonyOS Sans SC", "Microsoft YaHei UI", "Noto Sans CJK SC", sans-serif`（零网络下载纯系统无衬线栈，移除未自托管的 `Inter` 以消除本机安装差异带来的跨机字宽漂移，`letter-spacing: 0.02em`，D61）。

#### 3. 构建分片与 D29「视觉定调样张」关卡

- **`apps/web/scripts/build-fonts.mjs`**：
  - 使用 `cn-font-split` 切分全部 OFL 字体为带内容哈希的 WOFF2 `unicode-range` 分片输出至 `public/fonts/`，所有生成的 `@font-face` 统一声明 `font-display: swap`，同步产出三套扩展全角标点后的 `PS-CJK-Punct-*` 微子集（单文件 `< 15 KB`）；构建脚本**显式校验 `pyftsubset` 产物保留 `halt`、`vhal`、`chws`、`kern`（及破折号 `GSUB`）OpenType 表**，缺失任一表即阻断构建，保障中文标点挤压与字距微调生效；
  - 抽取常用汉字与馆藏标题/笔名字符集的静态单文件子集 `og-display-subset.ttf`（约 `1–1.5 MB`）供服务端 `/api/og`（Node 运行时）直接加载，并配合缺字回退字体兜底（D56）；
  - **首屏 `<link rel="preload">` 节制规则**：全站 `<head>` 严禁批量预加载全部分片，首屏预加载配额严格限定为 **3 个 WOFF2 请求**：**首片思源宋体（高频常用字片）、首片 `Newsreader` 拉丁体，以及 `< 15 KB` 的 `PS-CJK-Punct-Body-400.woff2`**（消除中文弯引号与全角标点晚于正文落盘导致的引号跳变 CLS），避免阻塞首屏关键渲染路径；
  - 为每款 WebFont 生成精确度量对齐回退 `@font-face`（`size-adjust`、`ascent-override`、`descent-override`）；
  - 结合 `10` 迁移语料输出 `font-coverage-report.json`。
- **P1 视觉定调样张人工签收（D29、D58–D65 升级）**：在展开业务页面批量开发前，先交付一页完整的视觉定调样张页，涵盖基础混排与 **9 项 V5.9 新增签收块**——① 暖昼/暖墨夜（含微暖墨与旧冷灰对照）× 外刊 3+9 骨架与内书开本留白；② 内书和纸纤维瓦片三档不透明度并排实机对照（昼 `0.04 / 0.06 / 0.08`、夜 `0.03 / 0.04 / 0.05`）敲定 `--washi-grain-opacity`；③ 外刊三级线制（`2px` 栏头线、`1px` 分组线、`WorkIndexRow` 半透明细线/SVG `stroke-dasharray="1 2"` 细点线 vs 短表无线对照）；④ `源流明体` + `思源宋体` + `PS-CJK-Punct` + `霞鹜文楷/Newsreader Italic` 混排及单篇错落扉页头、`cjk_indent`/`modern_block` 对比；⑤ `BrandMark` 墨印/朱印与 `3 --lh (98px)` 局部特写裁切铜版题饰（浑天仪、东亚鸮类）及首页 `640px/768px/1024px` 下三位馆藏数与 `clamp(96px, 12vw, 160px)` 题饰零碰撞验证；⑥ `1x / 2x` 屏下 `6px / 7px / 9px` 响应式 SVG 形符（含 `1.5px` 描边空心圆）与 `<Icon />` 方头尖角转译对照；⑦ 双阵营 `canglv_jiangzi` / `jiangzi_tenghuang` 在正常视觉与 Protan/Deutan 色弱滤镜下的辨识度；⑧ 交互状态色全集（`::selection`、`--hl-bg`、黑幕、禁用、`[ ✕ ]` 危险操作 vs `！` 错误、`✓` 成功、「正在取卷……」加载态、中文 `skip-ink: none` 链接）与四仪式动效 demo；⑨ `ProseFigure`（亮图自动 `data-bright`、暗图原貌、线稿 `data-paperize` 纸色化）与 OG「迷你排印封面」在 `1200×630` 及 `300px` 缩略图下的实测效果，经主创人工签收后再推进后续视图开发。

### R4 共享排印组件规格（D33、D35、D36、D60–D62、D64）

- **`SectionRule`（外刊 L1 栏头线与栏目眉题原语，D62）**：
  - 顶边 `2px solid var(--ink-primary)`，线上方固定留白 `3 --lh`，眉题（`13.6px`、`letter-spacing: 0.14em`、`color: var(--ink-muted)`）距线 `½ --lh`；`lg/xl` 3+9 非对称骨架下悬挂于左 3 栏顶沿或通栏统领双轨；**当栏头正下方紧邻 `ControlStrip` 时，自动省略本组件的 `2px` 墨线**，防止两条 `2px` 粗线叠压。
- **`WorkIndexRow`（纯排印细线标题行）**：
  - 高度收编为桌面端 **`1.5 --lh`（约 `49px`）**、移动端 **`1.75 --lh`（约 `54px`）**，遵循三级线制 L3：**长列表行间默认采用 `1px solid color-mix(in oklab, var(--border-hair) 55%, transparent)`（或统一 SVG `stroke-dasharray="1 2"` 细点线）低权重分隔线，当同一列表块总行数 `≤ 8` 行时自动隐藏行间线仅靠行距呼吸**（D62），零圆角零阴影；悬停底色转 `--bg-subtle`、**左侧浮现 `2px` 竖标（`2px solid var(--ink-primary)`）**且主标题 `120ms` 右移 `2px`。
  - **长列表阅读宽度与年度/届次分组**：3+9 非对称骨架页面中列表自然落于右 9 栏（净宽约 `880px`）；`/archive` 等全量宽表列表在桌面端收紧容器最大宽至 **`960px–1040px`**，并按年度或届次插入 L2 `1px solid var(--border-hair)` 细线分组标头。
  - **标准单层行与高密度双层变体（`variant="default | compact-2line"`，D57）**：
    - `default`（常规书目与归档）：`JetBrains Mono` 序号（`2.5em`）→ `<TrackGlyph />` 赛道形色符 → `display-serif` 主标题（紧随可选单句无剧透导语）→ 右对齐笔名、等宽净字数、`NEW` / `UPD` 朱砂虚线微戳（**强制使用 `--accent-vermilion-ink`**，严禁使用 `--accent-vermilion`）。
    - `compact-2line`（专用于 `05` 双阵营 BP 对决列表等含 ≥ 6 项信息元的密集场景及 `< 640px` 窄屏长标题）：固定双行结构不乱折——第一行排印序号、`<TrackGlyph />` / `<FactionGlyph />`、完整作品主标题与右侧微戳/赞成票主钮；第二行缩进对齐主标题左缘，以 `13px --ink-muted` 排印作者/阶段隐名码、等宽净字数、所属对战组与必写 BP Tag 微签。
- **`ControlStrip`（高密度业务页功能控制条，反「线框疲劳」原语，D57、D62）**：
  - 专用于 `/archive` 包含/排除筛选栏、`06` 评议板块筛选与冻结矩阵表头、`05` BP 词池抽屉顶栏等高密度交互控制区；
  - 统一采用 **`border-top: 2px solid var(--ink-primary); background-color: var(--bg-subtle); border-bottom: 1px solid var(--border-hair);`**（`0px` 直角、零阴影），在严守零卡片反目标的前提下清晰区分「操作控制区」与下方「纯白/和纸内容阅读区」；与上方栏目刊头衔接时独占唯一一条 `2px` 顶墨线。
- **`BookTitleBlock`（内书单篇左对齐错落扉页头原语，D64）**：
  - 置于浮动书页天头（`3 --lh`）之下，废除居中对称堆叠：顶置小号归属眉题（`13.6px --ink-muted`，含 `<TrackGlyph />`）→ 源流明体主标题（`33px–41.5px`，行高 `1.35`）→ 可选左缩进 `2em` 霞鹜文楷无剧透导语 → 细线署名与净字数/首发年月行 → 活动规则/BP 凭证收束为 `1px` 上下双横线「馆藏编目签」（零四方框），下留 `2 --lh` 起排正文首段。
- **`ProseFigure`（正文受控内嵌插图组件，智能暗色与线稿纸色化，D61）**：
  - 仅用于作品正文、词条与评议中作者显式插入的受控插图（区别于严禁出现在列表中的作品封面图）；
  - 水平对齐于中央 `40em` 正文版心（`max-width: 100%; height: auto; display: block; margin-block: var(--space-1)`），`0px` 直角，可选 `1px solid var(--border-hair)` 细边；
  - 图注（`<figcaption>`）使用 `--font-marginalia`、相对字阶 **`max(12.5px, 0.8em)`**、`color: var(--ink-muted)`，距图下沿 `½ --lh`；
  - **「夜 · 灯下墨纸」智能亮图柔化与线稿纸色化（D61）**：
    1. **上传期自动亮度判定**：图片入库经 `sharp` 重编码时同步调用 `stats()` 计算 Rec.709 平均亮度与四边 `4%` 边缘带高亮像素（`L > 0.92`）占比，满足**平均亮度 `≥ 0.70` 或边缘白底占比 `≥ 0.60`** 时写入 `01` `media_assets.is_bright = 1`，消毒保存正文时自动为对应 `<img>` 注入 `data-bright`；
    2. **精准按需降亮**：在 `html[data-theme="dark"]` 下，**仅对带 `data-bright`（或作者手动标注 `data-dim`）且未标注 `data-no-dim` 的图片施加 `filter: brightness(0.88) contrast(0.95)`** 柔和降亮，夜色摄影与深色原画默认 `100%` 原貌保留；
    3. **线稿纸色化（`data-paperize`）**：作者可在书桌编辑器对纯黑白地图、族谱或手绘线稿勾选「纸色化」写入 `data-paperize`——昼间施加 `mix-blend-mode: multiply` 融入清润和纸，夜间施加 `filter: invert(1) hue-rotate(180deg)` 配合 `mix-blend-mode: screen` 使白底化入 `#1F1D18` 灯下墨纸（注：此系作者主动针对线稿插图开启的混合模式，与 D36 禁止对页眉题饰用 `invert` 互不冲突；`.work-skin-canvas` 显式铺设 `background-color: var(--ws-paper)` 实底保障在 `isolation: isolate` 内混合生效）。
- **`TrackGlyph` 与 `FactionGlyph`**：整像素对齐响应式内联 SVG 形色双编码原语（`● ■ ○ ◆` 与 `▲ / ▼`，见 R1.2、R1.3）。
- **`Etching`**：矢量化局部特写铜版题饰掩膜组件（见 R5）。
- **`Icon`**：功能区方头尖角图标封装组件（覆写 `strokeLinecap="square"`, `strokeLinejoin="miter"`，外刊禁用，见 R5）。
- **`BrandMark`**：阴刻飞鸟圆印与横排字标组件（见 R7）。
- **`IndexTab`**：直角无框索引签组件（见 R8，全站替代「胶囊」）。
- **`Hairline`**：全站 `1px solid` / 半透明细线 / SVG `stroke-dasharray="1 2"` 细点线分隔原语。
- **`EditionNumeral`**：`Newsreader` 轻字重（`300`）大号刊期数字（正赛届次头 `96px+`，首页排印封面采用流体缩放 `clamp(88px, 14vw, 176px)` 防三位馆藏数碰撞右上 `clamp(96px, 12vw, 160px)` 题饰，不挂 `PS-CJK-Punct`）。
- **`Stamp`**：`0px` 直角微印章（如 `〔正典〕`、`〔演绎〕`、`◉ 决赛入围`、`UPDATE`；涉及 `< 24px` 朱砂文字者一律取 `--accent-vermilion-ink`），支持挂载盖印仪式。
- **`Fleuron`**：三款古典章节分隔尾花组件（西洋古典 `❧`、`⁂` 与东亚古典三连零 **`〇〇〇`**，统一由 `0.8em` 高度 `--ink-muted` 内联 SVG 渲染以消除跨字体缺字回退，外层 `<hr>` 承载分隔语义，上下各空 `1 --lh`，D60）。
- **`Colophon`**：实体书式出版奥付页脚（缀 `32px` 朱砂飞鸟圆印、创社年份、本届策划/评委致谢、馆藏篇数、RSS、导览入口与 `[ 返扉页 ]` 回 `/` 链接，D66）。

### R5 25 项核心美术资产、6 枚特活储备题饰与博物铜版管线（D20、D36–D38、D42、D58、D60、D65）

严禁作品列表出现封面图（正文受控内嵌插图须经 `ProseFigure` 排印规范约束，见 R4）；全站美术资产定为 **25 项核心资产 + 6 枚特活储备题饰**（取消外部音频与实时滤镜）：

| 类别 | 编号 | 清单与规格 |
| --- | --- | --- |
| A. 品牌标识与印章（4） | `AST-01`–`04` | `AST-01` 阴刻飞鸟圆印 `brand-mark.svg`（墨印/朱印双变体）；`AST-02` 品牌横排字标与多端图标套件（`favicon.svg` / `favicon.ico` / `apple-touch-icon.png`）；`AST-03` 正赛 `◉` 入围微墨章；`AST-04` 世界观 `〔正典〕/〔演绎〕` 微印 |
| B. 博物/天文铜版题饰（10 核心 + 6 储备） | `AST-05`–`14` 及 `AST-R1`–`R6` | 局部特写裁切 + 矢量化单路径 SVG 掩膜（`/etchings/*.svg`，单枚 **`≤ 20 KB`**；桌面/平板常规高度统一升至 **`3 --lh`〔约 `98px`〕**、`< 640px` 移动端保持 **`2 --lh`〔约 `57px`〕**，首页排印封面唯一允许 **`clamp(96px, 12vw, 160px)`**），母题见下表 |
| C. `1px` 内联 SVG 图解（8） | `AST-15`–`22` | `AST-15` 导览页空间平面案内图、`AST-16` 漫游页黄历曲尺框与索书卡框、`AST-17` 盲猜揭晓连线、`AST-18` 危机合约叙事方阵与曲线尺、`AST-19` 大航海海图语汇文学地图底图（等高线与经纬网）、`AST-20` 世界观弦月预告纹章、`AST-21` 提问箱邮票齿孔线框、`AST-22` 古典尾花集（`❧` / `⁂` / `〇〇〇` 内联 SVG） |
| D. 图标、纸纹与模板（3） | `AST-23`–`25` | `AST-23` `lucide-react` 方头尖角功能区图标封装 `<Icon />`（覆写 `square / miter`，`1x` 屏 `strokeWidth={1.5}` / `≥ 2dppx` 高分屏 `1.25`，**外刊层严禁使用**）；`AST-24` 预烘 `256×256` 无缝 AVIF 纸纤维灰度瓦片（`≤ 6 KB`，由 `--washi-grain-opacity` 驱动）；`AST-25` 动态 OG「迷你排印封面」模板（顶部 `4px` 主墨栏头线） |

#### 1. 10 枚核心题饰 + 6 枚储备题饰：东亚博物融合谱系（D37、D58）

保持单色线刻（铜版/石版）统一工艺，采选范围扩充至 **18–19 世纪博物学与天文仪器铜版/石版图谱（含西方出版的东亚题材博物图谱，如西博尔德《日本植物志 Flora Japonica》《日本动物志 Fauna Japonica》中轮廓线清晰的图版；来源严格限定：Met Open Access CC0、Biodiversity Heritage Library、Old Book Illustrations；仍不使用「书格」木刻与 Wikimedia 杂源）**：

| 编号 | 落位页面 / 用途 | 定案母题（P1 实采选定具体图版号） | 学科与地域谱系 |
| --- | --- | --- | --- |
| `AST-05` | 季刊首页（`/home` 默认与正赛封面）、`/powlshaw` | 浑天仪（局部刻度环特写） | 天文仪器 |
| `AST-06` | 奇幻赛道页眉 | **东亚古树 / 蕨类博物图版**（配月相） | 东亚植物博物 |
| `AST-07` | 科幻赛道页眉 | 星轨 / 太阳系仪（局部齿轮星轨特写） | 天文仪器 |
| `AST-08` | 冬季特活默认（`10–3` 月回退） | **东亚鸮类博物图谱**（如《日本动物志》鸮首特写） | 东亚动物博物 |
| `AST-09` | 夏季特活默认（`4–9` 月回退） | 航海罗盘（方位花特写） | 航海仪器 |
| `AST-10` | 共读书目（`/reading`） | **东亚植物标本压叶**（如《日本植物志》折枝图版） | 东亚植物博物 |
| `AST-11` | 讨论室（`/salon`） | 蒸馏器 / 烧瓶 | 实验仪器 |
| `AST-12` | 总归档（`/archive`） | 标本抽屉 | 博物收藏 |
| `AST-13` | 随机漫游（`/wander`） | 沙漏 | 计时仪器 |
| `AST-14` | `404` / `403` 异常页 | 星图中的迷失彗星 | 天文星图 |
| `AST-R1`–`R6` | 特活储备库（供 `05` `events.emblem_asset_key` 下拉选配，不计入 25 核心项） | 对应 6 色意象候选（**东亚题材 `≥ 3` 枚**）：`reserve-shiqing` 鹤/水鸟、`reserve-canglv` 古松球果/银杏、`reserve-jiangzi` 泡桐/紫藤花序、`reserve-tenghuang` 黄铜日晷/显微镜、`reserve-tuorong` 矿物晶簇、`reserve-zheshi` 地质岩层剖面 | 东亚与古典博物储备 |

#### 2. 局部特写裁切与矢量化掩膜管线（`apps/web/scripts/etching-process.mjs`，D36、D58）

```text
公版铜版/石版原图 + etchings.manifest.json（逐枚定义高辨识度局部特写裁切框 cropBox）
  → sharp 局部特写裁切、去白边、自适应二值化（强制校验目标 3 --lh [98px] / 1x 标准屏下相邻线条最小净线距 ≥ 1.5px 且最细线宽 ≥ 0.75dppx，线距不足或排线粘连直接阻断构建）
  → potrace 单路径矢量化 → SVGO 压缩（单枚 ≤ 20 KB）→ 输出带内容指纹的 public/etchings/<name>.<hash>.svg 与静态清单映射
```

- 前端统一封装 `<Etching name="armillary" />`，通过构建期生成的指纹映射加载 `mask-image: url(/etchings/armillary.<hash>.svg); mask-size: contain; background-color: currentColor` 着色（确保满足一年 `immutable` 缓存安全前提）：**彻底删除 `filter: invert(0.88) hue-rotate(180deg)` 滤镜方案**，昼夜切换自动跟随文本色令牌。
- 着色纪律：常规页眉取 `--ink-secondary`；扉页特例取 `--accent-vermilion`；特活微站与特活首页封面取 `--ev-accent`。
- `apps/web/assets/CREDITS.md` 必须逐枚登记全部 **16 枚题饰（10 核心 + 6 储备）**：**原图谱书名、图版号、局部裁切说明、来源 URL 与 CC0/公版授权依据**。
- **零 AI 生成图红线与构建期核验（D56、D58）**：仓库 `apps/web/assets/` 与 `public/` 严禁混入任何 AI 生成插画、纹理或位图；CI 脚本强制核验 `public/etchings/*`（含储备库）全部与 `CREDITS.md` 公版台账及 `etchings.manifest.json` 一一对应、其余品牌与图解资产均为人工/代码绘制矢量或程序化噪声瓦片（`AST-24`）。

#### 3. 全部 25 项核心资产 + 6 枚储备题饰挂载表（D56、D58、D60、D65）

补齐全部核心与储备资产的明确挂载路由与组件，确保零悬空资产：

| 资产编号 | 资产名称 | 挂载组件 | 挂载页面 / 路由 |
| --- | --- | --- | --- |
| `AST-01` | 阴刻飞鸟圆印 `brand-mark.svg` | `<BrandMark />`、`Colophon` | 全站报头（固定 `24px`）、页脚奥付（`32px`）、`/404`、`/403`、`/api/og`（`48px`）、合订本扉页 |
| `AST-02` | 横排字标与多端图标套件 | `<BrandMark />`、`<head>` 图标声明 | 全站报头、浏览器标签页、iOS 主屏快捷方式 |
| `AST-03` | 正赛 `◉` 入围微墨章 | `<Stamp variant="finalist" />` | `/powlshaw/[edition]`、`/events/[slug]`、`/events/[slug]/reviews` |
| `AST-04` | 世界观 `〔正典〕/〔演绎〕` 微印 | `<Stamp variant="canon \| apocrypha" />` | `/lore/[universe]`、`/lore/[universe]/[entrySlug]` |
| `AST-05` | 浑天仪局部特写题饰 | `<Etching name="armillary" />` | `/home`（默认与正赛排印封面，`clamp(96px, 12vw, 160px)`）、`/powlshaw`（`3 --lh`） |
| `AST-06` | 东亚古树/蕨类（配月相）题饰 | `<Etching name="fern-moon" />` | `/powlshaw/[edition]`（奇幻赛道分区页眉）、`/archive?include_track=fantasy` |
| `AST-07` | 星轨/太阳系仪局部特写题饰 | `<Etching name="orrery" />` | `/powlshaw/[edition]`（科幻赛道分区页眉）、`/archive?include_track=scifi` |
| `AST-08` | 东亚鸮类博物图谱题饰 | `<Etching name="owl" />` | `/events/[slug]`（`10–3` 月冬季特活默认页眉与首页冬活封面） |
| `AST-09` | 航海罗盘方位花题饰 | `<Etching name="compass" />` | `/events/[slug]`（`4–9` 月夏季特活默认页眉与首页夏活封面） |
| `AST-10` | 东亚植物标本压叶题饰 | `<Etching name="herbarium" />` | `/reading`、`/reading/[slug]` |
| `AST-11` | 蒸馏器/烧瓶铜版题饰 | `<Etching name="alembic" />` | `/salon` |
| `AST-12` | 标本抽屉铜版题饰 | `<Etching name="cabinet" />` | `/archive` |
| `AST-13` | 沙漏铜版题饰 | `<Etching name="hourglass" />` | `/wander` |
| `AST-14` | 星图迷失彗星铜版题饰 | `<Etching name="comet" />` | `/not-found`（404 异常页）、`/_forbidden`（403 异常页） |
| `AST-R1`–`R6` | 6 枚特活储备题饰（`reserve-*`） | `<Etching name="reserve-*" />` | `/events/[slug]` 与 `/home` 特活封面（经 `05` `events.emblem_asset_key` 枚举下拉选配） |
| `AST-15` | 空间平面案内图（`1px` SVG） | `<SiteFloorplan />` | `/about` |
| `AST-16` | 黄历曲尺框与索书卡框（`1px` SVG） | `<AlmanacFrame />`、`<CallSlipCard />` | `/wander` |
| `AST-17` | 盲猜揭晓贝塞尔连线（`1px` SVG） | `<GuessLinkBoard />` | `/events/[slug]`（盲猜类特活交互面板，二期插拔） |
| `AST-18` | 危机合约叙事方阵与曲线尺（`1px` SVG） | `<ContractMatrix />` | `/events/[slug]`（危机合约/转生类特活构筑面板） |
| `AST-19` | 大航海海图语汇文学地图底图（`1px` SVG） | `<LiteraryMapCanvas />` | `/events/[slug]`（文学地图特活，二期插拔）、`/lore/[universe]`（世界观地理轴，二期插拔） |
| `AST-20` | 世界观弦月预告纹章（`1px` SVG） | `<LoreCrescentTeaser />` | `/_lore-teaser`（世界观灰测态非白名单预告扉页） |
| `AST-21` | 提问箱邮票齿孔线框（`1px` SVG） | `<AskboxStampCard />` | `/events/[slug]`（创作谈提问箱区）、`/authors/[slug]`（个人提问箱） |
| `AST-22` | 古典尾花集（`❧` / `⁂` / `〇〇〇` 内联 SVG） | `<Fleuron />` | `/works/[slug]`、`/reading/[slug]/[chapter]`、`/lore/[universe]/[entrySlug]`（章节分隔） |
| `AST-23` | `lucide-react` 方头尖角图标封装 | `<Icon />`（`square / miter`，`1x: 1.5 / 2x: 1.25`） | **仅限内书功能区**：沉浸阅读眉栏、`/desk/*` 书桌编辑器工具栏、`/inbox`（**外刊层报头与列表严禁使用图标**） |
| `AST-24` | 预烘 `256×256` 无缝 AVIF 纸纤维灰度瓦片 | 内书画布背景类 `.ps-washi-frame` | `/works/[slug]`、`/reading/[slug]/[chapter]`、`/authors/[slug]`、`/lore/*`、`/desk/*`、`/inbox` |
| `AST-25` | 动态 OG「迷你排印封面」模板 | `/api/og` Node 运行时渲染器 | 全站页面 `og:image`（`/`、`/home`、`/works/[slug]`、`/events/[slug]`、`/authors/[slug]` 等） |

### R6 布局稳定性、沉浸阅读报头、四仪式动效与跨浏览器兼容（D26、D41、D45、D66）

- **零跳动结构锁、路由组隔离与全站锚点防遮挡**：全局声明 `html { scrollbar-gutter: stable; }`；通过 Next.js App Router `(prologue)`、`(editorial)` 与 `(book)` 三个独立布局组隔离门廊、外刊与内书壳层占位高度（页面生命周期内文档流占位永不改变，跨页点击导航与滚读收起全程 **`CLS <= 0.01`**）；全站锚点目标按当前壳层变量声明动态 **`scroll-margin-top: calc(var(--shell-total-h) + 12px)`**（外刊 `104px`、键鼠桌面内书 `110px`、触控平板内书 `120px`、移动端单栏内书 `60px`），防止章节目录、脚注回跳与评议段号锚被固定报头遮挡（D56、D57）；所有图片、`<Etching />` 与 SVG 显式声明宽高或 `aspect-ratio`。
- **沉浸阅读报头、外刊报头减负与触控精度分流壳层（D45、D57、D63）**：
  - **外刊层 `app/(editorial)`**：`28px` 刊期状态眉栏 + `64px` 主报头（`92px`）全程固定常驻。`28px` 眉栏左置当期焦点活动直达链（休赛期印创社纪年与馆藏总篇数）、右收纳低频 `[ 漫游 ] · [ 昼/夜 ]`；`64px` 主报头左置 `BrandMark`（点击默认回 `/home` 季刊首页，移除主频道冗余「首页」文字；页脚奥付保留 `[ 返扉页 ]` 回 `/`），桌面 `≥ 1024px` 中部舒朗排印 5–6 个主频道、右侧仅留高频 `[ 检索 ⌘K ] · [ 信箱 ] · [ 书桌 ]`（严禁挂图标）；`< 1024px` 平板与移动端外刊页主栏自动将频道与低频工具收折入右侧纯排印 `[ 目录 ]` 纸面抽屉（主栏仅留 `BrandMark · [ ⌘K ] · [ 目录 ]`，热区 `≥ 44×44px`）。
  - **沉浸内书页 `app/(book)`**（`/works/[slug]`、`/reading/[slug]/[chapter]`、`/lore/[universe]/[entrySlug]`）：
    - **桌面与平板端（`≥ 640px`，按输入精度分流）**：顶部阅读眉栏切换为实色不透明 **`.ps-system-ui` 护眼阅读控制条**（`top: 0; z-index: 102`，背景 `var(--bg-washi-frame)` 防透字，底沿紧贴 `1px --ws-accent` 进度线），其高度由 `@media (pointer: fine)` 设为 **`34px`**（文档流占位 `34px + 64px = 98px`），由 `@media (pointer: coarse)`（覆盖 iPad 与触控平板）设为 **`44px`**（原生满足 `44×44px` 无障碍触控热区，文档流占位 `44px + 64px = 108px`）；左侧：`[← 返回]` + 篇/章/词条微标；右侧：`[标准纸本]`、登录成员 `[气泡/共读模式]`、`[防剧透锁]`、`[A-/A+]`、`[昼/夜]`，`64px` 主报头紧随其下（`z-index: 101`）。
    - **移动端（`< 640px`，单栏沉浸报头合并）**：首屏直接合并为 **`48px` 单栏 `.ps-system-ui` 沉浸报头**（文档流占位仅 `48px`，较旧双栏壳释放 `60px` 首屏正文空间；所有触控热区 `≥ 44×44px`），栏内仅保留 **`[← 返回]` · 单行截断篇/章名 · `[标准纸本]` · `[⋯ 工具与导航]`**（`< 400px` 极窄视口自动简写为 `[←]` 与 `[纸本]` 并保留完整 `aria-label`），气泡/共读模式、防剧透锁、`[A-/A+]`、昼/夜切换及全站频道导航统一收进 `[⋯]` 底部抽屉。
  - **滚动上收行为**：向下滚动超过一屏（`100vh`）后，仅通过 `transform` 平滑收起（不改变文档流占位，零 CLS）：
    - **键鼠桌面端（`≥ 1024px` 且 `pointer: fine`）**：`64px` 主报头执行 `transform` 完全退至视口外隐藏，**`34px` `.ps-system-ui` 实色阅读眉栏（`z-index: 102`）与 `1px` 进度线常驻视口顶端**，确保「切换标准纸本视图」防篡改逃生钮始终可见可点（满足 `04` 安全门禁）；
    - **移动与触控平板端（`< 640px` 或 `pointer: coarse`）**：顶栏整组平滑上收隐藏，视口顶端留 `1px` `--ws-accent` 阅读进度线；**彻底废除“轻触视口顶端恢复”**（防止误触发 iOS Safari 系统状态栏一键回顶手势），改为**向上回滑 `≥ 48px` 或轻触底边安全区**即可滑出恢复报头；同时收起态下于底边安全区上方保留可触控的极简 `.ps-system-ui` **`[标准纸本]` 常驻逃生角标**（满足 `04` 防篡改安全门禁）。
    - **强制展开守卫**：任一 `[popover]` 弹层、阅读工具抽屉或共读便笺处于打开态时暂停自动上收；键盘 `Tab` 焦点进入报头内任意控件时立即强制完整展开。
- **动效纪律：静默为底 + 四个仪式时刻（3 项事件单次仪式 ①–③ + 1 项门廊过渡仪式 ④，D41、D66）**：
  - **日常动效**：仅允许 `180ms` 路由纸面淡入过渡与 `120ms` 悬停 `2px` 位移，统一缓动曲线 `cubic-bezier(0.2, 0, 0, 1)`。
  - **仪式 ① 盖印（`320ms`）**：作品确认入围、词条晋升正典、作者本人首次成功交稿回执时，印章自 `scale(1.08)` 落定至 `1`，不透明度 `0 → 1` 且墨色由浅渗深。
  - **仪式 ② 揭面（`480ms`，多篇错峰 `40ms`）**：阵营对决或阶段隐名揭晓时，覆盖真实笔名的墨条以 `clip-path` 自左向右退墨显影。
  - **仪式 ③ 翻牌（每位 `240ms`）**：阵营总分入账时，`tabular-nums` 等宽数字从个位到高位依次错峰滚动落定。
  - **仪式 ④ 飞鸟归位（`360ms–380ms`，D66）**：仅在用户从门廊扉页 `/` 主动点击双分支按钮进入 `/home` 或 `/wander` 时触发。优先借助 Next.js 16.4 / React 19.3 官方 `<ViewTransition name="ps-brand-seal">` / `<ViewTransition name="ps-brand-wordmark">` + `<Link transitionTypes={['bird-return']}>`（若走原生 `document.startViewTransition()` 包装器，必须以 `Promise + useLayoutEffect(pathname)` 桥接 `router.push()` 异步渲染、预热 `router.prefetch('/home')` 并严禁同页隐藏 DOM 持有同名 `view-transition-name`），对应目标页报头左上角 `24px` 飞鸟印与字标；触发后门廊副题、按钮与底部微标 `180ms` 淡出，品牌印记与字标在 `360ms–380ms cubic-bezier(0.2, 0, 0, 1)` 平滑缩放位移归位至报头，目标页内容轻柔浮现（不走 `localStorage` 单次限制；不支持 View Transitions 或 `prefers-reduced-motion: reduce` 时瞬时静默切换）。
  - **归档静默边界与单次记忆**：前三项事件仪式（①–③）仅在**当期新事件窗口**触发（本人首次交稿即时回执、处于 `talk` 结算期或揭面/加冕后 `7` 天内的活跃页面、以及用户在 `archived` 页面主动点击 `[单机试玩揭晓]` 时），并按业务对象 ID 记入 `localStorage` 确保同一对象只播放一次、刷新不重播；历年 `archived` 历史档案默认直接静默渲染终态。仪式 ④「飞鸟归位」每次从 `/` 主动点击双分支入站均可触发。
  - **无障碍与禁令**：`prefers-reduced-motion: reduce` 开启时全部动效降为瞬时显示终态；除上述清单外，**严禁视差滚动、滚动触发入场动画、长时闪烁框与骨架屏流光**。
- **视图过渡与 `<Activity>` 状态清理（对齐 `next@16.4.5+` / `react@19.3+`，D26、D66）**：全站日常 `180ms` 路由纸面淡入与门廊「飞鸟归位」过渡**统一优先采用 Next.js 16.4 / React 19.3 原生 `<ViewTransition>`**（降级包装器仅在不支持环境或必须手动桥接时以 `Promise + useLayoutEffect(pathname)` 包裹 `document.startViewTransition()`，严禁同页隐藏 DOM 持有同名 `view-transition-name`），参与过渡标题声明 `width: fit-content`；针对 Next.js 16 `cacheComponents` 通过 React `<Activity mode="hidden">` 保留已离开 DOM 的机制，在路由变更与 `Activity` 隐藏清理 Hook 中显式调用 `hidePopover()` 收起残留浮层，并将焦点程序化移交至新视图主标题（`tabindex="-1"`）。
- **点击型弹层 `[popover="auto"]` 与 CSS Anchor Positioning**：使用 `position-area: block-end span-inline-end` 与 `position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline`；**必须将 `[popover] { inset: auto; margin: 0; }` 包裹在 `@supports (position-area: block-end)` 内**，不支持浏览器降级为贴边或底部轻抽屉；触发按钮仅用 `popovertarget`，禁止附带 `aria-haspopup` 或 `role="menu"`。
- **基线兼容悬停预览卡**：双链词条与评议引述预览采用 `aria-describedby="preview-id"` + 悬停/焦点滞留 `150ms` 弹出的 `role="tooltip"` 浮层（`Esc` 关闭且不夺焦点），优先 `@supports (position-area: block-end)` 锚定，降级为视口钳制的 `position: fixed` 偏移。

### R7 品牌标识规范 `<BrandMark />`（D38）

以现有 `apps/web/public/apple-touch-icon.png`（实心圆内阴刻飞鸟）为唯一图形蓝本，**原「断墨朱砂圆印」与汉印方印方案作废**：

1. **单路径矢量重绘（`brand-mark.svg`）**：完整保留原稿飞鸟展翼姿态与圆内负空间比例，清除位图外圈灰边与锯齿，输出纯单路径 SVG 并通过 `currentColor` 着色。**负形铁律**：无论昼夜，墨印必须保持「实心圆面 + 镂空阴刻飞鸟」的负形关系——夜间墨印以米白 `--ink-primary`（`#ECE6D9`）填充实心圆面、飞鸟镂空透出深色底纸，**严禁反转为空心圆环 + 实心鸟**。
2. **全局报头双件组合**：左侧固定 **`24px`** 飞鸟圆印（对齐 R0 品牌印章 `24px/32px/48px` 物理硬锁），间隔 `½ --lh`（`space-h`），右侧横排字标「破晓 PowlShaw」——中文「破晓」用源流明体精调字距，西文「PowlShaw」用 `Newsreader` 小型大写（`font-variant-caps: all-small-caps; letter-spacing: 0.06em`）。
3. **`<BrandMark variant="ink | vermilion" />` 用色纪律**：
   - `ink`（`--ink-primary`）：全局报头日常态（鼠标悬停时 **`120ms`** 微转朱砂 `--accent-vermilion`，对齐 D41 日常交互时长基准）、`404` / `403` 异常页；
   - `vermilion`（`--accent-vermilion`）：文末出版奥付（`32px`）、动态 OG 分享图角印（`48px`）、合订本扉页、盖印仪式。
4. **多端衍生资产规格（`AST-02`）**：
   - `favicon.svg`：内嵌 `@media (prefers-color-scheme: dark)` 自动切换暖黑/米白实心圆印，确保 `16×16px` 下飞鸟翼尖清晰可辨；
   - `favicon.ico`：打包 `16 / 32 / 48` 多尺寸兜底；
   - `apple-touch-icon.png`：`180×180px`，外围留出 `10%`（`18px`）`#FAF8F4` 清润和纸安全边；
   - OG 角印（`48px`）与奥付印（`32px`）：四周强制保留 `½ --lh` 净空安全区。

### R8 排印式控件语言与统一焦点环（D40）

全站废除圆角按钮与「筛选胶囊」视觉及命名，统一采用 `0px` 直角排印式三级控件体系：

| 控件类型 | 视觉规范 | 悬停 / 激活 / 选中态 |
| --- | --- | --- |
| **门廊双线套框按钮（`GateFrameButton`）** | 仅用于 `/` 门廊双分支入口（D66）：`0px` 直角、`min-width: 196px; min-height: 46px`，由横纵两条 `1px` 细线错位 `6px × 5px` 叠印而成（主分支取 `--ink-primary`，次分支降一阶取 `--border-control`），前导菱标 `❖` | 悬停 `220ms cubic-bezier(0.2, 0, 0, 1)` 双线向内收拢对齐为单框、底转 `--bg-subtle`、`❖` 旋转 `45°` 并微转 `--accent-vermilion`；聚焦显松烟焦点环；激活转主墨反白 |
| **主操作按钮** | `1px solid var(--ink-primary)` 直角框，`--font-ui` 字阶 `13.6px` | 悬停 `120ms` 转实心 `--ink-primary` 墨底、文字反白为 `--bg-editorial` |
| **次操作动作** | 无框方括号文字链（如 `[ 再抽一张 ]`、`[ 标准纸本 ]`） | 悬停浮现 `1px` 底边下划线，`text-underline-offset: 0.2em` |
| **危险操作** | **`--ink-primary` 主墨文字**配 **`[ ✕ ... ]`** 前导符与方括号（如 `[ ✕ 撤回草稿 ]`，去朱砂化，D59） | 同次操作浮现 `1px` 底边下划线，点击必须弹出二次确认框 |
| **禁用态控件** | 文字 `var(--ink-muted)`，底线/边框 `1px dashed var(--border-control)`，`cursor: not-allowed` | 禁止施加全局 `opacity < 1` 糊化纸墨层次（D59） |
| **校验错误 / 成功提示** | 错误：`--accent-vermilion-ink` 文字 + 全角 **`！`** 前导符；成功：`--ink-primary` 文字 + **`✓`** 前导符 | 与 `[ ✕ ]` 危险操作形色正交消歧；**严禁使用绿色成功态**（D59） |
| **索引签（`IndexTab`）** | 原各模块「胶囊」统一改称**索引签**：直角、无外框，默认文字 `--ink-muted`；移动端内置 `min-height: 44px` 透明触控热区 | 选中态文字转 `--ink-primary`，底沿加 `2px solid var(--ink-primary)` 墨线 |
| **文本输入框** | 透明底、去除四周边框，默认底线使用 **`1px solid var(--border-control)`**（满足 WCAG 2.1 SC 1.4.11 ≥ `3:1` 非文本对比度，D56） | `:focus` 时底线加粗为 `2px solid var(--ink-primary)` |
| **键盘焦点环** | `outline: 2px solid var(--accent-indigo); outline-offset: 2px` | 全站所有可聚焦元素统一规范，仅在 `:focus-visible` 时显现 |

> 触控设备无障碍热区规范（D57）：通过 `@media (pointer: coarse)` 将 `≥ 640px` 触控平板（iPad 等）阅读眉栏统一提升至 **`44px`**，`< 640px` 移动端内书路由合并为 **`48px` 单栏沉浸报头**；全部 `IndexTab` 索引签、顶栏主控按钮与书房点格子交互项须通过透明内边距或交互热区容器保证 **`min-height: 44px`**（方格项为 `44×44px`）可触控面积，同时保持原有视觉排印比例不变。

### R9 高密度可视化「制图师图法」（D44）

面向 `05` 文学地图、沙盒场景树、盲猜贝塞尔连线板、阵营 BP 展板及 `06`/`07` 矩阵的高密度图表规范：

| 构成要素 | 制图规则 |
| --- | --- |
| **线条层级** | 仅用 `1px` / `0.5px` 墨线（**`0.5px` SVG 细墨线严格限定于 `@media (min-resolution: 2dppx)` 高分屏启用，`1x` 标准屏统一回退为 `1px` + `opacity: 0.65`**，避免发虚或亚像素截断）；三档语义线型：实线 = 确定主关系，虚线 `stroke-dasharray="4 3"` = 推测/待定连线，点线 `1 2` = 跨文本引述 |
| **低饱和面积色** | 允许使用，但须同时满足：① 强调色平涂不透明度 `≤ 12%`；② 同一视图最多出现 `2` 个色相；③ 严禁线性/径向渐变与投影；④ 面积色仅表达阵营或地理区域归属，**绝不编码数值大小** |
| **无障碍纹理层** | 打印模式或开启色弱辅助时，面积归属区可一键叠印或切换为 `45°` 斜线与稀疏网点底纹 |
| **数值与密集标签** | 数值固定 `JetBrains Mono` + `tabular-nums`；字号 **`≤ 12px`** 的密集节点标签禁用宋体（防细横画糊连），改用 `--font-ui`（`system-ui` `500` 字重、`letter-spacing: 0.01em`），`13.6px` 及以上恢复思源宋体 |
| **文学地图底图** | `AST-19` 采用大航海时代海图的等高线、海岸排线与经纬网语汇（与 18–19 世纪博物铜版题饰同族），地标名用源流明体 |
| **悬停与选中态** | 仅通过线宽加粗（`1px → 2px`）与墨色加深表达，严禁悬停放大节点改变几何布局 |

## 5. 数据

本模块不拥有数据库表。尺度、昼夜令牌、赛道色与特活色库以 CSS 变量形式定义于 `apps/web/src/app/tokens.css`；`font-coverage-report.json` 与 `apps/web/assets/CREDITS.md` 为构建期与仓库台账文件。

## 6. 权限、缓存与 SEO

- `/fonts/*`、`/etchings/*` 与 `/textures/*` 为全网公开只读静态资源，响应头统一注入 `Cache-Control: public, max-age=31536000, immutable`（`01`）。
- 作品内部 `--ws-*` 覆盖规则由 `04` CSS 沙盒编译输出，严禁修改 `:root` 全局令牌或污染 `.ps-system-ui` 护眼阅读眉栏。

## 7. 边界情况

1. **生僻字缺失**：`GenRyuMin` 与 `Source Han Serif SC` 未收录的罕见古字/自造字由系统衬线回退渲染，`font-coverage-report.json` 输出缺字清单。
2. **关闭 JavaScript 时的主题、报头与弹层**：SSR 输出 `<html>` 不写死 `data-theme="light"`，由 `:root` 昼间默认与 `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }` 原生响应系统暗色，报头保持展开态不隐藏，原生 `[popover="auto"]` 无需 JS 即可开合基础面板。
3. **密集铜版画在小尺寸或低分屏糊连发虚**：`etching-process.mjs` 基于 `etchings.manifest.json` 先执行高辨识度局部特写裁切，并在目标 `3 --lh`（约 `98px`）高度、`1x` 标准屏下强制校验相邻线条最小净线距 `≥ 1.5px` 且最细线宽 `≥ 0.75dppx`，不达标直接阻断构建（D58）。

## 8. 验收标准

- [ ] CI `culori` 对比度与色差脚本全量校验暖昼、暖墨夜（含叠印瓦片最深纹像素后的层间差 `washi ↔ book ≥ 1.20:1`、`--border-control` 实算最低 `3.13:1` / `3.41:1` 非文本对比度、夜间 `--accent-vermilion` `#E07B70 ≥ 5.0:1`）、4 种赛道形色符、6 组特活双令牌色库（图形核 `--ev-accent` 与文本墨 `--ev-accent-ink ≥ 5.5:1`）及交互状态派生色表（`--sel-bg ≥ 9.20:1`、`--hl-bg ≥ 8.04:1`）零违规；双阵营预设互补对（`canglv_jiangzi`、`jiangzi_tenghuang`）通过与有色实心主赛道（`● / ■`）OKLab `ΔE ≥ 0.07`、双色自身正常 `ΔE ≥ 0.14` 及 Protan/Deutan 色弱模拟 `ΔE ≥ 0.06` 门禁；危险操作使用 `--ink-primary` `[ ✕ ... ]`、表单错误使用 `--accent-vermilion-ink` `！`、成功提示无绿色。
- [ ] `build-fonts.mjs` 成功产出 WOFF2 分片（全站统一 `font-display: swap`）、扩展全角标点后的三套 `PS-CJK-Punct-*` 标点子集（单文件 `< 15 KB`）、`og-display-subset.ttf` 与 `font-coverage-report.json`；`--font-ui` 为零网络请求的纯系统栈（不含 `Inter`）；抽样 50 篇历史稿确认 `:lang(zh)` 下 `“”—…·` 及 `，。、；：？！《》「」『』（）【】` 全部落入 `PS-CJK-Punct` 且连续标点正确触发 `chws`/`halt` 挤压，`:lang(zh)` 正文超链接声明 `text-decoration-skip-ink: none`；P1「视觉定调样张」全部 9 项新增签收块经主创实机签收（D29、D58–D65）。
- [ ] `/etchings/*.svg`（10 核心 + 6 储备共 16 枚）单枚体积均 `≤ 20 KB` 且通过 `1x` 屏 `3 --lh` 目标高度下最小净线距 `≥ 1.5px` 门禁；代码库题饰零 `filter: invert`、全站零 `feTurbulence` 且**零 AI 生成图片残留**；`apps/web/assets/CREDITS.md` 完整记录全部 16 枚题饰（含东亚博物图谱 `AST-06/08/10` 及 `≥ 3` 枚东亚储备题饰）的原图谱书名、图版号、局部裁切说明与公版依据；`<Icon />` 覆写方头尖角（`square / miter`）且外刊层报头与列表零图标渲染；`<Fleuron />` 三款（`❧ / ⁂ / 〇〇〇`）均为内联 SVG。
- [ ] `favicon.svg` 在 `16×16px` 昼夜模式下飞鸟翼尖清晰可辨且保持实心圆阴刻负形；报头墨印固定 `24px`、悬停 `120ms` 微转朱砂；`apple-touch-icon.png` 外围安全边 `≥ 10%`。
- [ ] Playwright 在 `sm / md / lg / xl` 四断点实测跨路由跳转及内书层滚动报头上收/展开前后 `CLS <= 0.01`：**在 `1280px` 宽桌面视口下连点 `[A+]` 将正文字号放大至 `21px`，断言 `scrollWidth <= clientWidth`（三栏 `13.5rem + 720px [含 1.5rem 自适应书口] + 15.5rem` 完整展开且零水平溢出）**；`[A-]` 最小档（`14px`）下旁注计算字号 `≥ 12.5px`；首页桌面端排印封面满足 `min-height: clamp(420px, 62vh, 640px)` 且在 `640px / 768px / 1024px` 下休赛期 3 位馆藏数与右上 `clamp(96px, 12vw, 160px)` 题饰零重叠；`< 1024px` 外刊页主报头正确收折为 `[ 目录 ]` 纸面抽屉；`< 640px` 移动端内书首屏合并为 `48px` 单栏沉浸报头且 `[标准纸本]` 逃生角标常驻可达。
- [ ] Firefox / Safari / Chrome 三端核验：弹层、便笺与预览卡不卡死在 `(0, 0)`；开启 `prefers-reduced-motion: reduce` 后四项仪式动效（含 `/` → `/home`「飞鸟归位」）与黑幕显影均为瞬时终态，且访问 `archived` 历史活动页时零自动仪式动画触发；点击 `[A-/A+]` 仅驱动内书 `--book-font-size` 并使局部副标题/旁注等比缩放。
- [ ] 外刊长卷在 `lg/xl` 正确呈现「3+9 非对称骨架」与三级线制（`ControlStrip` 紧接刊头时无双 `2px` 叠线，`WorkIndexRow` 长表 `1px solid color-mix(in oklab, var(--border-hair) 55%, transparent)` 或统一 SVG `stroke-dasharray="1 2"` 细线、`≤ 8` 行短表无线，零封面图、零圆角卡片阴影）；`<TrackGlyph />` 与 `<FactionGlyph />` 均为整像素对齐内联 SVG（`○` 描边 `1.5px`）；正文 `ProseFigure` 在「夜 · 灯下墨纸」下**仅对 `data-bright`（或 `data-dim`）图片应用 `brightness(0.88) contrast(0.95)`**，暗图保持原貌，`data-paperize` 线稿昼夜正确纸色化。

## 9. 相对 V4 / V5.5 的变更

1. **确立当代东亚独立文学季刊北极星与统一尺度（D31、D35）**：新增 R0 尺度与双轨网格体系（`1em` 栅格、`1.92em` 行距基线、1.25 字阶、外刊 12 栏、内书 `40em` 版心与统一三栏令牌）。
2. **同源暖昼/暖墨夜、形色双编码与特活色库（D32、D33、D39）**：夜间升级为「夜 · 灯下墨纸」，昼间墨色同步微暖化并统一暖灰细线；赛道改为 `TrackGlyph` 形色双编码；新增 6 色特活传统色库 `--ev-accent`。
3. **中式标点归位与旁注斜体搭配（D34）**：新增 `PS-CJK-Punct` 标点子集解决西文引号窄缩问题，`--font-marginalia` 西文定向搭配 `Newsreader Italic`；D29 升级为完整「视觉定调样张」关卡。
4. **飞鸟品牌印、矢量化博物题饰与预烘纸纹（D36、D37、D38、D42）**：基于现有阴刻飞鸟图标重绘 `BrandMark`（废除断墨圆印与汉印）；10 枚题饰收束为 18–19 世纪博物/天文铜版并改为 `potrace` 矢量掩膜（废除 `filter: invert`）；内书外框纸纹改为预烘无缝 AVIF 瓦片（废除实时 `feTurbulence`）。
5. **排印控件、制图师图法、沉浸报头与克制三仪式（D40、D41、D44、D45）**：新增 R8 直角排印控件与 `IndexTab`（全规格废除「胶囊」）、R9 制图师图法、内书 `28px` 阅读眉栏就地合并与滚动上收，以及受当期窗口约束的盖印/揭面/翻牌三仪式。
6. **V5.6 无障碍对比度、字体子集表校验、资产全挂载与锚点防遮挡（D56）**：
   - 新增 `--border-control` 作为文本输入框默认底线，明确 `--border-hair` 仅作装饰分隔线；移动端沉浸眉栏与 `IndexTab` 补足 `min-height: 44px` 触控热区；
   - `build-fonts.mjs` 增加 `pyftsubset` 保留 `halt/vhal/chws/kern` 表显式校验，限制首屏 `<link rel="preload">` 数量；
   - 补齐全部 25 项资产的「资产-页面/组件挂载表」并固化零 AI 生成图红线构建核验；全站锚点统一声明 `scroll-margin-top: 104px`。

### 相对 V5.6 的变更（V5.7 修订要点）

1. **三栏工作台断点上调与退化规则（P0-1）**：内书三栏（`14em + 40em + 16em = 70em`）完整展开断点上调至 `xl`（`≥ 1280px`）；显式补齐 `md/lg`（`640px–1279px`）左侧目录自动收折为侧滑抽屉规则，始终保护中央 `40em` 书页版心不溢出不挤压。
2. **移动端阅读眉栏重构与防 iOS 手势冲突（P0-2）**：`< 640px` 移动端沉浸阅读眉栏高度改为 `44px`（原生满足触控热区，消除 `::after` 溢出遮挡主报头）；控件收拢为 `[← 返回]`、`[标准纸本]`、`[阅读工具]` 三主控；废除“轻触视口顶端恢复”，改为上滑 `≥ 48px` 或轻触底边安全区唤出，并保证 `[标准纸本]` 逃生入口常驻可达。
3. **索书卡移动端自适应高度与跨文档对齐（P0-3、P1-1）**：解除 `< 640px` 移动端 `/wander` 索书卡 `aspect-ratio: 7/4` 硬锁，改为 `min-height: 240px; height: auto;`；在 `§R1.2` 显式声明 `--track-fantasy`、`--track-scifi`、`--track-out-of-comp`、`--track-special`，`§R5.3` 路由参数统一为 `include_track`；`§3.1` 补列 `/register`、`/reset-password` 与 `/archive/print` 纯打印层。
4. **字体工程与标点挤压修复（P1-2）**：全站 WebFont 统一 `font-display: swap`；首屏 `<link rel="preload">` 配额扩至 3 个（纳入 `< 15 KB` 的 `PS-CJK-Punct-Body-400.woff2`）；`PS-CJK-Punct-*` 扩展抽取中文全角标点 `，。、；：？！《》「」『』（）【】` 确保同文件触发 `chws`/`halt` 挤压；明确 `[A-/A+]` 仅驱动内书 `--book-font-size` 且内书局部副标题/旁注改用 `em` 等比缩放。
5. **正文插图暗色排印、色值边界与路径清理（P1-3）**：新增 `ProseFigure` 正文受控内嵌插图规范（`40em` 对齐、图注 `0.8em`、「夜 · 灯下墨纸」高亮度白底图 `filter: brightness(0.88) contrast(0.95)`）；修正 `--border-control` 实算最低对比度为 `3.15:1`（昼）/ `3.28:1`（夜）；明文要求 `NEW`/`UPD` 与 `< 24px` 朱砂文字强制使用 `--accent-vermilion-ink`、禁止 `--ev-accent` 实心背景平涂；桌面端浮页加 `1px solid var(--border-hair)` 墨框、`WorkIndexRow` 悬停加左侧 `2px` 竖标并收紧长列表宽至 `960px–1040px` 加年度/届次细线分组；`0.5px` SVG 墨线限定 `@media (min-resolution: 2dppx)`（`1x` 回退 `1px` + `opacity: 0.65`）；将 `§R7` 本机绝对路径替换为仓库相对路径 `apps/web/public/apple-touch-icon.png`。

### 相对 V5.7 的变更（V5.8 视觉终审修订要点）

1. **三栏侧轨 `rem` 解耦杜绝 `[A+]` 水平溢出（P0-1，D35、D57）**：将 `--col-nav` 改为固定 `13.5rem (216px)`、`--col-aside` 改为固定 `15.5rem (248px)`，中央版心设为 `--measure-book: clamp(32em, 40em, 720px)`，在保持 `xl (≥ 1280px)` 展开三栏的前提下彻底消除 `[A+]` 放大至 `19px/21px` 时的视口溢出。
2. **触控精度分流与移动端内书 `48px` 单栏沉浸壳（P1-1，D45、D57）**：改用 `@media (pointer: coarse)`（`44px`）与 `(pointer: fine)`（`34px`）覆盖 iPad 触控平板；`< 640px` 移动端内书路由通过 `(book)` 布局组合并为 `48px` 单栏沉浸报头，释放 `60px` 首屏空间。
3. **纸层分离度、控件边线、夜间朱砂与 `--ev-accent-ink` 校准（P1-2，D32、D39、D57）**：校准 `--bg-washi-frame`（`#E9E4D8 / #080705`）、`--bg-book-page` 夜间值（`#1F1D18`）与 `--bg-subtle`（`#EEE9DD / #29261F`）使浮页层间对比度达 `1.24:1 / 1.20:1`；同步校准 `--border-control`（`#857F73 / #7E776B ≥ 3.13:1`）、`--accent-vermilion` 夜间值 `#E07B70`（`5.20:1`）、`--accent-vermilion-ink`（`#8C1D16 / #F0A297` AAA）及 `--track-out-of-comp`（`#69645C / #999184`）；将特活色拆分为 `--ev-accent` 与 `--ev-accent-ink`（`≥ 5.5:1`）。
4. **窄屏行距、旁注下限、跨端 `--font-ui` 与反线框疲劳组件（P1-3、P2-1，D57）**：移动端行距收紧为 `1.78em`、旁注字号设 `max(12.5px, 0.8em)`、封面大数字改 `clamp(88px, 14vw, 176px)`、显式声明跨平台 `--font-ui` 无衬线栈；新增 `WorkIndexRow` 双层变体 `compact-2line`、`ControlStrip`（`2px` 顶墨线 + `--bg-subtle` 底纹）并将 `06` 评议左目录轨扩至 3 栏 `240px`。

### 相对 V5.8 的变更（V5.9 视觉、美术与版式终审修订要点）

1. **东亚博物题饰谱系、特写扩尺与 6 枚储备库（D58）**：来源扩充至西方出版的东亚题材铜版/石版博物图谱（替换 `AST-06/08/10`）；常规题饰升至 `3 --lh`（`98px`）、首页封面题饰放宽至 `clamp(96px, 12vw, 160px)`，`etching-process.mjs` 新增局部特写裁切与 `1x` 屏最小净线距 `≥ 1.5px` 硬门禁，单枚体积上限放宽至 `≤ 20 KB`；新增 `AST-R1`–`R6` 6 枚特活储备题饰同登 `CREDITS.md`。
2. **阵营色差实算门禁、危险操作去朱砂与交互状态派生色表（D59）**：双阵营默认对改为 `canglv_jiangzi`（`▲ 苍绿 vs ▼ 绛紫`）、备选 `jiangzi_tenghuang`，移除撞色旧对并纳入 CI OKLab `ΔE` 与 Protan/Deutan 色弱门禁；危险操作改为 `--ink-primary` `[ ✕ ... ]`、表单错误独占 `！` + `--accent-vermilion-ink`；新增 `§R1.4` 选中、引述/检索高亮、黑幕、禁用、`✓` 主墨成功、「正在取卷……」加载态与中文 `skip-ink: none` 超链接派生色表。
3. **响应式 SVG 形符、方头线刻图标与古典东亚尾花（D60）**：形符改为整像素对齐内联 SVG（`round(nearest, clamp(6px, 0.42em, 9px), 1px)`，`○` 描边 `1.5px`）；`<Icon />` 覆写 `square / miter`（`1x: 1.5 / 2x: 1.25`）且仅限内书功能区（外刊零图标）；`<Fleuron />` 第三款改为 `〇〇〇` 内联 SVG。
4. **纸纹三档签收、纯系统 `--font-ui` 与插图智能暗色/纸色化（D61）**：纸纹改为 `--washi-grain-opacity` 三档实机签收；`--font-ui` 移除未自托管 `Inter`；`ProseFigure` 对接 `media_assets.is_bright` 仅对亮图夜间降亮，新增 `data-paperize` 线稿昼夜纸色化；统一清除「暮墨夜」旧称并校准报头墨印 `24px` 与 `120ms` 悬停时长。
5. **全站 3+9 非对称季刊骨架、三级线制、报头减负与内书开本/扉页律（D62–D65）**：外刊长卷建立「左 3 栏眉题轨 + 右 9 栏内容轨」非对称骨架、统一不对称刊头带与 `2px / 1px / 1px dotted`（短表无线）三级线制及首屏单一视觉重心铁律；外刊 `28px + 64px` 报头分层减负并在 `< 1024px` 收折为 `[ 目录 ]` 纸面抽屉；内书补齐天头 `3 --lh`、地脚 `4 --lh`、自适应书口留白（保 `1280px` `[A+] 21px` 零溢出）、`BookTitleBlock` 左对齐错落扉页头与缩进文楷 `blockquote`；升级 D29 样张 9 项签收清单。

### 相对 V5.9 的变更（V5.10 / V5.10.1 门廊扉页与工程收口要点）

1. **门廊布局组、`GateFrameButton` 与仪式 ④「飞鸟归位」（D66）**：新增 `app/(prologue)` 独立布局组（方案 A 清润和纸 `--bg-editorial` 零纸纹）；在 `§R8` 增设门廊专属 `GateFrameButton`（`0px` 直角 `1px` 双线交错套框 + 悬停 `220ms` 收拢对齐）；在 `§R6` 增设仪式 ④「飞鸟归位」并与日常 `180ms` 路由淡入统一升级为 Next.js 16.4 / React 19.3 `<ViewTransition>` + `<Link transitionTypes={['bird-return']}>`（含 `Promise + useLayoutEffect` 异步桥接降级与同名 DOM 排重）；`Colophon` 补齐 `[ 返扉页 ]` 回 `/` 链接，封面题饰挂载路径对齐 `/home`。
2. **样式与布局工程基线收口（V5.10.1）**：`§R0` 间距刻度改用 Tailwind CSS v4 `@theme inline` + `--spacing-*` 命名空间，在 `tokens.css` 补全 `--shell-total-h`（分流 `92px/98px/108px/48px`）；`WorkIndexRow` 行间改用半透明实线或 SVG 细点线消除跨端 `1px dotted` 差异；移动端 `< 400px` 报头补齐 `[←]`、`[纸本]` 极窄简写规则。
