# 09 门廊扉页、季刊首页、空房间与合订本（取消 /archive）（V6.0.0）

> 阶段：合订本 P6b；其余 P3 ｜ 依赖：01、02、03、04、05、08、10 ｜ 关联决策：D04、D05、D12、D13、D17、D21、D22、D26、D28、D33、D35–D40、D43、D48、D50、D55–D60、D62、D63、D65–D67
> 状态：draft (2026-12-04) ｜ 取代：`v5/09-home-archive-discovery.md`
> **V6 变更**：① 扉页解禁音乐、`EST. 2017`、正体宋标；② 首页去「文学时钟」字样、`词池→关键词`、`简讯→公告`、`十年编年→历年破晓`；③ `/wander` 正式命名「空房间」，改三正交属性；④ **删除 `/archive`**，筛选并入 `/search`，合订本挂届次/活动/个人页。

## 1. 目标与范围

本模块定义破晓面向全网读者的发现与出版入口：全屏纯净态门廊扉页（`/`）、四段式季刊首页（`/home`）、随机漫游页（`/wander`）、总归档与合订本装订工坊（`/archive`）、全局 `⌘K` 防剧透检索界面、RSS/Atom 订阅、动态和纸 OG 分享图、导览宪章页（`/about`）以及体面异常态页面。

**不在本模块范围**：中文 FTS5 分词与权限过滤底层归 `01`；作品详情渲染与自由 CSS 沙盒归 `04`；文学时钟语料抽取与历史重定向数据生成归 `10`。

## 2. 使用场景

1. 作为初次访问者，我先经 `/` 全屏门廊扉页感受社团气质并择路进入 `/home` 季刊首页（或 `/wander` 随机漫游），在 `/home` 快速感知当期写作活动、最新作品、十年历史索引、编辑室简讯与「文学时钟」原句。
2. 作为想随手读一篇的读者，我要在 `/wander` 盲抽一张只展示开篇前 120 字的旧图书馆索书卡，决定是否翻开全文，或抽几枚往届词池练笔。
3. 作为按偏好找文的读者，我要在 `/archive` 用类似 AO3 的「包含 / 排除」多维筛选器锁定作品，并将筛选链接分享给同伴。
4. 作为想在电子书阅读器或纸上阅读的读者，我要把某届正赛或自选篇目加入「建书篮」，一键导出 EPUB 3.0 或双面打印骑马钉拼版 PDF。

## 3. 界面

### 3.0 门廊扉页：全屏纯净态品牌序幕与双分支入口（`/`，D66、D67）

独立路由组 `app/(prologue)` 承载根路径 `/`，采用**方案 A · 清润和纸（`--bg-editorial` 昼 `#FAF8F4` / 夜 `#14130F`，零纸纹）**，与 `/home` 共享同一底色。全程隐藏全局 `28px + 64px` 报头与页脚 `Colophon`，**不提供「下次直达首页」跳过开关**，右上角仅留极轻 `[ 昼 / 夜 ]` 切换钮：

```text
┌──────────────────────── 100dvh 全屏清润和纸（--bg-editorial） ────────────────────────┐
│                                                                           [ 昼 / 夜 ] │
│                                                                                       │
│                                          ◉                                            │  ← 56px（移动 48px）阴刻飞鸟圆印
│                                     破晓 PowlShaw                                     │  ← 源流明体 + Newsreader 小型大写
│                                                                                       │
│                         「自管理员维护的抽取库中每次访问随机抽取一句」                    │  ← min-height: 2 --lh 固定占位防 CLS
│                                                                                       │
│                                    ┌─────────────┐                                    │
│                                   ┌┴─────────────┴┐                                   │
│                                   │  ❖ 展卷入馆   │                                   │  ← 主分支 → /home（可手动改字）
│                                   └┬─────────────┬┘                                   │
│                                    └─────────────┘                                    │
│                                                                                       │
│                                    ┌─────────────┐                                    │
│                                   ┌┴─────────────┴┐                                   │
│                                   │  ❖ 随机翻页   │                                   │  ← 次分支 → /wander（可手动改字）
│                                   └┬─────────────┬┘                                   │
│                                    └─────────────┘                                    │
│                                                                                       │
│                               POWLSHAW · EST. 2018 · {N} 篇                           │  ← 底部等宽微标（动态馆藏数 + 可调文案）
└───────────────────────────────────────────────────────────────────────────────────────┘
```

- **随机短句抽取库（`site_settings['prologue.epigraph_pool']`）**：由管理员在 `/desk/admin` 文案与短句编辑台中手动维护任意数量的中文/双语短句（代码层 `apps/web/src/config/site-copy.ts` 提供初始兜底池）。为兼顾 `'use cache'` 公开静态缓存、无 JS 可读与零 CLS：① 服务端将完整抽取库数组序列化注入轻量客户端组件 `<PrologueEpigraph pool={pool} />`；② 容器锁定 `min-height: 2 --lh` 防止字数差异引发垂向跳动；③ 每次访问在客户端从抽取库随机抽取一句（借助 `sessionStorage` 避开与上一次完全相同的一句），无 JS 环境经 `<noscript>` 兜底展示抽取库首句。
- **双分支入口与「飞鸟归位」过渡（D66）**：主分支（默认占位文案 `展卷入馆`，可改）指向 `/home`，次分支（默认占位文案 `随机翻页`，可改）指向 `/wander`；按钮采用 `02 §R8` 的 `GateFrameButton`（`0px` 直角、`1px` 双线交错套框 `6px × 5px`，悬停 `220ms` 收拢对齐）。点击任一分支即触发 D41 仪式 ④「飞鸟归位」（优先采用 Next.js 16.4 / React 19.3 官方 `<ViewTransition name="ps-brand-seal">` / `<ViewTransition name="ps-brand-wordmark">` + `<Link transitionTypes={['bird-return']}>`，降级路径以 `Promise + useLayoutEffect(pathname)` 桥接 `document.startViewTransition()` 且严禁隐藏 DOM 持有同名过渡标识，将中央飞鸟圆印与字标平滑缩放归位至目标页顶栏左上角 `24px`）；进站后点击顶栏左上角 `BrandMark` 默认返回 `/home`，如需重访门廊可点击页脚 `Colophon` 的 `[ 返扉页 ]`。
- **全站文案可手动调整（D67）**：门廊所有可见文案（主/次分支标签、底部纪年模板、短句抽取库）以及全站其余页面的界面文案均统一收敛至 `apps/web/src/config/site-copy.ts`，并支持管理员在 `/desk/admin` 通过 `site_settings['site.copy_overrides']` 实时覆写，保存后调用 `updateTag('site-copy')`（修改短句库同步 `updateTag('prologue')`）即时生效。

