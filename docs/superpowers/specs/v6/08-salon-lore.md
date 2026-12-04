# 08 讨论室（短笺 / 长谈双空间）、文学实验室与世界观共创馆（V6.0.0）

> 阶段：P6b ｜ 依赖：01、02、03、04、05、07、09 ｜ 关联决策：D05、D10、D13、D17、D22、D26、D35–D37、D40、D41、D45、D46、D48、D49、D51、D57、D58、D60–D62、D64、D65
> 状态：draft (2026-12-04) ｜ 取代：`v5/08-salon-lore.md`
> **V6 变更**：① 讨论室按「表达尺度」二分（短笺 `/salon/notes` / 长谈 `/salon/threads`），主页为双舱门廊；② 世界观 `/lore` 收编为 `/lab/lore` 子栏，三态保留；③ 底色去黄，改用明度分舱。**数据表（`salon_posts`/`salon_replies`/`lore_*`）与治理规则整体继承。**

## 1. 目标与范围

本模块定义「公共讨论室（`/salon`）」单一纯文字流与「世界观共创馆（`/lore`）」的四态演进机制（含单人维护友好的**一期核心 / 二期可选插拔分层**）、多架空宇宙三栏词条结构、正典/演绎分层权限、修订回滚以及词条与小说双向反链。

**不在本模块范围**：活动专属评议板块归 `06`；单篇作品内部斜杠块与媒体存储底座归 `04` 与 `01`；单篇/共读正文内批注流归 `07`。

## 2. 使用场景

1. 作为社团成员，我要在讨论室发布创作手账、技法漫谈或活动/共读提案，并把在作品里划到的惊艳句子一键摘入客厅（或私密抽屉）。
2. 作为新世界观企划发起人，我要在筹备期将世界观馆切换为「灰测态」，让访客看见暗夜弦月预告扉页（且社交分享链接预览不报错），同时让白名单共建者登录后提前录入核心正典词条。
3. 作为世界观共创成员，我要基于正典锚点编写演绎支线词条，并在不小心改错时对比历史修订快照一键回滚；当某企划完结后，管理员可将其转为只读归档态长期馆藏。
4. 作为读者，我要在阅读词条时直接点击底部聚合的关联小说列表去读故事，或在读小说遇到设定词时悬停查看词条预览卡。

## 3. 界面

### 3.1 讨论室双空间（`/salon`、`/salon/notes`、`/salon/threads`）

#### 3.1.1 拆分为什么

V5 把「书单 / 长评 / 短讯 / 提案」当作并列体裁，导致发帖前必须先选「我这是哪一种」，把轻动态逼成了正式投稿。V6 改为**按表达尺度二分**：

| 空间 | 尺度 | 参照 | 路由 |
| --- | --- | --- | --- |
| **短笺** | 简短、轻巧、无标题 | Mastodon / Substack Notes / 长毛象式 | `/salon/notes` |
| **长谈** | 长文本、可讨论、可引用 | 论坛 / TROW / 豆瓣式 | `/salon/threads` |

书单、长评、提案都**不再作为体裁**，而是长谈里的一种内容——由正文自然承载，不强制模板。

#### 3.1.2 主页 = 门廊（`/salon`）

两舱并列（`>= 1024px` 左右并列；`< 1024px` 上下堆叠）。每舱只展示两样东西：**入口**与**最新 3–5 条动态摘要**。

| 舱 | 底 | 结构线 | 入口 |
| --- | --- | --- | --- |
| 短笺 | `--bg-notes` | `2px` 石板灰顶线 | `[ 进入短笺 → ]` |
| 长谈 | `--bg-tray` | `2px` 深黛墨顶线 | `[ 进入长谈 → ]` |

**这是「纯白之后区分度太低」的解法**：不是靠加深底色，而是靠**明度阶差 + 顶线粗细/深浅 + 内部白块边框**三重区分。

#### 3.1.3 内部条目统一形态

每条为独立 `--bg-sheet` 白块：
- `10px` 雾色间隙（`--bg-canvas` 透出）。
- `1px var(--border-hair)` 边框。
- 若锚定作品：嵌入 `--bg-inset` 凹槽的锚定条（`《篇名》· 作者 · 已读/想读/短评`）。
- 左侧 `3px var(--accent-disp)` 竖线为可选强调（仅用于楼主/被引用条目）。

#### 3.1.4 短笺（`/salon/notes`）功能

- 无标题直发，上限 280 字。
- 支持：引用转发、单层回复、点赞（无积分）。
- 时间流倒序，`<= 30` 条一页，游标分页。
- 不做「热门」排序（非目标）。

#### 3.1.5 长谈（`/salon/threads`）功能

- 标题 + 正文，正文可用 `/sidenote`、`/heimu`、`/fold` 等既有斜杠块。
- `#01` / `#02` 楼层号；单层回复（禁二层嵌套，L0 继承）。
- 划词引用：选中正文任意片段 → 生成带出处引述块。
- `只看楼主`、`跳至最新`、草稿自动保存。
- 作品锚定：可在正文任意位置插入作品卡片（跳转单篇）。
- 补回豆瓣式作品状态标记（已读 / 想读 / 短评）+ 个人「破晓文章单」（可一键成书，见 `09` 合订本）。

### 3.2 文学实验室与世界观共创馆（`/lab`、`/lab/lore`）