### 3.1 杂志首页：本期排印封面黄金开本与 3+9 非对称骨架（`/home`，D43、D58、D62、D66）

外刊层清润和纸 12 栏画布（零纹理、零图标、严禁作品封面图与卡片框），依靠 `02` 三级线制切分为四段，首屏采用季刊式**「本期排印封面」黄金开本构图**：

```text
┌──────────────────────── 12 栏 · min-height: clamp(420px,62vh,640px) ────────────────────────┐
│ 10                                                        [题饰 clamp(96px,12vw,160px)]    │  ← 上段：左大数字 + 右放大特写题饰
│                                                                                            │  ← 季刊封面呼吸留白（space-between）
│ 第十届 · 破晓正赛 · 第二轮                                              源流明体 41.5      │  ← 中段下沉：左对齐主刊题
│ 词池  潮汐 / 遗忘 / 钟表匠  ·  目录 → 评议 → 提问箱                     JetBrains Mono 13.6 │
│ ────────────────────────────────────────────────────────────────────────────────────────── │
│ 「封底引语」 01:14 · 站内原句……  ——《篇名》                                                │  ← 底栏贴底：文学时钟封底引语
└────────────────────────────────────────────────────────────────────────────────────────────┘
  ══════════════════════════════════════════════════════════════════════════════════════════    ← 首屏底沿自然露出下方 L1 2px 栏头线
  [左 3 栏眉题轨：近期新作]    [右 9 栏内容轨：WorkIndexRow × 12（半透明实线/SVG 细点线）]
  [左 3 栏眉题轨：十年编年]    [右 9 栏内容轨：10th · 9th · … · 1st ‖ 2018–2026 特活集]
  [左 3 栏眉题轨：编辑室简讯]  [右 9 栏内容轨：置顶与最近 3–5 条简讯] → 底部 Colophon 奥付
```

1. **首屏 · 本期排印封面**（按 `site_settings['home.featured_event_id']` 或最近活跃活动换期；桌面端 `≥ 1024px` 设 **`min-height: clamp(420px, 62vh, 640px)`**，采用上中下三段式 `justify-content: space-between` 垂直撑开，使首屏底沿自然露出下方「近期新作」的 **`2px` 主墨栏头线**；封面大数字采用流体缩放 **`clamp(88px, 14vw, 176px)`**，右上题饰特例放宽至 **`clamp(96px, 12vw, 160px)`**，移动端 `< 640px` 题饰高度收至 `2 --lh`，确保在 `640px / 768px / 1024px` 视口下三位馆藏总数与右上题饰零视觉挤压，D43、D57、D58、D62）：
   - **当期焦点为正赛**：左上 `EditionNumeral` 排印正赛届数（如 `10`），默认取朱砂 `--accent-vermilion`；右上置 `AST-05` 浑天仪局部特写 `<Etching />`（**全站唯一允许题饰放大至 `clamp(96px, 12vw, 160px)` 的特例**）。
   - **当期焦点为特活**：左上大数字取 `events.cover_numeral`（未填时自动取活动年份后两位如 `'26`），右上置该特活选配的 `<Etching />`（按 `05` `events.emblem_asset_key` 解析，未填时继承父企划或按 `10–3` 月 `owl` / `4–9` 月 `compass` 回退，D58），大数字与题饰取该特活选配的 `--ev-accent` 图形核，小于 `24px` 的封面辅助眉题取 `--ev-accent-ink`（未设 `accent_key` 时回退古铜 `--track-special`，D39、D57；严禁作为实心背景色块平涂）。
   - **休赛期「馆藏封面」兜底**：无进行中焦点活动且未手工指定时，左上大数字以 `clamp(88px, 14vw, 176px)` 流体字号展示馆藏公开作品总篇数（动态查库 `COUNT(*)`，不与 `10` 原始 816 份混合文件盘点基数混淆），配 `AST-05` 浑天仪与 `--ink-secondary` 沉静墨色。
   - **封面底栏 · 文学时钟「封底引语」**：原报头下沿独立微槽下移整合为排印封面底栏，展示与当前时间（本地 `HH:MM` 或十二时辰）匹配的站内定稿原句与出处篇名（点击直达作品；无语料冷启动时展示静态社团题辞兜底）。
2. **3+9 非对称书目带与十年编年横轴（D62）**：封面以下各段在 `lg/xl ≥ 1024px` 统一采用**「左 3 栏眉题轨 + 右 9 栏内容主轨（净宽约 `880px`）」**（`md/sm` 自动折为顶置 `2px` 栏头线 + 下方单栏）——第一段右 9 栏默认展示最新发布的 12 篇公开作品（`WorkIndexRow`，行高 `1.5 --lh`，行间采用三级线制 L3 `1px solid color-mix(in oklab, var(--border-hair) 55%, transparent)` 或统一 SVG `stroke-dasharray="1 2"` 细线，配响应式 SVG `<TrackGlyph />` 形色双编码，赛道枚举统一 `fantasy | scifi | out_of_comp | special`）与 `[ 查看全部 → ]` 入口；第二段排印 `10th · 9th · … · 1st ‖ 2018–2026 特活集` 编年直达轴。
3. **编辑室简讯**：同按 `3 + 9` 非对称骨架展示置顶与最近 3–5 条 `bulletins` 纯文本简讯（`≤ 8` 条短列表隐藏行间线仅靠行距呼吸）。
4. **出版奥付（`Colophon`）**：底部缀 `32px` 朱砂飞鸟圆印（`<BrandMark variant="vermilion" />`，四周留 `½ --lh` 安全区，D38），列出创社年份、馆藏总篇数与总字数、RSS 订阅、`/about` 与 `[ 返扉页 ]`（回 `/`）链接。