- `/lab` 为一级占位入口，一期只呈现：五维能力引擎说明、`rule_snapshots` 规则快照浏览、`event_match_groups` 对战矩阵、`vote-counts` 计分、世界观入口。
- **`/lore` 收编为 `/lab/lore`**，不单独占一级路由。
- 三态保留（`site_settings['lore.mode']`）：
  - `hidden`：入口不渲染，直访 `404`。
  - `teaser_gray_test`：入口页返 `200` + `noindex`；深层词条返 `403`。
  - `public_open`：全量可读。
- 媒体鉴权沿用 `/api/media/lore/*`。

### 3.2 世界观共创馆（`/lore`）

根据配置呈现四种状态：
1. `hidden`：主导航隐藏入口；直接访问返回 404 引导页（`admin` 可在后台预览）。
2. `teaser_gray_test`：未登录或非白名单用户访问入口 `/lore` 预告扉页时返回 **HTTP `200` + `noindex`** 并展示暗夜弦月预告扉页（`AST-20` 几何纹章 + 企划导语，确保外链分享预览不报错且零词条数据外流）；访问任意深层词条页或配图路由直接返回**真 HTTP `403`**；白名单共建者与 `admin` 登录后直接穿透进入真实设定工作区。
3. `public_open`：全网公开可读，面向全体受邀成员开放共创。
4. `archived_readonly`（宇宙完结只读归档态）：完结企划冻结所有普通成员编辑与新建入口，全网（或受邀成员）仍可正常浏览词条、修订记录与小说反链，页眉展示 `〔已完结归档 · 只读〕` 徽印（仅 `admin` 可解冻或紧急修订）。

- **单人维护分期插拔架构与设定馆三栏布局（`/lore/[universe]/[entrySlug]`，对齐内书三栏令牌与沉浸报头，D35、D45）**：
  - **一期核心交付（默认开启）**：轻量单层或有限层级（建议 `≤ 2–3` 层）目录树、正典/演绎分层权限、版本乐观锁与修订回滚、手动 `[[双链词条]]` 悬停预览、作者手动关联小说（`author_tagged`）；
  - **二期可选插拔模块（按单宇宙/全局开关启用，一期界面隐藏入口）**：时空坐标轴总览视图（`era_axis_config_json` / `era_order`）、地图坐标标点（`map_coord_json`）与全站作品发布/新增词条自动反链扫描（`auto_detected`）；
  - **沉浸阅读控制壳层（`.ps-system-ui`，对齐 `02 §R6` `(book)` 路由组规约，D45、D57）**：`≥ 640px` 按输入精度采用 `34px`（`pointer: fine`）或 `44px`（`pointer: coarse` 触控平板）阅读眉栏 + `64px` 主栏，`< 640px` 移动端首屏直接合并为 **`48px` 单栏沉浸报头**；承载独立架空宇宙切换索引签、（二期启用时展示的）「时空坐标轴」总览入口、字号/昼夜切换及底沿 `1px --ws-accent` 进度线；向下滚过一屏后键鼠桌面收起 `64px` 主栏并常驻 `34px` 眉栏，移动/触控平板整组上收仅留 `1px` 进度线（上滑 `≥ 48px` 或底边轻触唤出，废除触顶恢复手势）；
  - **左栏（`--col-nav: 13.5rem [216px]`，`xl ≥ 1280px` 展开，可收折）**：一期为单层或有限层级目录树（地区 / 势力 / 纪年 / 人物 / 器物）；
  - **中栏（`--measure-book: clamp(32em, 40em, 720px)`）**：遵循 `02` 文库本开本留白（桌面天头 `3 --lh`、地脚 `4 --lh`；`1280px–1439px` 三栏同时展开时书口自适应收至 `1.5rem` 并钳制书页外盒宽 `≤ 720px` 保 `[A+] 21px` 零溢出，D64），排印词条正文（支持受控内嵌配图与 `media_assets.is_bright` 夜间精准柔化及 `data-paperize` 线稿纸色化、`/heimu` 黑幕、手动 `[[双链词条]]` 悬停预览卡遵循 `02` 基线兼容 `aria-describedby` + `role="tooltip"` 规范，章节分隔采用 `<Fleuron />` `❧ / ⁂ / 〇〇〇` 内联 SVG，D60、D61）与版本历史入口；
  - **右栏（`--col-aside: 15.5rem [248px]`）**：`1px` 馆藏元数据框（`infobox_json`）、层级微印 `〔正典 Canon〕` / `〔演绎 Apocrypha〕`（新立或晋升正典 `7` 天内按词条 ID `localStorage` 触发单次 `320ms` 盖印仪式，既有归档词条静默渲染，D41）以及（二期启用时的）时空坐标徽标；
  - **文末反链区**：底部以 `WorkIndexRow` 聚合关联本词条的站内公开小说。

## 4. 交互与业务规则

### R1 讨论室单一流排序、四签收束、未揭面防掉马、治理与动静分离

- **排序与置顶决策**：置顶帖（`is_pinned = 1`）优先置顶；其余帖子默认按 `last_activity_at DESC`（最近回复或发帖时间）排序，确保长周期 `[提案]` 与技法 `[漫谈]` 在单一流中不被瞬间沉底；同时提供 `[按发帖时间]`（`created_at DESC`）切换，便于连续浏览 `[手账]` 日记。
- **四前缀签边界收束与 `[提案]` 状态流转**：
  - `[提案]` 帖启用 `proposal_status` 状态流转（`open` 征集中 → `adopted` 已立项 / `archived` 已归档），由 `admin` / `curator` 操作状态变更，并可关联落地至 `05` 活动立项或 `07` 共读书目创建，形成讨论到执行的闭环；
  - `[摘句]` 与 `07` 共读气泡保持**单向引流、不割裂**：读者在作品或共读章节划句时可单向一键投递为客厅 `[摘句]` 卡片，卡片回链原篇/原章以引流更多成员进入正文共读，不做客厅回复与共读气泡之间的双向数据同步。
- **单层回复、限时编辑、举报折叠与写接口限流**：
  - `salon_replies` 不设父回复字段，严禁楼中楼嵌套；回复成功后递增 `salon_posts.replies_count` 与刷新 `last_activity_at`，并向主帖作者触发 `salon_replied` 通知（D10，排除作者本人）。讨论室发帖、编辑与单层回复写接口统一接入 `01` `action_rate_limits` 限流守卫，防止刷屏与异常高频写入；
  - **限时编辑（`updated_at`）**：发帖人仅可在发布后 `30` 分钟内（或尚无他人回复前）编辑主帖标题与正文，保存时刷新 `updated_at` 并在前端标注「已编辑」；超期锁定编辑权限，防止长周期讨论中途篡改原意；
  - **置顶与举报折叠治理**：`admin` 可切换 `is_pinned` 置顶；任何登录 `member` 可举报违规/剧透主帖（写入站内治理队列），`admin` 确认后可将主帖置为 `is_collapsed = 1` 并填写 `collapsed_reason`（正文默认折遮，保留审计记录）。
- **`cacheComponents` 外刊静态壳与动态流分离**：在 Next.js 16 `cacheComponents` 架构下，`/salon` 将外刊页眉（`AST-11` 题饰）、筛选前缀索引签、排序条及页面框架固化为可静态缓存的外刊静态壳，正文时间流包裹在**等高骨架 `<Suspense>` 边界**内实现动态私有流分离——未登录走公开缓存流，持 `ps_session` 的登录成员在 `<Suspense>` 内走 `withPrivateNoStore()` 动态合并查询 `public` 与 `members_only` 帖子流，严格保持 `CLS <= 0.01`。
- **一键摘句权限、未揭面防掉马与 D22 O(1) 级联下架**：
  - **索引列 `source_work_id` 支撑 O(1) 级联**：所有源自站内作品的 `[摘句]` 帖在创建时，除写入 `source_ref_json` 外，必须同步写入索引列 **`salon_posts.source_work_id`**（`FK → works.id ON DELETE SET NULL`）。当源作品日后经管理员下架转为 `members_only`（D22）时，后台短事务直接通过 `WHERE source_work_id = :workId` 执行 **O(1) 索引定位级联**，将其全部关联 `[摘句]` 贴及对应 `search_documents` 降级为 `visibility = 'members_only'` 并登记刷新 `salon` 缓存与 RSS，彻底避免全表扫描 `source_ref_json`；
  - **未揭面作品（`work_authors.is_revealed = 0`）摘句防掉马红线**：当源作品处于匿名/未揭面阶段（存在 `work_authors.is_revealed = 0`）时，摘入 `/salon` **严禁暴露作者真实笔名**——服务端在创建 `[摘句]` 时强制校验 `work_authors.is_revealed`：未揭面前禁止以真实笔名或公开发布摘句（仅允许降级为仅展示 `stage_alias_code` 阶段代号的 `members_only` 内部摘句，或直接拦截 `public` 摘句直至活动正式揭面），且渲染时严禁回查未揭面作者的真实 `authors.name`；
  - 从公开且已揭面的原创作品（`works.visibility = 'published'` 且已揭面）划选句子点 `[+ 摘入客厅]`，生成 `visibility = 'public'` 的 `[摘句]` 贴；
  - 从 `members_only` 私有作品或**受版权限制的独立共读书籍章节（`reading_chapters`）**划选句子时，界面禁止投递至公开讨论室流，仅允许选择「存入本人私密抽屉（`03`）」或发表为 `visibility = 'members_only'` 内部摘句（仅登录受邀成员可见且禁止进入公开缓存与公共 RSS）。
- **主帖与回复删除治理（D49）**：主帖与回复均支持发言者本人及 `admin` 删除——无他人回复的主帖直接物理删除并清理 `search_documents`；已存在他人回复的主帖由帖主删除时执行软删（置 `deleted_at = now`、正文渲染 `[帖主已移除正文]`，`admin` 可级联移除整帖）；单层回复删除后同步递减 `salon_posts.replies_count`。

### R2 世界观四态联动、灰测状态码与白名单控制