### 3.2 空房间（`/wander`，对外文案名「空房间」）

> 路由保持 `/wander` 不变（避免 301 链与 sitemap 重算，且「漫游」与「空房间」语义不冲突）。

#### 3.2.1 空间契约

- 2D 自由平面：任意 `(x, y)`、`-180° ~ +180°` 旋转、横排或竖排、双击空白处落字。
- **唯一允许非正交布局的 zone**（`zone-tokens.ts` 登记为 `wander`）。
- 刻字**融底**：默认无边框、无底色，与房间底融为一体。

#### 3.2.2 三个正交属性（替代 V5 的「雾字 / 环形 / 裂变」杂乱切换）

| 维度 | 取值 |
| --- | --- |
| 底材 | `融底无框` / `雾面浮笺` / `墨线细框` |
| 字阶 | `小注` / `常文` / `拔句` |
| 排向 | `横` / `竖`（+ 旋转角度） |
| 附加 | `钉住`、`牵丝`（两字块间连线） |

> V5 那套「雾字/环形/裂变」是互不相关的装饰预设，组合后既无规律也难以预期。V6 收敛为**基向量**：三个正交属性穷举即可覆盖全部表现，用户不必记忆风格名。

#### 3.2.3 交互与 Bug 修正

- **单击锁定稳态**：选中后**移开鼠标绝不失焦**；只有点空白或 `Esc` 释放。（V5 的「移走即取消」是明确 Bug。）
- 选中态：`1px` 虚线外框 + 四角裁切角标，不改变字块尺寸（零抖动）。
- 拖拽用 `transform: translate()`，松手写回 `(x, y)`。
- 房内只显示**隐出处**（如 `《某篇》· 某届时`），不显示完整引文来源链接。
- 底部「标本放置匣」：按落字顺序列出出处，**可点击跳转原文**。

#### 3.2.4 三个主按钮

`✥ 抽取` / `✥ 打乱房间` / `✥ 布置房间`，全部用 `ArictiaButton`（见 `02` R8.2）。

- 抽取：从本场语料池随机落一个新字块。
- 打乱房间：保留全部字块，只重排坐标与角度。
- 布置房间：进入编辑态（显示拖拽手柄与属性面板）。

### 3.3 合订本与检索（`/archive` 已取消）

#### 3.3.1 `/archive` 的双路承接

| 原 `/archive` 职能 | V6 落位 |
| --- | --- |
| 全站作品总列表 + 高级筛选（`Include/Exclude`） | 并入 `/search`，筛选器保留全部维度 |
| 合订本建书篮 | 挂到**届次页 / 活动页 / 个人主页 / 破晓文章单**四处入口 |

> 高级筛选必须保留 `NOT EXISTS (... AND wa.is_revealed = 1)` 的防差值反推条件——否则用户可用「排除已揭面」筛选反推出未揭面作品的集合大小。

#### 3.3.2 合订本建书篮

- 一次最多 `50` 篇。
- 竖排诗归一化：网页单篇保留竖排；EPUB / PDF 输出统一为居中横排诗行（D50 继承）。
- 输出版本：
  - EPUB 3.0（`fflate` 流式打包，`epubcheck` 过闸）。
  - A5 PDF（`Paged.js`）。
  - A4 骑马钉（`pdf-lib` 拼版）。
- 选题集可写「编选序」，单篇可写「篇前导读」——由策展人填写，进入合订本前置页。

### 3.4 导览宪章页（`/about`）与异常态页面

- `/about` 首屏嵌入 `1px` 内联 SVG「破晓文学馆·空间平面案内图」（`AST-15`），每个房间标注对应板块与路由，点击与键盘 `Tab`/`Enter` 直达；图像正下方或侧边提供等价的语义化文本目录列表供屏幕阅读器无障碍浏览。其下采用 `lg/xl` **3+9 非对称季刊骨架**（左 3 栏悬挂章节眉题，右 9 栏内以 `40em` 舒适行宽排印管理员可编辑的《破晓旧制》正文与十年三代赛制演变史，D62）。
- `404` 页面（「未寻获此卷」，附随机漫游按钮）与 `403` 页面（「内部馆藏需受邀凭证」，附登录入口）**均共用 `AST-14` 星图中的迷失彗星局部特写铜版题饰（桌面/平板 `3 --lh`〔约 `98px`〕、移动端 `2 --lh`，与 `02 §R5` 对齐）**，继承统一外刊纸墨外观，并缀 `24px` 墨印 `<BrandMark variant="ink" />`（D37、D38、D58）。

## 4. 交互与业务规则

### R1 首页时钟实时 API、盲抽范围与归档隐名筛选（D22、D48）

- **文学时钟动态 API、边缘短缓存与冷启动兜底**：首页封面底栏改由轻量 API **`GET /api/literary-clock`** 结合用户浏览器本地时区（量化传入本地 `hhmm` 或时辰键）实时过滤输出，响应头增设边缘短缓存 **`Cache-Control: public, s-maxage=60, stale-while-revalidate=300`**（避免按秒穿透源站）；服务端显式依赖 `10` 生成的 `literary-clock.json` 中每条语料携带的**确定性 `workId` 字段**，与 `site_settings['clock.excluded_work_ids']` 及 `works.visibility = 'published'` 执行 D22 实时过滤，彻底避免纯静态构建 JSON 忽略刚下架/转私密作品或锁死单一服务端时区；优先命中用户本地 `HH:MM` 精确句，无精确分钟句时确定性回退至当前十二时辰或昼夜意象句（仅对匹配时刻词施加同字体加粗）；**若语料库为空或候选句全被屏蔽（冷启动兜底），自动返回内置静态社团题辞兜底句（不含 `workId` 跳转链）**，避免空栏或异常报错。
- **盲抽范围与防重复洗牌袋**：`/wander` 抽卡严格限定在 `works.visibility = 'published'`、字数非空且**全部关联作者已揭面（`work_authors.is_revealed = 1`）**的文字类作品（排除 `pdf_spread` / `long_gallery` 及未揭面投稿）。服务端 `'use cache'` + `cacheTag('wander')` 仅缓存轻量候选索引池（`id` / 赛道 / 字数档位 / 索书号 / 开篇 120 字），由客户端以 **Fisher-Yates 洗牌袋 + `sessionStorage` 已看 ID 集合**执行本地防重复抽卡，当前筛选集全部抽完后给出轻量提示并自动重置洗牌袋。
- **归档 URL 同步、排序、互斥校验与分页策略**：
  - `/archive` 所有筛选、排序、分页与视图状态双向同步至 URL Query（如 `?include_track=scifi&exclude_tag=...&sort=published_desc&page=1&view=timeline`）；
  - **赛道参数与枚举全站对齐**：赛道筛选参数统一为 **`include_track`**（同步保留 `?track=` 兼容别名并重定向至 `?include_track=`），赛道枚举全站统一为 **`fantasy | scifi | out_of_comp | special`**（严禁 `sf` 等简写）；
  - **排序维度与 URL 参数**：支持 `sort=published_desc`（默认，发布时间倒序）/ `published_asc`、`words_desc` / `words_asc`（净字数）、`edition_desc` / `edition_asc`（届次）；
  - **`Include` / `Exclude` 互斥校验**：同一筛选维度内（同赛道、同标签或同作者）若勾选了冲突的另一侧，前端自动移除原侧选项并轻提示；若服务端收到手工拼接的 URL 互斥参数，以 **`Exclude` 优先**生效并在筛选栏上方给出互斥提示（`--accent-vermilion-ink`）；
  - **分页 / 增量加载**：`全量细线总表` 默认每页 **`50` 篇**（URL 同步 `page` 参数配页码导航或「加载更多」增量拉取），`十年编年时间轴` 按年度/届次分节增量加载，防止全量渲染卡顿。
- **笔名反查门禁与 `exclude_author` SQL 语义定稿（D48）**：
  - 列表默认收录全部 `visibility = 'published'` 作品（其中 `is_revealed = 0` 的阶段隐名作品统一展示 `stage_alias_code` 阶段编号）；
  - 当查询包含 `include_author` 笔名筛选条件时，仅匹配已揭面关联（`EXISTS (SELECT 1 FROM work_authors wa WHERE wa.work_id = w.id AND wa.author_id = ? AND wa.is_revealed = 1)`）；
  - 当查询包含 **`exclude_author`** 笔名排除条件时，**SQL 必须严格使用**：
    ```sql
    NOT EXISTS (
      SELECT 1 FROM work_authors wa
      WHERE wa.work_id = w.id AND wa.author_id = ? AND wa.is_revealed = 1
    )
    ```
    **严禁使用 `INNER JOIN work_authors ... AND is_revealed = 1`**（防止误杀所有未揭面作品，或令访客通过「总篇数 − 排除某作者后的篇数」的差值反推出未揭面作品的真实作者归属）。

### R2 合订本建书篮、竖排诗归一化与双模拼版（无需服务端浏览器，D21、D50）

- **入选红线**：建书篮仅允许加入 `visibility = 'published'` 的作品；单次打包上限 **50 篇**，防止浏览器内存溢出。正赛馆与特活页亦可提供一键「整届/本轮公开作品加入建书篮」。
- **署名、样式剥离与竖排诗横排归一化（D50）**：若作品作者为 `strictly_isolated` 隔离马甲，合订本目录与奥付仅印该马甲笔名（阶段隐名未揭面作品印阶段编号）；导出时自动剥离单篇自由 CSS，统一重排版为干净印刷体（保留居中诗行、粗斜体、`<ruby>` 注音与章节分隔尾花），**并将 `quiet_poetry` 竖排模式（`writing-mode: vertical-rl`）统一归一化为居中横排诗行排版**（彻底规避 `Paged.js` 在 `vertical-rl` 跨页分片时的死循环与溢页缺陷；网页端 `/works/[slug]` 单篇阅读仍完整保留原味竖排与方格稿纸）。
- **EPUB 3.0 生成与 R2 只读 CORS 依赖**：拼装完整 `mimetype`、`META-INF/container.xml`、`content.opf`、`nav.xhtml`、扉页、作品章节 XHTML 与奥付，并打包受控内嵌图片；客户端浏览器在 EPUB 打包与 `/archive/print` 排印阶段拉取作品插图二进制资源时，**显式依赖 `01` 中 R2 `powlshaw-media` 桶的只读来源 CORS 白名单配置**（仅放行本站主域 `GET`/`HEAD` 只读请求）；生成的 EPUB 文件在测试中须通过标准 `epubcheck` 校验。
- **双模 PDF 两步接力工作流（D21，零服务端浏览器开销）**：
  1. **第一步 · 顺序 A5 阅读版（`Paged.js` + 原生打印）**：打开 `/archive/print` 排印专页，剥离自由 CSS 并将竖排诗归一化横排后，使用 `Paged.js` 与 `@page { size: A5; margin: 16mm 14mm; }` 精确排印封面、总目、正文与尾页奥付（完整保留自托管中文字体、`ruby` 注音与 `PS-CJK-Punct` 标点规则），调用浏览器原生 `window.print()`「另存为 PDF」导出矢量 A5 阅读版。
  2. **第二步 · A4 横向双面骑马钉拼版重排工具（纯客户端 `pdf-lib`）**：工坊侧边内置纯浏览器本地运行的 PDF 拼版器，用户拖入刚存好的顺序 A5 PDF 文件（不上传服务器），`pdf-lib` 仅负责对现有 PDF 页面做缩放与页序重组：先末尾补足空白页至 4 的倍数 `P = ceil(T / 4) * 4`，随后按每张正反两面生成 `P / 2` 页 A4 横向画布（对应 `P / 4` 张对折书帖）。第 `s` 张（`s = 0, 1, ..., P/4 - 1`）的拼版页序严格为：
     - 正面（左半 / 右半）：`[P - 2*s, 2*s + 1]`
     - 背面（左半 / 右半）：`[2*s + 2, P - 2*s - 1]`
     例如 8 页小册子生成 4 个 A4 横面：`[8, 1]`、`[2, 7]`、`[6, 3]`、`[4, 5]`，双面打印后对折装订即可成册。