- 全局导航开关由 `01` `site_settings['lore.mode']`（`'hidden' | 'teaser_gray_test' | 'public_open'`）控制，优先级高于单宇宙设置：
  - 当全局为 `hidden` 时，外部入口全部关闭；
  - 当全局为 `teaser_gray_test` 时，仅当访问者属于任意宇宙 `gray_test_user_ids_json` 白名单（或 `admin`）方可穿透读取对应灰测宇宙；其余未登录与非白名单访客访问 `/lore` 入口预告扉页时返回 **HTTP `200` + `X-Robots-Tag: noindex, nofollow`**（避免社交分享与链接预览报错，且页面零词条数据），访问任意深层词条页（`/lore/[universe]/[entrySlug]` 等）或配图路由时一律返回**真实 HTTP `403`**；
  - 当全局为 `public_open` 时，每个宇宙仍可独立维持自己的 `visibility_state`（`'hidden' | 'teaser_gray_test' | 'public_open' | 'archived_readonly'`），允许既有宇宙公开或完结只读归档的同时，新筹备宇宙单独处于 `teaser_gray_test` 筹备中；
  - 当单宇宙处于 **`archived_readonly`**（宇宙完结只读归档态）时，全站可读且缓存策略与 `public_open` 一致，但所有面向普通成员与主创的新建/编辑/回滚写接口一律返回 HTTP `403`（仅 `admin` 可切换状态或执行紧急订正）。

### R3 正典/演绎治理、配图鉴权、乐观锁、全量快照与二期反链门禁（D48、D51）

- **分层编辑权限与配图存储鉴权（D51）**：
  - `canon_tier = 'canon'` 且 `edit_policy = 'curators_only'` 的词条，仅 `curator`、`admin` 及该宇宙设定主创（命中 `lore_universes.lead_user_ids_json`）可编辑；
  - `canon_tier = 'apocrypha'`（演绎）词条，全体登录 `member` 均可创建或编辑修订（宇宙处于 `archived_readonly` 时除外）；
  - **世界观词条配图存储键与专用路由（D51）**：词条配图统一经 `01` `powlshaw-staging` + `upload_jobs` 状态机入库至正式私有桶 `powlshaw-media`，存储键规范升级为 **`lore-media/<universeId>/<randomUuid>.<ext>`**（使用纯随机 UUIDv4/nanoid）并登记至 `01` `media_assets` 表，正文与元数据统一引用专用逻辑路由 **`GET /api/media/lore/[universeId]/[file]`**；该路由每次响应均实时校验 `site_settings['lore.mode']` 与目标宇宙的 `lore_universes.visibility_state / gray_test_user_ids_json`，彻底封堵灰测期设定图经直链或猜测路径越权外泄。
- **修订乐观并发锁、完整元数据快照与近 30 条裁剪**：
  - `lore_entries` 通过 **`version`**（`INTEGER NOT NULL DEFAULT 1`）字段实施乐观并发锁：编辑提交必须携带读取时的 `version`，服务端在写事务内执行 `WHERE id = :id AND version = :expectedVersion` 并原子递增 `version = version + 1`；若版本不匹配则返回 `409 Conflict` 并提示最新修订差异，防止多人协作修订世界观词条时静默覆盖；
  - 每次保存成功均生成一条完整的 `lore_revisions` 快照——除标题、HTML、源码与信息框外，**同步快照 `aliases_json`、`parent_id`、`canon_tier`、`era_order` 与 `map_coord_json`**，确保回滚时可无损恢复词条层级、双链别名、正典状态与时空坐标；`curator`/`admin`/宇宙主创（或演绎词条编辑成员）可对比 Diff 并一键回滚（回滚同样校验 `version` 并产生新快照）；
  - **近 30 条快照裁剪**：单条词条的 `lore_revisions` 最多保留最近 **30 条**快照（每次写入新快照时顺带清理超出近 30 条的最旧历史记录），控制单人运维下的数据库体积增长。
- **别名双链单层预览与防剧透脱敏**：词条中书写 `[[词名]]` 时优先精确匹配同宇宙内的 `title` 或 `aliases_json`，渲染为松烟青双链并绑定悬停预览卡片（包含词条标题、正典/演绎徽标及前 120 字摘要）。**悬停预览严格限制单层展开（禁止在预览卡内递归解析或触发次级双链，彻底防止词条循环引用导致无限请求或渲染死循环）**；若预览摘要或关联作品处于未揭面态（`is_revealed = 0`）或剧透/黑幕态（含 `/heimu` 或 `is_spoiler_zone = 1`），强制执行阶段代号脱敏与剧透折叠。
- **小说反链（`work_lore_links`）、二期自动扫描与短别名门禁（D48）**：
  - `author_tagged`（一期核心）：作者在 `04` 编辑器主动勾选关联宇宙（写入 `works.lore_universe_id`）与指定词条，立即建立强绑定；
  - `auto_detected`（二期可选插拔模块）：
    1. **作品保存扫描**：仅当作品在 `04` `works.lore_universe_id` 显式声明关联某一架空宇宙且该宇宙开启自动反链时，保存发布时扫描正文纯文本匹配该宇宙词条 `title` 或 `aliases_json`，自动写入 `auto_detected` 关联；作者可在设置页勾选 `is_hidden_by_author = 1` 隐藏误匹配条目；
    2. **新增词条反向回扫**：当宇宙内新增词条或补充新别名时，触发轻量异步反向回扫任务，仅扫描已声明 `works.lore_universe_id = :universeId` 的作品集补建 `auto_detected` 关联（尊重既有 `is_hidden_by_author = 1` 记录不重复复活）；
    3. **`≥ 3` 字短别名防误匹配门禁**：自动反链扫描强制跳过有效字符长度 **`< 3` 字**（去除空白与标点后的汉字/字母数）的词条名与别名，防止单字/双字高频通用词引发大面积误匹配污染（`≤ 2` 字核心词条仍支持 `author_tagged` 手动绑定与词条内显式 `[[双链]]`）；
  - 词条底部反链严格校验源作品可见性（未登录仅列 `works.visibility = 'published'`，登录成员可见 `members_only` 但附私有头）及 `work_authors.is_revealed`（未揭面作品仅印 `stage_alias_code` 阶段编号，绝不泄露真实笔名）。