### R3 `⌘K` 全局检索界面、双列保序 FTS5 与剧透折叠（D26、D28、D55）

- 支持 `Cmd+K` / `Ctrl+K` 快捷键与主报头右侧纯排印 `[ 检索 ⌘K ]` 按钮唤起（外刊零图标，D60、D63；在 Next.js 16 `<Activity>` 路由隐藏与跳转清理时自动收起弹窗，D26）；输入防抖 200ms 后调用 `GET /api/search?q=...`（超过 `400ms` 未返回时显示 `02` 纯排印加载文案 `「正在取卷……」`，禁用 Spinner 与骨架屏流光，D59），底层严格对齐 `01` **双列保序中文 FTS5（`body_seg_tokens` 常规分词列 + 保序 `body_bigram_tokens` 短语匹配列）**、单字参数化索引匹配与权限过滤，并直接基于 **`search_documents.plain_excerpt_text`** 以 `02 §R1.4` 固定藤黄派生令牌 **`--hl-bg`** 渲染自然中文高亮摘录，彻底消除跨章假阳性命中与分词碎片拼接失真（D28、D55、D59）。
- **未揭面作品检索隔离（D48、D55）**：对尚处 `is_revealed = 0` 未揭面期的公开作品，索引与检索结果仅匹配并展示其 `stage_alias_code` 阶段代号，绝不索引或召回真实作者笔名。
- **输入为空时的快捷入口**：弹窗打开且尚未输入关键词时，直接呈现站内高频快捷直达入口（当期焦点活动、总归档 `/archive`、随机漫游 `/wander`、共读书目 `/reading`、讨论室 `/salon`；已登录成员额外呈现书桌 `/desk` 与私密抽屉 `/desk/drawer`），支持 `↑`/`↓` 选择与 `Enter` 直达。
- **检索分组与零结果提示**：全文结果按 **`作品`**、**`作者书房（authors）`**（仅匹配公开笔名 `display_name` / `slug`，不暴露 `strictly_isolated` 关联）、**`评议`**、**`书评`**、**`词条`**、**`讨论`**、**`共读章节`** 分组展示（作品与评议条目统一缀 `<TrackGlyph />` 形色双编码，严禁纯色圆点，D33；全站全文索引不含任何共读气泡）；已登录成员额外展示独立的 **`我的气泡与笔记`** 私有检索分组（仅匹配本人 `user_id` 名下的划线与批注，D28）。当无任何命中时展示清晰排印零结果提示「未寻获与「{query}」相关的馆藏」，并附 `[ 前往总归档筛选 → ]` 与 `[ 清空检索 ]` 快捷操作。
- **剧透折叠条与键盘交互**：若命中条目标记 `is_spoiler_zone = 1`，摘要区默认折叠为 `[含剧透讨论摘要 · 点击展开]`，避免搜索剧透剧情；键盘交互支持 `↑`/`↓` 移动焦点、`Esc` 关闭，当焦点落在剧透折叠条目上时，按 **`Space` 或 `→`** 就地展开/收起剧透摘要，按 **`Enter`** 直接跳转至目标页面。

### R4 RSS/Atom、动态 OG 分享图（`GET /api/og`）与 `sitemap.xml`（D05、D56）

- **RSS / Atom 端点**：
  - `/feed.xml`：全站最新 30 篇公开作品；
  - `/authors/[slug]/feed.xml`：指定笔名公开作品（隔离马甲不暴露主号或关联链接）；
  - `/salon/feed.xml`：仅收录 `salon_posts.visibility = 'public'` 讨论帖（严禁输出 `members_only` 共读摘句）。
  - 注：阶段隐名未揭面作品在未揭面前隐去真名；个人通知 RSS 归 `03`。
- **动态 OG「迷你排印封面」分享卡片（`GET /api/og`，锁定 Node.js Runtime，D56、D65）**：
  - 显式命名为 **`GET /api/og`** 并锁定 **Node.js Runtime**（`export const runtime = 'nodejs'`），基于 `next/og`（Satori）输出 `1200×630` PNG（**仅输出昼间清润和纸 `#FAF8F4` 版，不渲染铜版题饰以保持社交小图纯净**）；
  - **「迷你排印封面」构图纪律（消除聊天缩略图细线消失与千篇一律感，D65）**：废除在微信/QQ `300px` 缩略图下会因亚像素采样消失的 `1px` 四周双细线框，改为**画布顶沿通栏 `4px` 主墨栏头线**（缩略至 `300px` 宽时仍保 `1px` 清晰筋骨），四周边距留白 `64px`；左上角排印 `30px` 源流明体栏目眉题（如 `第十届破晓 · ● 奇幻正赛`，内嵌对应 `<TrackGlyph />` 矢量色标，`--ink-muted`）；中部左对齐排印 `72px–88px` 源流明体自适应作品主标题（最多 `2` 行，超长加省略号）与 `32px` 作者笔名（未揭面期仅印阶段代号，`--ink-secondary`）；右下角置 **`48px` 朱砂飞鸟圆印（`<BrandMark variant="vermilion" />`，四周强制留 `½ --lh` 安全区，D38）**。当作品归属特活时，顶部 `4px` 栏头线与左上眉题自动切换为该特活的 `--ev-accent` 与 `--ev-accent-ink`；首页 OG 采用 `EditionNumeral` 封面变体，个人书房 OG 左上眉题印 `破晓书房`、主标题印笔名。
  - **冷僻字防豆腐块二级兜底（D56）**：采用「**一级：作品/活动发布期预渲染静态 OG PNG 入 R2**」或「**二级：默认加载 `02` 常用 3500 字基础子集（`og-display-subset.ttf`，约 `1–1.5 MB`）+ 运行时检测标题/笔名缺字后按需从 R2 拉取对应 Unicode WOFF 分片动态注入 Satori**」的二级兜底机制，彻底消除奇幻/科幻冷僻字与生造专名渲染豆腐块。
  - **缓存头与隐私红线（D56、D65）**：公开内容 OG 链接统一附加内容版本哈希 **`?v=<hash>`** 并返回 `Cache-Control: public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800`；当请求目标为 `members_only` / `submitted_sealed` 作品、共读章节或灰测期世界观路径时，OG 端点仅输出同版式（顶 `4px` 主墨线 + 右下朱印）通用素笺「破晓内部馆藏 · 需受邀登录阅览」（不得输出任何标题、笔名或摘要文本），且响应头强制附加 **`withPrivateNoStore()`**。