## 5. 数据

本模块拥有 6 张核心业务表：

### 5.1 `salon_posts`（讨论室主帖表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `user_id` | TEXT | NOT NULL FK → `users.id` | 发帖用户 |
| `author_id` | TEXT | NULLABLE FK → `authors.id` | 选用笔名（隔离马甲兼容） |
| `display_name` | TEXT | NOT NULL | 展示名称 |
| `prefix_tag` | TEXT | NOT NULL | `'漫谈' \| '手账' \| '摘句' \| '提案'` |
| `proposal_status` | TEXT | NULLABLE | 仅 `[提案]` 帖启用：`'open' \| 'adopted' \| 'archived'`（对接 `05`/`07` 立项） |
| `title` | TEXT | NULLABLE | 标题（手账与摘句可为空） |
| `body_markdown` | TEXT | NOT NULL | 正文源码 |
| `body_html` | TEXT | NOT NULL | 消毒后正文 |
| `source_work_id` | TEXT | NULLABLE FK → `works.id ON DELETE SET NULL` | 摘句源作品索引列，支撑 D22 下架 O(1) 级联（V5.7 新增） |
| `source_ref_json` | TEXT | NULLABLE | Zod: `{ targetType, targetId, title, slug, chapterIndex?, quoteText, url }` |
| `visibility` | TEXT | NOT NULL DEFAULT `'public'` | `'public' \| 'members_only'` |
| `is_pinned` | INTEGER | NOT NULL DEFAULT 0 | 管理员置顶标记（V5.7 新增） |
| `is_collapsed` | INTEGER | NOT NULL DEFAULT 0 | 举报审核后折叠标记（V5.7 新增） |
| `collapsed_reason` | TEXT | NULLABLE | 折叠原因说明（V5.7 新增） |
| `replies_count` | INTEGER | NOT NULL DEFAULT 0 | 回复数缓存 |
| `deleted_at` | TEXT | NULLABLE | 含回复主帖的软删除 UTC 时间（D49） |
| `updated_at` | TEXT | NULLABLE | 限时编辑更新时间（V5.7 新增） |
| `last_activity_at` | TEXT | NOT NULL | 最后活跃时间 |
| `created_at` | TEXT | NOT NULL | 发帖时间 |

索引：`idx_salon_posts_activity (visibility, is_pinned DESC, prefix_tag, last_activity_at DESC)`、`idx_salon_posts_source_work (source_work_id)`。

### 5.2 `salon_replies`（讨论室单层回复表，V5 新增）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `post_id` | TEXT | NOT NULL FK → `salon_posts.id ON DELETE CASCADE` | 所属主帖 |
| `user_id` | TEXT | NOT NULL FK → `users.id` | 回复用户（对外 DTO 剥离） |
| `author_id` | TEXT | NULLABLE FK → `authors.id` | 选用笔名 |
| `display_name` | TEXT | NOT NULL | 展示名称 |
| `content_html` | TEXT | NOT NULL | 消毒后单层回复 |
| `created_at` | TEXT | NOT NULL | 回复时间 |

索引：`idx_salon_replies_post (post_id, created_at ASC)`。无父回复字段。

### 5.3 `lore_universes`（架空宇宙主表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `slug` | TEXT | UNIQUE NOT NULL | 宇宙标识 |
| `name` | TEXT | NOT NULL | 宇宙名称 |
| `description_md` | TEXT | NOT NULL DEFAULT `''` | 简介导语 |
| `visibility_state` | TEXT | NOT NULL DEFAULT `'teaser_gray_test'` | `'hidden' \| 'teaser_gray_test' \| 'public_open' \| 'archived_readonly'`（V5.7 新增完结只读归档态） |
| `lead_user_ids_json` | TEXT | NOT NULL DEFAULT `'[]'` | Zod: `z.array(z.string())`（宇宙设定主创 `users.id` 列表，可编辑正典词条） |
| `gray_test_user_ids_json` | TEXT | NOT NULL DEFAULT `'[]'` | Zod: `z.array(z.string())`（灰测期白名单共建者） |
| `era_axis_config_json` | TEXT | NOT NULL DEFAULT `'[]'` | 纪年刻度轴定义（二期可选模块） |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | 排序 |
| `created_at` | TEXT | NOT NULL | 创建时间 |