- **`sitemap.xml`**：仅列出 5 个默认可收录索引页（`/`、`/home`、`/about`、`/powlshaw`、`/events`）、主动开启 `allow_robots_index = 1` 的公开作品，以及主动开启 `allow_robots_index = 1` 的公开书房。

### R5 异常页与离线草稿提示（D26）

- 全局自定义 `not-found.tsx`（404）与内部 `/_forbidden` 403 视图（由 `src/proxy.ts` 首字节 `rewrite` 输出真实 HTTP `403` 状态码，同步保留 `forbidden.tsx` 作为 Server Action 守卫兜底，D26）维持外刊纸墨排版；编辑器与评议表单监听浏览器 `online`/`offline` 事件，断网时在顶栏显示轻量离线提示条并提醒草稿已安全暂存本地。

## 5. 数据

本模块拥有 1 张核心业务表（首页其余可配置项存于 `01` `site_settings`）：

### 5.1 `bulletins`（首页编辑室简讯表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `body_md` | TEXT | NOT NULL | 简讯单行正文（支持行内站内链接） |
| `body_html` | TEXT | NOT NULL | 消毒后 HTML |
| `author_user_id` | TEXT | NOT NULL FK → `users.id ON DELETE RESTRICT` | 发布管理员/策划人 |
| `is_pinned` | INTEGER | NOT NULL DEFAULT 0 | 是否置顶 |
| `published_at` | TEXT | NOT NULL | 显示与排序 UTC 时间 |
| `created_at` | TEXT | NOT NULL | 创建时间 |

索引：`idx_bulletins_pinned_pub (is_pinned DESC, published_at DESC)`。

## 6. 权限、缓存与 SEO

本模块严格对齐 `01` `cacheTag` 注册表中的 **`'prologue'`**、**`'site-copy'`**、**`'home'`**、**`'about'`**、**`'archive'`**、**`'wander'`**、**`'feed'`** 七个公开缓存标签：

- **`/`、`/home` 与 `/about`（`cacheTag('prologue')`、`cacheTag('site-copy')`、`cacheTag('home')`、`cacheTag('about')`）**：全网公开只读，走 `'use cache'` + 对应标签，输出 **`index, follow`**（D05、D66）。首页文学时钟改由轻量 API `GET /api/literary-clock` 结合用户浏览器本地时区与 `literary-clock.json` 中的确定性 `workId` 实时校验 `site_settings['clock.excluded_work_ids']` 及 `works.visibility = 'published'` 输出，附边缘短缓存 `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`。
- **`/wander` 与 `/archive`（`cacheTag('wander')`、`cacheTag('archive')`）**：全网公开只读（`/wander` 仅抽 `published` 且 `is_revealed = 1` 作品；`/archive` 展示全部 `published` 作品但未揭面项印阶段编号，`include_author` 强制 `is_revealed = 1`、`exclude_author` 强制使用 `NOT EXISTS (... AND wa.is_revealed = 1)`，D48），输出 **`noindex, nofollow`**（D05）。`/wander` 轻量候选索引池走 `'use cache'` + `cacheTag('wander')`（随机化与防重复在客户端洗牌袋执行）；`/archive` 首屏与高频默认查询走 `'use cache'` + `cacheTag('archive')`，带复杂动态多维筛选参数的请求按 query 参数执行只读查询。
- **RSS/Atom 订阅与 `sitemap.xml`（`cacheTag('feed')`）**：`/feed.xml`、`/authors/[slug]/feed.xml`、`/salon/feed.xml` 及 `/sitemap.xml` 统一走公开缓存并绑定 `cacheTag('feed')`（公开作品发布、下架、揭面或公开讨论帖变更时联动失效）。
- **`GET /api/og`（D56）**：锁定 Node.js Runtime；公开 OG 附 `?v=<hash>` 与 `Cache-Control: public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800`，私密兜底素笺强制 `withPrivateNoStore()`。
- **`/api/search`**：按当前 Cookie 会话身份动态过滤权限；登录用户的搜索请求响应头强制 `withPrivateNoStore()`，避免将私有与共读命中漏入共享缓存。
- **编辑室简讯与宪章维护**：仅 `curator` 与 `admin` 可在 `/desk/admin` 或 `/desk/curator` 增删简讯与修改 `about.charter_md`，Server Action 写入后调用 `updateTag('home')` / `updateTag('about')`（Route Handler 下调用 `revalidateTag(tag, { expire: 0 })`）；作品发布、下架或揭面结算时联动刷新 `'home'`、`'archive'`、`'wander'`、`'feed'`。

## 7. 边界情况

1. **建书篮中含随后被下架/转私密的作品**：用户 `localStorage` 缓存的建书篮 ID 在触发导出时，服务端先批量校验作品当前是否仍为 `published`，自动剔除已下架或转私密篇目并提示用户。
2. **A4 骑马钉选篇总页数极多**：服务端或客户端预估总页数超出单卷上限（例如估算超过 200 页 A5）时提醒分册导出，避免低配手机浏览器生成 PDF 内存崩溃。
3. **随机漫游过滤条件无匹配**：例如某组合过滤结果为空时，索书卡提示「该筛选组合暂无馆藏，点击重置过滤条件」。
4. **文学时钟冷启动或全部候选语料被屏蔽**：`literary-clock.json` 为空或当前时段所有命中 `workId` 均处于屏蔽/非公开态时，接口稳定返回内置静态社团题辞兜底，不返回 500 或空白。

## 8. 验收标准

- [ ] `/sitemap.xml` 只包含 `/`、`/home`、`/about`、`/powlshaw`、`/events` 与显式开启 `allow_robots_index = 1` 的公开作品/书房；访问 `/wander` 与 `/archive` 响应均包含 `noindex`；`'prologue'`、`'site-copy'`、`'home'`、`'about'`、`'archive'`、`'wander'`、`'feed'` 七个 `cacheTag` 均按触发事件正确失效。
- [ ] 访问 `/` 门廊扉页渲染清润和纸全屏纯净态（无全局报头与跳过开关），每次刷新从 `prologue.epigraph_pool` 随机抽显短句且 `CLS <= 0.01`（`<noscript>` 正常兜底首句）；点击双分支按钮触发「飞鸟归位」平滑过渡进入 `/home` 或 `/wander`（`prefers-reduced-motion` 下静默直切）；在 `/desk/admin` 修改 `site.copy_overrides` 或 `prologue.epigraph_pool` 后前台即刻刷新生效。
- [ ] 调用 `GET /api/literary-clock` 传入不同本地时区，返回对应本地 `HH:MM` 或十二时辰句并带 `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`；将对应 `workId` 加入 `site_settings['clock.excluded_work_ids']` 或转为 `members_only` 后立即从接口结果消失；语料为空时返回内置兜底句。
- [ ] 对含冷僻字标题的公开正赛与特活作品分别调用 `GET /api/og?v=<hash>`，验证 Node.js Runtime 正常输出「迷你排印封面」PNG（含顶部 `4px` 栏头线、左上届次/赛道 `<TrackGlyph />` 眉题、特活 `--ev-accent` 着色与右下 `48px` 朱印，缩略至 `300px` 宽时顶线与标题仍清晰可辨）且无豆腐块、响应头含 `public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800`；对 `members_only` 作品路径调用 `GET /api/og`，仅返回同版式通用素笺且响应头含 `withPrivateNoStore()`（D56、D65）。
- [ ] 在 `/wander` 移动端（`< 640px`）抽取满 120 字开篇正文的作品，确认索书卡按 `min-height: 240px; height: auto;` 自适应展开无溢出截断；桌面端保持 `7:4` 宽高比。
- [ ] 在 `/archive` 勾选同时「包含科幻（`include_track=scifi`）」与「排除某标签」、切换排序与分页，刷新复制后的 URL 查询串能恢复一致的结果与视图；访问旧别名 `?track=scifi` 自动重定向至 `?include_track=scifi`；同时传入互斥的 `Include`/`Exclude` 时按 `Exclude` 优先并提示；空建书篮默认隐藏，移动端底部槽正确避让 `env(safe-area-inset-bottom)`。
- [ ] 选入含 `quiet_poetry` 竖排诗笺、内嵌插图与自由 CSS 的 3 篇公开作品导出 EPUB 及 `/archive/print` A5 阅读版，确认客户端经 R2 `powlshaw-media` 只读 CORS 白名单正常拉取插图、自由 CSS 已剥离、竖排诗已归一化为居中横排诗行无跨页溢出且 EPUB 通过 `epubcheck` 无报错；将 8 页顺序 A5 测试 PDF 拖入纯前端骑马钉重排工具，输出 A4 横向 PDF 页序为 `(8,1)`、`(2,7)`、`(6,3)`、`(4,5)`。
- [ ] 在 `/archive` 按真实笔名执行 `include_author` 或 `exclude_author` 筛选时，确认不会召回该作者尚处 `is_revealed = 0` 未揭面期的投稿，且 `exclude_author` 使用 `NOT EXISTS (... AND wa.is_revealed = 1)` 绝不误杀未揭面作品或通过总篇数差值泄露归属；在 `⌘K` 弹窗空输入态显示快捷入口、有结果态包含「作者书房（`authors`）」分组、零结果态展示提示，键盘聚焦剧透折叠条时按 `Space`/`→` 展开、`Enter` 跳转。
- [ ] 访问 `404` 与 `403` 页面均正确渲染 `AST-14` 星图迷失彗星局部特写铜版题饰（桌面 `3 --lh`、移动端 `2 --lh`）与 `24px` 墨印 `<BrandMark variant="ink" />`；首页桌面端封面满足 `min-height: clamp(420px, 62vh, 640px)` 且首屏底沿自然露出下方「近期新作」`2px` 栏头线，`/archive` 刊头与 `ControlStrip` 衔接处无双 `2px` 叠线（D58、D62）。

## 9. 相对 V4 的变更

1. **新增 `bulletins` 表与归属界定**：将 V4 首页简讯从硬编码/隐含配置具象化为独立 `bulletins` 表，其他首页可调参数统一纳入 `01` `site_settings`。
2. **严格对齐全站 `noindex` 策略（D05）**：`/wander`、`/archive` 改为默认 `noindex`，新增 `/sitemap.xml` 精确输出白名单；明确 `/api/search` 登录态响应隔离 `withPrivateNoStore()`。
3. **修正合订本 PDF 两步接力方案（D21）**：纠正 V4 认为 `Paged.js + pdf-lib` 可直接从 HTML 合成中文矢量 PDF 的不可行设计，改为 `Paged.js` 浏览器 `@page A5` 原生打印 + 纯前端 `pdf-lib` 骑马钉拼版重排器；限定单次最多 50 篇并纳入 `epubcheck` 校验。
4. **补充无障碍平面图替代与隔离马甲 RSS 约束**：明确 `/about` 平面案内图需配语义文本列表替代，明确各 RSS 源严禁漏出 `members_only` 摘句与隔离马甲关联。
5. **V5.6 修订要点（D55、D56）**：① 文学时钟改由轻量 API `GET /api/literary-clock` 结合浏览器本地时区与 `site_settings['clock.excluded_work_ids']` 实时过滤输出；② 明确合订本客户端 EPUB/PDF 拉取作品插图依赖 `01` R2 `powlshaw-media` 只读来源 CORS 白名单；③ 检索前端对齐 `01` 双列保序中文 FTS5（`body_seg_tokens` + 保序 `body_bigram_tokens`）与 `search_documents.plain_excerpt_text` 自然中文高亮摘录，消除跨章假阳性并确保未揭面作品仅匹配阶段代号（D55）；④ 显式命名 `GET /api/og` 并锁定 Node.js Runtime，提供发布期预渲染入 R2 或常用 3500 字基础子集 + 运行时按需拉取 R2 WOFF 分片的冷僻字二级兜底，区分公开 OG 缓存头（`?v=<hash>` + `public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800`）与私密素笺 `withPrivateNoStore()`（D56）；⑤ `§6` 显式声明并严格对齐 `01` `cacheTag` 注册表的 `'home'`、`'about'`、`'archive'`、`'wander'`、`'feed'` 五个标签。