### 5.4 `lore_entries`（世界观词条表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `universe_id` | TEXT | NOT NULL FK → `lore_universes.id` | 所属宇宙 |
| `parent_id` | TEXT | NULLABLE FK → `lore_entries.id` | 左侧目录树父节点（一期建议单层或 `≤ 2–3` 层有限层级） |
| `slug` | TEXT | NOT NULL | 词条路径 |
| `title` | TEXT | NOT NULL | 词条名 |
| `aliases_json` | TEXT | NOT NULL DEFAULT `'[]'` | Zod: `z.array(z.string())`（双链别名；二期自动反链仅扫描 `≥ 3` 字别名） |
| `canon_tier` | TEXT | NOT NULL DEFAULT `'apocrypha'` | `'canon' \| 'apocrypha'` |
| `edit_policy` | TEXT | NOT NULL DEFAULT `'all_members'` | `'curators_only' \| 'all_members'` |
| `infobox_json` | TEXT | NOT NULL DEFAULT `'[]'` | Zod: `Array<{ key, value }>` |
| `content_markdown` | TEXT | NOT NULL DEFAULT `''` | 词条源码 |
| `content_html` | TEXT | NOT NULL DEFAULT `''` | 消毒后 HTML（含受控配图与双链） |
| `era_order` | INTEGER | NULLABLE | 纪年排序权重（二期可选模块） |
| `map_coord_json` | TEXT | NULLABLE | Zod: `{ x, y, regionLabel }`（二期可选模块） |
| `version` | INTEGER | NOT NULL DEFAULT 1 | 乐观并发锁版本号（保存时校验并原子递增，冲突返 409 防多人协作静默覆盖） |
| `updated_at` | TEXT | NOT NULL | 更新时间 |
| `created_at` | TEXT | NOT NULL | 创建时间 |

唯一约束：`uniq_lore_entry_slug (universe_id, slug)`。

### 5.5 `lore_revisions`（词条修订历史表，单词条保留近 30 条快照）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `entry_id` | TEXT | NOT NULL FK → `lore_entries.id ON DELETE CASCADE` | 词条 |
| `editor_user_id` | TEXT | NOT NULL FK → `users.id` | 编辑者 |
| `editor_display_name` | TEXT | NOT NULL | 记录展示名 |
| `snapshot_title` | TEXT | NOT NULL | 标题快照 |
| `snapshot_aliases_json` | TEXT | NOT NULL DEFAULT `'[]'` | 双链别名快照（V5.7 补齐） |
| `snapshot_parent_id` | TEXT | NULLABLE | 目录父节点快照（V5.7 补齐） |
| `snapshot_canon_tier` | TEXT | NOT NULL DEFAULT `'apocrypha'` | 正典/演绎层级快照（V5.7 补齐） |
| `snapshot_era_order` | INTEGER | NULLABLE | 纪年排序权重快照（V5.7 补齐） |
| `snapshot_map_coord_json` | TEXT | NULLABLE | 地图坐标快照（V5.7 补齐） |
| `snapshot_html` | TEXT | NOT NULL | HTML 快照 |
| `snapshot_markdown` | TEXT | NOT NULL | 源码快照 |
| `snapshot_infobox_json` | TEXT | NOT NULL | 信息框快照 |
| `revision_note` | TEXT | NOT NULL DEFAULT `''` | 修订摘要 |
| `created_at` | TEXT | NOT NULL | 快照时间 |

索引：`idx_lore_revisions_entry (entry_id, created_at DESC)`（用于近 30 条快照保留与裁剪）。

### 5.6 `work_lore_links`（词条与小说双向关联表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `entry_id` | TEXT | NOT NULL FK → `lore_entries.id ON DELETE CASCADE` | 词条 |
| `work_id` | TEXT | NOT NULL FK → `works.id ON DELETE CASCADE` | 作品 |
| `link_source` | TEXT | NOT NULL | `'author_tagged' \| 'auto_detected'`（`auto_detected` 归二期可选模块） |
| `is_hidden_by_author` | INTEGER | NOT NULL DEFAULT 0 | 作者是否隐藏误匹配 |

唯一约束：`uniq_work_lore (entry_id, work_id)`。

## 6. 权限、缓存与 SEO

- **`/salon` 外刊静态壳与 `<Suspense>` 动态私有流分流（D26）**：输出 `noindex, nofollow`（D05）。在 `cacheComponents` 下采用外刊静态壳 + 等高 `<Suspense>` 动态流分离：
  - **未登录 `guest`**：`<Suspense>` 内部读取公开 `'use cache'` + `cacheTag('salon')`（仅查询 `visibility = 'public'`）；
  - **持 `ps_session` 的登录 `member`**：由 `src/proxy.ts` 注入 `withPrivateNoStore()`，在 `<Suspense>` 内**服务端直接合并查询 `visibility IN ('public', 'members_only') ORDER BY is_pinned DESC, last_activity_at DESC` 分页 SSR 直出**，彻底消除客户端二次插行引发的 CLS 与时间流分页撕裂。
  - 发帖、限时编辑与单层回复写接口统一接入 `01` `action_rate_limits` 限流。