### 相对 V5.6 的变更（V5.7 修订要点）

1. **索书卡移动端自适应高度与 `exclude_author` 盲审 SQL 定稿（P0-3、P0-4）**：`/wander` 索书卡桌面端保持 `7:4` 宽高比，`< 640px` 移动端改为 `min-height: 240px; height: auto;` 防止 120 字正文截断；`/archive` 显式规定 `exclude_author` 必须使用 `NOT EXISTS (SELECT 1 FROM work_authors wa WHERE wa.work_id = w.id AND wa.author_id = ? AND wa.is_revealed = 1)`，严禁 `INNER JOIN ... AND is_revealed = 1` 误杀未揭面作品或通过总篇数差值反推归属。
2. **赛道参数、枚举与收录字段跨文档对齐（P1-1、P1-4）**：全站 `/archive` 赛道参数统一为 `include_track`（保留 `?track=` 兼容别名重定向），赛道枚举统一为 `fantasy | scifi | out_of_comp | special`（清除 `sf` 简写）；`sitemap.xml` 书房收录字段名统一为 `allow_robots_index`。
3. **数据外键、文学时钟缓存与冷启动兜底（P1-5）**：`bulletins.author_user_id` 显式补全 `ON DELETE RESTRICT`；`GET /api/literary-clock` 增设边缘短缓存 `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`，明确依赖 `literary-clock.json` 中确定性 `workId` 执行 D22 实时过滤，并补全语料为空时的静态题辞冷启动兜底。
4. **`⌘K` 检索、`/archive` 体验与异常页对齐（P1-5）**：`⌘K` 补充「作者书房（`authors`）」分组、空输入快捷入口、零结果提示及剧透折叠条键盘交互（`Space`/`→` 展开、`Enter` 跳转）；`/archive` 补充排序维度与 URL 参数、`Include`/`Exclude` 互斥校验、分页/增量加载策略、空建书篮隐藏及移动端 `env(safe-area-inset-bottom)` 避让；`§3.4` 明确 `403` 页与 `404` 页共用 `AST-14` 题饰（与 `02 §R5.3` 对齐）。

### 相对 V5.7 的变更（V5.8 修订要点）

1. **封面大数字流体防碰撞与归档筛选条层级升级（P1-3、P2-1，D43、D57）**：首页封面大数字由硬锁 `≥ 160px` 改为 `clamp(88px, 14vw, 176px)` 杜绝休赛期 3 位数与 `120px` 浑天仪碰撞；特活小字眉题对齐 `--ev-accent-ink`；`/archive` 顶部包含/排除多维筛选条套用 `02` `ControlStrip`（`2px` 顶墨线 + `--bg-subtle` 底纹）消除线框疲劳。

### 相对 V5.8 的变更（V5.9 修订要点）

1. **首页排印封面黄金开本、3+9 非对称骨架与三级线制（D58、D62）**：桌面端首页封面设 `min-height: clamp(420px, 62vh, 640px)` 三段式垂直撑开（右上题饰放宽至 `clamp(96px, 12vw, 160px)`，首屏底沿露出「近期新作」`2px` 栏头线）；首页下方各段与 `/about` 宪章正文启用 `3 + 9` 非对称季刊骨架；`/wander`、`/archive`、`404/403` 题饰高度升至桌面/平板 `3 --lh`（移动端 `2 --lh`），`/archive` 刊头紧邻 `ControlStrip` 时自动省略刊头底线防双 `2px` 叠线。
2. **动态 OG「迷你排印封面」改版与检索高亮令牌对齐（D59、D63、D65）**：`GET /api/og` 废除在聊天缩略图中消失的 `1px` 双细线框，升级为顶部 `4px` 主墨栏头线 + 左上届次/赛道 `<TrackGlyph />` 眉题 + 大号标题 + 右下 `48px` 朱印的「迷你排印封面」（特活自动套用 `--ev-accent`）；`⌘K` 检索命中高亮绑定 `02` `--hl-bg` 固定藤黄派生色并对齐 `400ms` 延迟纯排印加载态。

### 相对 V5.9 的变更（V5.10 / V5.10.1 门廊扉页、可调文案与核验收口要点）

1. **新增独立门廊扉页 `/` 与随机短句抽取库（D66）**：增设 `§3.0` 定义独立布局组 `app/(prologue)` 全屏纯净态门廊（方案 A 清润和纸 `--bg-editorial`、不设跳过开关、`prologue.epigraph_pool` 每次访问随机抽句、`GateFrameButton` 双分支直达 `/home` 与 `/wander`、仪式 ④「飞鸟归位」基于 `<ViewTransition>` + `<Link transitionTypes={['bird-return']}>` 共享元素过渡）；原四段式季刊首页迁至 `/home`，页脚 `Colophon` 补齐 `[ 返扉页 ]` 链接，`/sitemap.xml` 与公开缓存标签补齐 `/home`、`'prologue'` 与 `'site-copy'`。
2. **全站文案可手动调整与 V5.10.1 收口（D67）**：门廊及全站界面文案统一收口至 `apps/web/src/config/site-copy.ts` 并支持 `/desk/admin` 经 `site_settings['site.copy_overrides']` 实时覆写；`/wander` 补齐客户端 Fisher-Yates 洗牌袋与 `sessionStorage` 去重；`WorkIndexRow` 行间细线与 `02` 对齐为半透明实线/SVG 细点线。