- **`/lore` 页面与词条配图专用路由（D51）**：
  - `public_open` 与 `archived_readonly` 态宇宙：经 `src/proxy.ts` 预检放行后全网公开只读，走 `'use cache'` + `cacheTag('lore:' + universeSlug)`，输出 `noindex, nofollow`（D05）；`archived_readonly` 态所有普通成员写接口返回 HTTP `403`。
  - `teaser_gray_test` 态宇宙：在首字节由 `src/proxy.ts` 校验白名单——
    - **入口预告扉页（`/lore` 根路径及宇宙预告入口）**：对未登录与非白名单访客直接内部 `NextResponse.rewrite('/_lore-teaser', { status: 200, headers: noindexPrivateHeaders })` 返回 **HTTP `200` + `X-Robots-Tag: noindex, nofollow`** 与暗夜弦月预告扉页（确保链接预览正常渲染且零词条数据外流）；
    - **深层词条页（`/lore/[universe]/[entrySlug]` 等任意具体词条路径）**：对未登录与非白名单访客直接内部 `NextResponse.rewrite('/_forbidden', { status: 403, headers: privateHeaders })` 返回**真实 HTTP `403`**（D26）；
    - 白名单共建者与 `admin` 穿透访问并强制注入 `withPrivateNoStore()`。
  - **专用配图路由 `GET /api/media/lore/[universeId]/[file]`（D51）**：对应 R2 `powlshaw-media` 键 `lore-media/<universeId>/<randomUuid>.<ext>`（登记于 `01` `media_assets` 表），实时校验 `site_settings['lore.mode']` 与目标宇宙的 `lore_universes.visibility_state / gray_test_user_ids_json`——灰测期非白名单与未登录请求直接返回**真实 HTTP `403`**（白名单与 `admin` 响应强制附 `withPrivateNoStore()`），彻底封堵灰测期设定图越权外泄；公开与归档宇宙配图按公开缓存策略放行。

## 7. 边界情况

1. **讨论室发帖选择隔离马甲与未揭面作品摘句**：发帖及回复界面允许成员指定使用自己名下任一笔名；当选用 `strictly_isolated` 马甲时，仅写入该马甲展示名且不回链暴露主号。对未揭面作品（`work_authors.is_revealed = 0`）发起摘句时，后端强制阻断暴露真实笔名（仅允许阶段代号脱敏或禁止公开摘句），防止匿名赛事期间掉马。
2. **世界观词条删除或迁移父节点**：存在子节点的父词条禁止直接删除，需先将子词条移动至其他层级或根节点；`[[双链]]` 指向已删除词条时降级渲染为灰色虚线未建词条提示。
3. **共读书籍摘句防泄密**：在 `/reading/[slug]/[chapter]` 划选文本点摘句时，后端强制校验若为书籍章节则阻断提交 `visibility = 'public'`，只能落入 `members_only` 或 `03` 私密抽屉。
4. **短别名与二期模块开关**：长度 `< 3` 字的词条名/别名不参与二期自动反链扫描；当某宇宙处于一期模式未开启二期模块时，前端不渲染时空坐标轴与地图坐标入口，后端忽略自动反链触发，保持单人运维低心智负担。

## 8. 验收标准

- [ ] 在 `/salon` 发布带 `[手账]`、`[漫谈]` 与 `[提案]` 帖及单层回复，验证置顶优先与默认按 `last_activity_at` 排序并可切换按发帖时间排序；验证 `[提案]` 状态流转（`open → adopted / archived`）、发布 `30` 分钟内限时编辑更新 `updated_at`（超时拒绝编辑）以及管理员举报折叠生效；尝试提交二级嵌套回复被拒绝；高频发帖/回复触发 `action_rate_limits` 限流；登录态与未登录态均保持外刊静态壳 + 等高 `<Suspense>` 流渲染且 `CLS <= 0.01`。
- [ ] 从公开作品摘句入客厅时 `salon_posts.source_work_id` 准确写入，源作品经 D22 下架转 `members_only` 后通过 `source_work_id` 索引 O(1) 级联降级该摘句；对未揭面作品（`work_authors.is_revealed = 0`）摘句时严禁暴露真实笔名；在 `/reading` 章节内点击一键摘句时无法选择公开讨论室流，仅可存私密抽屉或 `members_only` 内部流。
- [ ] 当全局 `lore.mode = 'teaser_gray_test'` 时，未登录与非白名单登录用户访问 `/lore` 入口预告扉页收到 **HTTP `200` + `noindex`**（仅见暗夜弦月预告无词条数据），访问任意深层词条 URL 及专用配图路由 `GET /api/media/lore/[universeId]/[file]` 均收到**真实 HTTP `403`**；白名单用户穿透访问并携带 `private, no-store`；将宇宙切换为 `archived_readonly` 后全站可只读浏览且普通成员写接口返回 `403`。
- [ ] 普通 `member` 尝试修改 `curators_only` 正典词条接口返回 403；修改 `apocrypha` 词条成功并生成含 `aliases_json`/`parent_id`/`canon_tier`/`era_order`/`map_coord_json` 的完整修订快照且 `version` 自增，超过 30 条快照自动裁剪；两名成员基于同一旧 `version` 并发提交时后者收到 `409 Conflict` 不静默覆盖；管理员点击回滚后正文与元数据全部无损恢复并生成新快照。
- [ ] `[[词名]]` 双链悬停预览仅展开单层（包含互指词条时不产生循环递归），关联作品处于未揭面或剧透态时强制脱敏折叠；二期自动反链开启后，新增 `≥ 3` 字别名词条可反向回扫该宇宙作品补建 `work_lore_links`，`< 3` 字短别名被门禁跳过不误匹配；作者勾选隐藏误匹配后词条底部立即移除该行。

## 9. 相对 V4 的变更

1. **新增 `salon_replies` 表**：补齐 V4 只有 `comments_count` 却缺少回复实体的设计缺口，物理锁死单层回复结构。
2. **修正共读摘句的版权安全边界（D07）**：限制受版权保护的共读书籍摘句不得进入公开讨论室流，防止公网泄露全文片段。
3. **明确讨论室排序与站内信箱触发（D10）**：确定默认活跃时间序 + 发帖时间切换，增加 `salon_replied` 通知。
4. **理清全局开关与单宇宙开关优先级**：明确 `site_settings['lore.mode']` 与 `lore_universes.visibility_state` 的协作规则，以及 `work_lore_links` 的作者显式关联前置条件与误匹配隐藏开关。
5. **SEO 调整与下架联动（D05、D22）**：`/salon` 与开馆态 `/lore` 统一为公开可读但默认 `noindex`；明确作品转私密下架时级联将对应摘句转为 `members_only`；词条双链预览改用基线兼容浮卡规范。
6. **V5.6 修订要点（D51）**：① 世界观词条配图存储键升级为 `lore-media/<universeId>/<randomUuid>.<ext>`（V5.10.1 统一为 UUIDv4/nanoid）并登记至 `01` `media_assets`，新增专用路由 `GET /api/media/lore/[universeId]/[file]` 实时校验 `site_settings['lore.mode']` 与 `lore_universes.visibility_state / gray_test_user_ids_json`，彻底封堵灰测期设定图越权外泄（D51）；② `lore_entries` 新增 `version`（`INTEGER NOT NULL DEFAULT 1`）乐观并发锁防多人协作静默覆盖，并明确 `[[词名]]` 悬停预览限单层防循环引用及未揭面/剧透强制脱敏；③ 讨论室发帖与单层回复接入 `01` `action_rate_limits` 限流，明确 `/salon` 在 `cacheComponents` 下采用外刊静态壳 + 等高 `<Suspense>` 动态私有流分离。

### 相对 V5.6 的变更（V5.7 修订要点）

1. **未揭面摘句防掉马与 `salon_posts.source_work_id`（P0-3）**：
   - `salon_posts` 新增索引列 `source_work_id TEXT NULLABLE`（`FK → works.id ON DELETE SET NULL`），支撑 D22 作品下架 O(1) 级联降级，彻底消除全表扫 `source_ref_json`；
   - 明确未揭面作品（`work_authors.is_revealed = 0`）摘入 `/salon` 时严禁暴露真实笔名（强制阶段代号脱敏或未揭面前禁止公开发布摘句）。
2. **讨论室四签边界收束与治理补齐（P1-2）**：
   - 收束 `/salon` 四前缀签定位，`[提案]` 新增 `proposal_status` 状态流转对接 `05`/`07` 立项，`[摘句]` 与 `07` 共读气泡明确单向引流不割裂；
   - `salon_posts` 补齐 `is_pinned`、`updated_at`（30 分钟限时编辑）与举报折叠治理字段（`is_collapsed` / `collapsed_reason`）。
3. **世界观共创馆单人维护二期插拔分层与灰测/快照/反链加固（P1-2）**：
   - 明确 `/lore` 一期交付轻量单层/有限层级词条集、正典/演绎权限与手动 `[[双链]]`，将时空坐标轴、`map_coord_json` 与全站自动反链扫描划为二期可选插拔模块；
   - 修正 `/lore` 灰测态 HTTP 状态码：入口预告扉页返回 **HTTP `200` + `noindex`** 避免外链预览报错，仅深层词条页与媒体路由返回真 HTTP `403`；
   - `lore_revisions` 补齐 `snapshot_aliases_json`、`snapshot_parent_id`、`snapshot_canon_tier`、`snapshot_era_order`、`snapshot_map_coord_json` 并设单词条近 30 条快照裁剪；
   - `work_lore_links` 补充新增词条反向回扫与 `≥ 3` 字短别名防误匹配门禁，并在 `lore_universes.visibility_state` 新增 `archived_readonly` 宇宙完结只读归档态。

## 10. 相对 V5.7 的变更（V5.8 修订要点）

1. **同步三栏固定 `rem` 侧轨与沉浸顶栏规约（P0-1、P0-2、P1-1，D35、D45、D57）**：`/lore` 词条页左右栏改为 `13.5rem / 15.5rem`、中栏 `clamp(32em, 40em, 720px)`；顶栏同步 `pointer: coarse/fine`（`44px/34px`）与 `< 640px` 移动端 `48px` 单栏沉浸报头，清理旧 `28px` 眉栏表述。

## 11. 相对 V5.8 的变更（V5.9 修订要点）

1. **讨论室 3+9 非对称骨架、`40em` 限宽与 `[摘句]` 拔句版式（D58、D62、D65）**：`/salon` 刊头 `AST-11` 题饰升至桌面/平板 `3 --lh`（移动端 `2 --lh`），桌面端启用「左 3 栏黏性筛选轨 + 右 9 栏讨论流」并限制帖内正文 `max-width: 40em`；`[摘句]` 帖废除 `1px` 四方框，升级为左缩进大号源流明体「拔句（Pull-quote）」版式。
2. **世界观词条开本留白、插图暗色与古典尾花同步（D60、D61、D64）**：`/lore` 词条中栏对齐文库本天头/地脚/自适应书口留白、`media_assets.is_bright` 亮图精准柔化与 `data-paperize` 线稿纸色化，尾花对齐 `❧ / ⁂ / 〇〇〇` 内联 SVG。
