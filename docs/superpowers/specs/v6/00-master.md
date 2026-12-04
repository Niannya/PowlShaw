# 破晓 PowlShaw 网站设计总纲 V6.0.0

> 状态：draft (2026-12-04) ｜ 取代：`v5/00-master.md`（V5.10.1，终审冻结，保留只读）及其全部关联篇目
> 版本性质：**设计层开放化重构**。V5 的工程底盘（三桶隔离、盲审隔离、防侧漏、缓存边界、灾备、检索）整体继承；V5 的**防御式审美黑名单**整体废除，改为三层白名单策展。
> 本总纲只写**全局约束**：意图、底线、决策记录、设计系统、信息架构、权限/缓存/SEO 矩阵、架构、数据模型总览与实施路线。每个功能模块的界面、数据、权限与验收标准写在同目录的模块规格 `01`–`10` 中。模块规格与总纲冲突时，以总纲为准。
>
> **与 V5 的根本差异**：V5 用「反目标清单」约束审美（出现某元素即视为失败）；V6 用「三层治理」约束**风险**而非**审美**——只有真正不可让渡的工程与无障碍底线是强制的，其余全部降为可被覆盖的默认值与分区白名单。

## 0. 文档索引

| 编号 | 文件 | 范围 |
| --- | --- | --- |
| 00 | `00-master.md` | 本文件 |
| 01 | `01-platform.md` | 仓库、云端单一生产架构、数据库、R2 三桶存储与幂等上传、鉴权会话、缓存/SEO 门禁、三层加密灾备、检索基础设施 |
| 02 | `02-design-system.md` | 三层治理落地、晓雾青白/墨砚令牌、字体与标点归位、共享组件、品牌与博物题饰资产、arictia 控件语言、制图师图法与沉浸动效 |
| 03 | `03-identity-authors.md` | 账号与邀请、多笔名与隔离马甲、历史笔名认领、个人主页（原书房）、私密抽屉、站内信箱 |
| 04 | `04-works-studio.md` | 作品模型、上传入口（原书桌）、8+2 装帧预设、自由 CSS 沙盒、单篇阅读页、修订快照、文末互动 |
| 05 | `05-events.md` | 正赛馆、多轮父子活动与赛道、交稿资格、通过票、特活原子能力（含阵营 Tag BP 对决）、规则快照 |
| 06 | `06-reviews-askbox.md` | 独立一级评议路由（星丝墨河展示页 + 三段式工作台）、评委互动、`.xlsx` 双向互导、提问箱 |
| 07 | `07-reading.md` | 单篇共读气泡（轨道一）、独立共读书籍 `/reading`（轨道二）、长篇书评 |
| 08 | `08-salon-lore.md` | 讨论室 `/salon`（短笺 `/salon/notes` + 长谈 `/salon/threads` 双子页）、文学实验室 `/lab` 与世界观 `/lab/lore` |
| 09 | `09-home-archive-discovery.md` | 门廊扉页（`/`）、季刊首页（`/home`）、空房间（`/wander`）、合订本建书篮（`/archive` 已取消）、`⌘K` 检索、RSS、OG 图、`/about`、异常页 |
| 10 | `10-legacy-migration.md` | 历史档案离线清洗（2026-12-01 实测 816 份含待解包归档）、.xlsx 表格结构化、`网站残骸.xml` 回填、文学时钟语料 |

## 1. 意图与边界

### 1.1 为什么做

1. **十年文学档案馆**：第 1–10 届正赛与 2018–2026 历年特活的历史稿件，以**当代东亚独立文学季刊**（D31）的数字出版物形态公开陈列。
2. **活动主舞台**：承接《破晓旧制》节律（准备 → 3–4 周写作，随交随公开 → 1–2 周评议 → 创作谈）。评议保留 Excel 表「一页纵览全场」的效率；特活由策划人用配置拼装，不改代码。
3. **小共同体客厅**：共读、文末标记、讨论室、世界观共创，让站点同时有文学杂志的定力和社团熟人的温度。

### 1.2 目标

- G1 公共页面视觉统一，跨路由切换无可感知的布局跳动（验收：Web Vitals CLS ≤ 0.01）。
- G2 单篇装帧上限高（从预设模板到自由 CSS），且样式绝不外泄到全局壳层。
- G3 受邀成员交稿/改稿即时生效，首次交稿时间戳不可变，所有修订可回滚。
- G4 评议、共读、特活、世界观数据均可无损导出（Markdown / JSON / `.xlsx`），不被框架锁死。

### 1.3 非目标

- 不做开放注册平台、推荐信息流或任何算法排序。
- 不做直播、语音、录音时间轴；创作谈在线下/群语音进行，线上只有提问箱。
- 不提供共读书籍整本下载。
- 不接入邮件、短信、微信/QQ 推送。

### 1.4 设计治理：三层白名单策展

> **V6 废除 V5 的「反目标（出现即视为设计失败）」清单。**
> 原因：那份清单把大量**审美偏好**写成了**失败条件**（`0px` 直角、禁图标、禁辅助色、`3+9` 强制、`28+64` 报头、禁扉页音乐、共读常驻三栏），导致任何分区、任何活动、任何单篇都无法表达自己的气质，且每次讨论都退化为「是否违规」而非「是否更好」。
> V6 改为按**风险等级**分层：只有真正的工程与无障碍风险是强制的。

#### 1.4.1 Layer 0 · 不可让渡底线（6 条）

以下 6 条为**强制约束**，任何区域、任何活动、任何单篇装帧均不得覆盖。违反即视为设计失败。

| # | 底线 | 判定标准 |
| --- | --- | --- |
| L0-1 | **盲审暴露面隔离** | `works.slug` 首次发布或交稿封存（`submitted_sealed`）后不可变；未揭面与封存稿严禁按 `workId` 查询，对外一律走不可变 `slug`；封存稿截稿前对 `admin` 同等返 `403`（D48、D54） |
| L0-2 | **登录态零串号** | `'use cache'` 公开壳严禁读取 `cookies()`/`headers()`；任何依赖会话的渲染必须走 `'use cache: private'` 或 `<Suspense>` + `connection()` 动态边界（D52、D66） |
| L0-3 | **共读防剧透与下架拦截** | 门禁统一为 `reading_books.status <> 'taken_down'` + 双分支防剧透 SQL；严禁用 `concluded_members_readonly` 短路已报名慢读成员（D07、D53） |
| L0-4 | **可读性双验算** | 正文 ≥ `4.5:1`、大字（≥ `18.66px` bold 或 `24px`）≥ `3:1`（WCAG 2.1）；并以 APCA 复核正文 `Lc ≥ 75`、大字 `Lc ≥ 60`。非文本控件边界 ≥ `3:1`（D56） |
| L0-5 | **触控热区** | 移动端任何可点元素的**实际热区** ≥ `44×44px`（视觉尺寸可更小，以透明内边距补足） |
| L0-6 | **动效可降级与布局稳定** | `prefers-reduced-motion: reduce` 时全部动效降级为无位移的即时切换；任意路由切换 `CLS ≤ 0.01` |

此外继承三项 V5 结构性禁止（属工程风险而非审美）：

- **禁个人积分天梯**：不做全站胜率/命中率排行、徽章柜；个人算分仅用于生成单篇凭证卡。阵营对抗类特活可在活动微站内展示团队总比分与单场对阵得票，但结算数值不进入个人主页公开履历（D30）。
- **禁超一层嵌套**：评议附言、评论、讨论回复均最多一层（D48）。
- **禁私密内容入共享通路**：私密稿、共读章节、私密抽屉的内容不得进入任何共享缓存、公开检索、RSS 或通知（D52）。

#### 1.4.2 Layer 1 · 默认骨相（是默认值，不是禁令）

Layer 1 定义站点的**默认气质**，任何区域在未声明覆盖时自动继承。其价值在于「不给每个页面重新做决定」，而非「禁止偏离」。

| 维度 | 默认值 |
| --- | --- |
| 画布 | 晓雾青白（昼）/ 墨砚（夜），`R ≤ G ≤ B` 零黄基调；外刊 / 内书双态画布 |
| 专色 | 单一朱砂（昼 `#B2342C`/`#9E2A22`，夜 `#CC6258`/`#F09F95`）；特活可启用传统色库 |
| 线制 | `1px` 分隔 / `2px` 结构顶线 / `3px` 焦位标注 |
| 圆角 | `0`（印刷裁切感） |
| 列表 | 无封面图、无缩略图、无圆角卡片阴影 |
| 排印 | 宋体骨相；8 套装帧预设 + 2 个文档型预设 |
| 报头 | 外刊双层报头，厚度弹性 `clamp()` |
| 骨架 | 外刊「3 + 9」非对称季刊骨架 |

> 以上全部可在 Layer 2 白名单内被局部覆盖，覆盖必须登记在 `apps/web/src/config/zone-tokens.ts`。

#### 1.4.3 Layer 2 · 分区实验舱（白名单）

每个分区通过 `zone-tokens.ts` 声明可覆盖范围。**未登记即继承 Layer 1，无例外。** 冲突取更严格者（圆角取更小、对比度取更高）。

| zone | 允许覆盖 | 责任模块 |
| --- | --- | --- |
| `salon/notes` | 圆角上限 `2px`、行高、密度、单色微标；轻动态不限标题 | `08` |
| `salon/threads` | 楼层号字阶、引用块底材、长文行宽 | `08` |
| `wander` | **唯一允许非正交布局的区域**：任意坐标、任意旋转、字号自由、融底 | `09` |
| `reviews/exhibit` | 三档字块尺度、SVG 丝线层、蛇形错落 | `06` |
| `lab` | 实验性图表、`oklab` 动态配色、非标准交互 | `08`/`05` |
| `events/[slug]` | 活动专属纹样与单色套色库 | `05` |
| `works/[slug]` | 作者自由 CSS 沙盒（`ws-` 前缀隔离） | `04` |

登记项必填：`zone`、`allow`（可覆盖令牌名）、`interactions`（允许的非标准交互）、`owner`、`reviewBy`（到期复核日期）。新增 zone 的 PR 必须附 `culori` 对比度输出。

> **判定原则**：讨论某个元素时，第一个问题不再是「V5 是否禁止」，而是「它属于哪一层、是否已登记」。这使审美讨论重新变成审美讨论。

## 2. 决策记录

V4 来自 12 轮访谈；V5 在其基础上经 2026-12-01 第二轮访谈修订。

> **V6 阅读须知**：本表保留 V5 决策原文以供追溯，但**并非全部仍具约束力**。每条的 V6 处置见 **附录 C**，共四类：`原样保留`（18 项）、`改写为 Layer 1 默认值`（12 项）、`降为实现细节`（4 项）、`明确废除`（3 项：D37 / D58 / D63）。
> 凡与 `§1.4 三层治理` 冲突者，一律以 `§1.4` 为准。

| # | 决策 | 来源 |
| --- | --- | --- |
| D01 | 范围保留 V4 全部功能模块，不删减。 | V5 访谈 |
| D02 | 由一人 + AI 编码代理实施，无硬截止；全部模块完成并在预览环境验收后**一次性上线**。 | V5 访谈 |
| D03 | 旧仓（`v0.3.0`，Hono + Turso）代码与数据全部废弃，不做旧库迁移；唯一历史源是本地 `E:\Tzimtzum\通向无地\破晓相关`。 | V4 |
| D04 | 历史稿件已获作者同意：**全部公开可读**；下架由作者与管理员线下协商，管理员后台操作。 | V5 访谈 |
| D05 | **全站默认 `noindex`**（含新作、评议、讨论室、书房、世界观）。仅门廊 `/`、季刊首页 `/home`、`/about`、`/powlshaw`、`/events` 索引页可被收录；作者可按篇主动开启收录。 | V5 / V5.10 修订 |
| D06 | **单一生产栈与异地加密冷备**：生产环境唯一锁定 **Vercel + Turso Cloud (`libSQL`) + Cloudflare R2**（取消境外 Docker Compose 双生产栈等权维护，仅保留本地 `file:local.db` 与本地目录供零云依赖开发单测）；P1 实测香港 `hkg1` / 新加坡 `sin1` 大陆成员访问与冷备链路后定死单主区（Vercel 函数区严格贴靠 Turso 主库）；建立「Turso PITR + 海外受控作业每日产出 `age` 加密完整灾备包 + 低频脱敏主权归档 + 成都轻量服务器持备份桶只读凭证单向 `rclone` 拉取验校」机制（成都节点不进公网请求链路、零入站 Web 端口）。 | V5.5 终审定稿 |
| D07 | 共读书籍由管理员上传全文（后台登记 `copyright_basis` 传播授权/内部研读依据，并支持 `taken_down` 版权紧急下架 0 秒阻断），站内报名鉴权隔离，章节页/插图/检索三入口统一门禁、`noindex` 且禁止整本导出。版权风险由管理员自行承担。 | V5 / V5.7 修订 |
| D08 | 字体栈收缩为 3 款中文 + 2 款西文 + 系统 UI 字体（见 §3.2）；移除筑紫热替换插槽，全站采用开源 OFL 字体。 | V5.1 访谈 |
| D09 | 正赛通过票**不自动判定**：评委各自标「通过 / 不通过 / 不表态」，矩阵只展示票型与计数；是否通过、是否入围由策划人在评议期结束后手动确认。 | V5 访谈 |
| D10 | 新增**站内信箱**：顶栏未读数小印，汇总被评议、被引述、新附言、新提问、气泡回应；另提供可选的个人 RSS 通知源。 | V5 访谈 |
| D11 | 装帧模板与自由 CSS 必须通过站点色彩变量写色，夜间自动跟随；写死颜色的作品可声明「仅日间 / 仅自定义配色」，夜间访客可用「标准纸本视图」兜底。 | V5 访谈 |
| D12 | 共读气泡（轨道一、二）仅登录受邀成员可见；未登录访客不渲染气泡开关。 | V4 |
| D13 | 列表零封面；正文、共读章节、世界观词条支持受控内嵌图（私密内容的图片走鉴权流）。 | V4 |
| D14 | 评议无盲审、无打分；附言严格单层。 | V4 |
| D15 | 受邀成员默认交稿即发布（服务端消毒后直发）；账号级可选「先审」开关，所有修订留快照可回滚。 | V4 |
| D16 | 历史迁移改在**本地离线**执行（Windows + LibreOffice），产出导入包后再写入数据库；不在生产服务器上跑转换。 | V5 架构师 |
| D17 | 无实时推送（不引入 WebSocket）：写操作乐观更新，页面在重新获得焦点时刷新私有状态。 | V5 架构师 |
| D18 | 历史迁移提前到「作品与阅读」完成之后执行，让后续模块以真实数据开发和验收。 | V5 架构师 |
| D19 | 取消筑紫私有字体插槽，基于 `源流明体`（实证完整覆简繁）与 `Newsreader` 等 5 款 OFL 字体确立排印美学体系，并校准夜间对比度令牌。 | V5.1 访谈 |
| D20 | 取消 3 段外部伴读白噪音音频（美术资产收拢为 25 项）；保留 10 枚公版页眉铜版题饰于 P1 实采建账 `CREDITS.md`；伴读微盒仅留曲名与歌词题记。 | V5.1 访谈 |
| D21 | 合订本 PDF 改为「`Paged.js` + 浏览器 `@page A5` 另存 PDF」与「纯前端 `pdf-lib` A4 骑马钉拼版重排工具」两步接力。 | V5.1 访谈 |
| D22 | 作品下架仅提供「转内部馆藏（`members_only`）」一档，不物理删库；以权威可见性预检实现正文与媒体零延迟收口，并同事务联动收拢其主记录与分章索引、评议检索作用域、讨论室摘句（`salon_posts.source_work_id`）、文学时钟引语与外围缓存失效重试（明确本站立即停止公开，不承诺远程追回外部已另存副本）。仅对**发布 ≤ 15 分钟、零任何外部互动（零评议/评论/标记/气泡）且未绑定活动投稿**的非活动公开稿，允许作者一次性自助误发撤回至 `draft`。 | V5.1 / V5.7 修订 |
| D23 | 特活专属交互面板（可缩放文学地图、动态贝塞尔连线、沙盒场景树等）保留完整独立可视化交互设计，但在单人维护实施策略下列入**二期插拔模块**（一期完成数据结构与核心活动闭环，见 §7）。 | V5.1 / V5.7 修订 |
| D24 | 历史 `.xlsx` 迁移严格剔除 QQ 号隐私列（并扫描自由文本、批注与文档元数据残留隐私）、跳过第 9 届词频表、支持转置评议表、第 1–3 届匿名评委观点入库为匿名评委槽；第 4 届 `.rar` 由纯 WASM `node-unrar-js` 按 `GB18030` 内存提取。 | V5.1 / V5.5 修订 |
| D25 | 全链路运行时统一锁定 **Node 24 LTS**；异地灾备与主权归档统一采用固定版本标准 `zstd` CLI 压缩并配 `age` 客户端加密（不将跨年灾难恢复绑在 Node 24 仍标实验性的原生 Zstd API 上）。 | V5.2 / V5.5 修订 |
| D26 | 对齐 `next@16.4.5+` / `react@19.3+` 无状态契约（含 2026 年 10–11 月 Critical 安全补丁与 `use cache` 稳定修复）：① 移除把 `instant = false` 当作阻断 PPR 200 静态壳的误用；② `src/proxy.ts` 在首字节冲刷前完成门禁与单点权威可见性预检，无权请求直接内部 `NextResponse.rewrite('/_forbidden', { status: 403 })` 稳定返回真 HTTP `403` + 私有头；③ 持 `ps_session` 登录访问评议与讨论室由服务端直出含 `members_only` 的完整 SSR（零客户端插行 CLS）；④ 即时失效在 Server Actions 用 `updateTag()`（下架同事务登记 `cache.pending_tags` 保障可重试）、Route Handlers 用 `revalidateTag(tag, { expire: 0 })`、进程外 CLI 统一经鉴权接口 `POST /api/internal/revalidate` 触发；视图过渡优先采用 Next.js 16.4 / React 19.3 官方 `<ViewTransition>` + `<Link transitionTypes>`（降级包装器须以 `Promise + useLayoutEffect(pathname)` 桥接 App Router 异步导航并严禁隐藏 DOM 持有同名 `view-transition-name`），配合 `<Activity>` 隐藏清理。 | V5.2 / V5.10.1 修订 |
| D27 | 平台表 `auth_rate_limits` 升级为防 DoS 双层限流：主键采用 `user_ip:<username>:<ip_sha256>`（15 分钟 5 次失败锁 15 分钟）叠加全局 `ip:<ip_sha256>`（15 分钟 20 次失败锁 15 分钟），纯 `user:<username>` 仅记异常告警不跨 IP 误锁真实管理员；客户端 IP 仅从 Vercel 可信注入头提取。 | V5.2 / V5.5 修订 |
| D28 | 检索分层与伴生表加速：增设带 B-tree 索引的关系伴生表 `search_documents`（整型 `rowid` 对齐 `search_documents_fts`），D22 下架仅改伴生表索引列免重分词；写入同步输出 `Intl.Segmenter` 词元与连续汉字重叠双字元（CJK Bigram），单字查询走标题/已揭面笔名/词条别名索引匹配；不索引他人共读气泡，登录成员可独立检索本人气泡与划线。 | V5.2 / V5.5 修订 |
| D29 | P1 字体与令牌就绪后，将混排检查升级为**「视觉定调样张」关卡**：一次性呈现暖昼/暖墨夜 × 外刊/内书、`源流明体`+`思源宋体`+`PS-CJK-Punct` 混排、`BrandMark`、2 枚试制铜版题饰（浑天仪/鸮）及排印控件/形色点/三仪式 demo，经人工签收后再展开后续业务视图开发。 | V5.2 / V5.4 修订 |
| D30 | 增设通用**多轮阵营分队与 Tag BP 对决**底座（以规划中的冬活「pawlkmon对决」为标杆）：`events` 支持可选 `parent_event_id` 父子轮次挂载；`rule_snapshots` 扩展 `bp_tag_pool` 词池模式（每组成组 3 词消耗移出、2 个 Ban 词退回可用池，跨轮继承且支持后台增补/重置）；赛前分队调控与 BP 禁选过程由策划人后台录入上墙，全员（含写作期暗牌选组突袭的教练）沿用「随交随公开 + 组内作品阶段隐名」；开启全体登录 `member` 无记名按篇赞成票（单篇每人限 1 票、可撤回、同组不互斥、允许自投），投票期实时公开单篇得票数，本轮阵营加分于截票揭面时经系统预填建议分、组长/策划人复核可改分后统一翻牌入账。 | V5.3 访谈 |
| D31 | **美学北极星**确立为「当代东亚独立文学季刊」（参照夏叶社、点灭社现代改版与 The White Review 现代网格）：外刊层取现代季刊网格与留白，内书层保留东亚活字温度，图形收束为单色博物藏书票且严禁侵入正文与高密度表格；8 套装帧预设同步去拟物化重校。 | V5.4 访谈 |
| D32 | **暖昼与暖墨夜同源**（「同一张纸的昼与夜」）：夜间主题定名为「夜 · 灯下墨纸」（外刊暖炭墨底 `#14130F` / 内书外框 `#080705` / 浮动书页 `#1F1D18` 配米白墨 `#ECE6D9`），昼间和纸同步拉开层间分离度（外刊 `#FAF8F4` / 外框 `#E9E4D8` / 书页 `#FDFCF9` / 悬停浅底 `#EEE9DD`，浮页对比度昼 `1.24:1` / 夜 `1.20:1`），昼间墨色采用微暖炭墨 `#1A1916` / `#3D3A34` / `#5C5850`（旧冷灰留作 D29 样张对照备选），全站统一暖灰细线 `#DCD7CC` / `#36322A`。 | V5.4 / V5.8 修订 |
| D33 | **赛道形色双编码正交独占与响应式 SVG 形符**：赛道标识 `<TrackGlyph />` 独占奇幻 `●` 朱砂、科幻 `■` 松烟、外场/自由 `○` 枯墨空心圆（`1.5px` 描边）、特活 `◆` 古铜菱形四枚整像素对齐内联 SVG 形符，尺寸随字号流体缩放 `round(nearest, clamp(6px, 0.42em, 9px), 1px)`（桌面正文约 `7px`，`◆` 视觉补偿 `×1.15`），补齐夜间校准色，`event_tracks` 字段升级为 `track_variant`，全站禁止仅靠颜色区分的圆点或直接渲染 Unicode 字符（D60）。 | V5.4 / V5.9 修订 |
| D34 | **中西标点归位**：构建期从思源宋体、源流明体、霞鹜文楷分别抽取弯引号、破折号（保留 `GSUB` 连字表与 `U+2E3A` `⸺`）、省略号、间隔号子集 `PS-CJK-Punct`（正文含 `400/600` 双字重）置于 `:lang(zh)` 字体栈首位；`:lang(en)` 与 `EditionNumeral` 保留 `Newsreader` 原生标点；旁注栈西文改配 `Newsreader Italic`；迁移管线仅对纯外文段自动补标 `lang="en"`，书桌编辑器支持段落/行内 `[En]` 标记并在 HTML 消毒器白名单放行合法 `lang` 属性。 | V5.4 / V5.5 修订 |
| D35 | **统一尺度体系、非对称网格与三栏防溢出解耦**（`02` R0）：以 `--u: 1em`（桌面 `17px`）与行距基线 `--lh: 1.92em`（移动端 `< 640px` 收紧为 `--lh-mobile: 1.78`）为栅格基准，间距限定 `¼ / ½ / 1 / 2 / 3 / 4 --lh`，1.25 大三度字阶（旁注设下限 `max(12.5px, 0.8em)`）；外刊 12 栏网格（最大宽 `1200px`，移动折 4 栏，`lg/xl` 长卷启用「左 3 栏眉题轨 + 右 9 栏内容轨」非对称季刊骨架与三级线制，D62），内书三栏侧轨解耦为固定 `rem`（`--col-nav: 13.5rem [216px]` / `--measure-book: clamp(32em, 40em, 720px)` / `--col-aside: 15.5rem [248px]`）并配自适应书口留白，于 `xl (≥ 1280px)` 展开三栏且 `[A+]` 放至 `21px` 零水平溢出（D64）；全局壳层、`1px/2px` 墨线、品牌印章（`24px/32px/48px`）与 OG 画布保持 `px` 物理硬锁。 | V5.4 / V5.9 修订 |
| D36 | **题饰局部特写裁切与矢量化掩膜工艺**：公版原图按 `etchings.manifest.json` 先执行高辨识度局部特写裁切，再经 `sharp` 去白边二值化（强制校验目标高度 `1x` 屏下最小净线距 `≥ 1.5px` 且最细线宽 `≥ 0.75dppx`）、`potrace` 单路径矢量化与 `SVGO`（单枚 `≤ 20 KB`）输出带构建内容指纹的 `/etchings/*.svg`，前端以 `<Etching />`（`mask-image` + `currentColor`）着色，彻底废除夜间 `filter: invert` 滤镜（D58）。 | V5.4 / V5.9 修订 |
| D37 | **东亚博物融合题饰谱系与 6 枚储备库**：10 枚核心页眉题饰（常规高度桌面 `3 --lh`〔约 `98px`〕、移动端 `2 --lh`）与 6 枚特活储备题饰（`AST-R1`–`R6`）从 18–19 世纪博物学与天文仪器铜版/石版图谱（含西方出版的东亚题材博物图谱，如 BHL 西博尔德《日本植物志》《日本动物志》；仍限定 Met CC0、BHL、Old Book Illustrations，不混用书格木刻与 Wikimedia 杂源）采选，其中 `AST-06`（东亚古树/蕨配月相）、`AST-08`（东亚鸮类）、`AST-10`（东亚植物压叶）及至少 3 枚储备题饰采用东亚物种/器物题材，`CREDITS.md` 逐枚登记原图谱书名与图版号（D58）。 | V5.4 / V5.9 修订 |
| D38 | **品牌标识双件套**：以现有 `apple-touch-icon.png` 为蓝本矢量重绘单路径阴刻飞鸟圆印 `brand-mark.svg`（保持实心圆 + 阴刻飞鸟负形，昼夜严禁反转为空心圆 + 实心鸟），搭配横排字标「破晓 PowlShaw」（源流明体 + Newsreader 小型大写），废除原断墨圆印与汉印方印；规范 `<BrandMark variant="ink \| vermilion" />` 用色纪律（报头墨印固定 `24px`，悬停 `120ms` 转朱砂）与 `favicon.svg` / `favicon.ico` / `apple-touch-icon.png` 衍生套件（`AST-01`、`AST-02`）。 | V5.4 / V5.9 修订 |
| D39 | **特活双令牌传统色库与阵营色差实算门禁**：`events` 表新增可选 `accent_key`（石青、藤黄、驼绒、苍绿、绛紫、赭石 6 组传统色昼夜校准库，子轮次默认继承父企划），拆分为图形与细线核 `--ev-accent`（题饰、强调细线与封面大数字）及文本安全墨色 `--ev-accent-ink`（微站眉栏与小字标签，WCAG `≥ 5.5:1`）；双阵营 `faction_key` 泛化为 `'faction_a' \| 'faction_b'`，专属 `<FactionGlyph />`（**`▲` 实心正三角 vs `▼` 实心倒三角**）与赛道 `● / ■` 正交分离，默认互补对改为 **`canglv_jiangzi`（`▲ 苍绿 vs ▼ 绛紫`）**、备选高色盲友好对 **`jiangzi_tenghuang`（`▲ 绛紫 vs ▼ 藤黄`）**，废除撞色旧预设并纳入 CI OKLab `ΔE` 与色弱模拟校验（D59）。 | V5.4 / V5.9 修订 |
| D40 | **排印式控件语言与符号消歧**：确立直角 `1px` 墨框主按钮、`[ 文字链 ]` 次操作、**`--ink-primary` 主墨 `[ ✕ ... ]` 二次确认危险操作**（表单校验错误独占全角 `！` + `--accent-vermilion-ink` 朱砂墨，D59）、单底线输入框与全站统一 `2px` 松烟焦点环；全规格废除暗示圆角的「胶囊」表述，统一改为直角无框、选中下加 `2px` 墨线的「索引签（`IndexTab`）」。 | V5.4 / V5.9 修订 |
| D41 | **静默为底与四个仪式时刻**：日常仅保留 `180ms` 路由淡入与 `120ms` 悬停 `2px` 位移；特设盖印（`320ms`）、揭面退墨（`480ms` 错峰 `40ms`）、总分翻牌（`240ms/位`）三项事件单次仪式（仅在当期新事件窗口按对象 `localStorage` 播放一次，历年 `archived` 静默渲染终态），以及「飞鸟归位」（`360ms–380ms`，`D66` 从门廊 `/` 主动点击入站触发）；`prefers-reduced-motion` 下全瞬时显示。 | V5.4 / V5.10.1 修订 |
| D42 | **预烘纸纹瓦片与实机三档签收**：构建期生成带内容指纹的 `256×256` 无缝 AVIF 纸纤维灰度瓦片（`≤ 6 KB`）删除实时 `feTurbulence` 滤镜，仅用于内书外框 `--bg-washi-frame`（不透明度提取为 `--washi-grain-opacity`，暂定昼 `multiply 0.06` / 夜 `screen 0.04`，由 D29 样张三档实机签收，D61），外刊层、阅读眉栏与书页本身零纹理（`AST-24`）。 | V5.4 / V5.9 修订 |
| D43 | **首页「本期排印封面」黄金开本**：首页首屏改版为 12 栏排印封面（桌面端 `min-height: clamp(420px, 62vh, 640px)` 上中下三段垂直撑开，首屏底沿自然露出下方「近期新作」`2px` 栏头线），左上置流体缩放 `clamp(88px, 14vw, 176px)` 轻字重刊期大数字（正赛印届数配朱砂、特活印年份缩写或 `cover_numeral` 配 `--ev-accent`、休赛期馆藏封面印三位总篇数配墨色且与题饰零挤压），右上置全站唯一允许放大至 **`clamp(96px, 12vw, 160px)`**（移动端 `2 --lh`）的铜版题饰，中部下沉列词池与目录式直达链，文学时钟下移整合为封面底栏「封底引语」（D58、D62）。 | V5.4 / V5.9 修订 |
| D44 | **制图师可视化图法**：高密度可视化以 `1px/0.5px` 三档线型（实线/虚线/点线）为主干，允许不透明度 `≤ 12%`、单视图 `≤ 2` 色相的平涂面积色仅表达阵营或区域归属（配斜线/网点纹理切换）；`≤ 12px` 密集标签改用 `system-ui` 500 字重，文学地图采用大航海海图等高线与经纬网语汇。 | V5.4 访谈 |
| D45 | **沉浸阅读报头与触控精度分流壳层**：通过 Next.js `(prologue)`、`(editorial)` 与 `(book)` 三路由组隔离壳层（零页内 CLS）：门廊层 `/` 隐藏全局报头与奥付；外刊层恒定 `28px + 64px`（`92px`）；内书沉浸路由（`/works/[slug]`、`/reading/[slug]/[chapter]`、`/lore` 词条页）在 `≥ 640px` 按输入精度分流——键鼠桌面 `pointer: fine` 采用 **`34px` 阅读眉栏 + `64px` 主报头（`98px`）**，触控平板 `pointer: coarse`（含 iPad）采用 **`44px` 阅读眉栏 + `64px` 主报头（`108px`）**；`< 640px` 移动端内书首屏直接合并为 **`48px` 单栏沉浸报头**（`[← 返回] · 篇/章名 · [标准纸本] · [⋯ 工具与导航抽屉]` + 底沿 `1px --ws-accent` 进度线）。滚过一屏后桌面收起 `64px` 主栏并常驻 `34px` `.ps-system-ui` 眉栏（`z-index: 102`），移动/触控平板整组上收仅留 `1px` 进度线与底边 `[标准纸本]` 逃生角标（彻底废除触顶恢复手势，改由上滑 `≥ 48px`、底边轻触、弹层打开或键盘聚焦唤出）。 | V5.4 / V5.10.1 修订 |
| D46 | **R2 三桶物理隔离与幂等上传状态机**：拆分 `staging`（24h 生命周期临时桶）、`media`（正式不可变键私有桶）、`backups`（独立锁定备份桶）三个 100% 私有存储桶；全站上传（`.docx`、`.pdf`、`.xlsx`、`.epub`、图片）走 `staging` 预签名 `PUT` + `upload_jobs` 状态机（将拉取、ZIP 解压比限制、魔数校验、消毒拆章全部置于数据库短写事务之外）；`/api/media/*` 与 `/api/private/media/*` 实时查权威可见性后签发 `120s` R2 Presigned GET `307`（跳转响应本身不进共享缓存）。 | V5.5 终审定稿 |
| D47 | **自由 CSS 无感 `ws-` 沙盒与作品编辑乐观锁**：HTML 消毒器与 PostCSS AST 将非内置块（非 `ps-block-*`）的作者类名/ID 与选择器双向自动映射为 `ws-*` 前缀（兼容 AO3 Workskin 直接粘贴并物理隔绝全局 Tailwind 类名逃逸）；`.work-skin-canvas` 设 `isolation: isolate; z-index: 0`，**废除失效的 `@supports not (selector(:scope))` 降级探针**，改为 PostCSS 构建期直接输出作用域化选择器（或 `@supports not at-rule(@scope)`）；`.work-skin-canvas` 内**禁止 `position: fixed`**（编译器自动降级为 `sticky`/`relative`）；明文封禁 **`@page`、`@media`、`@counter-style`、`@view-transition`、`@import`、`@font-face`、`@property`、`@layer`** 以及 **`html`、`body`、`:root`、`:has()`、`[data-theme]`** 选择器；`@keyframes` 自动加 `ws-<workId>-` 前缀，`url()` 严格限制为本篇 `/api/media/works/<thisWorkSlug>/*` 白名单（发布/封存后 `slug` 不可变）；`works` 表新增整型 `version` 乐观并发锁防多端盲覆盖。 | V5.5 / V5.10.1 修订 |
| D48 | **显式身份绑定、揭面门闩与匿名实时互动**：① `(作者)` 徽标严禁按 `user_id` 自动推断，仅在显式选用已揭面 `work_authors.author_id` 或未揭面期作者主动勾选以 `#阶段编号 (作者)` 实时发言（附防口癖/时间推断提示）时点亮；② 未揭面作品的提问箱答复暂存为 `answered_held`，`talk` 揭面事务自动翻转为 `answered_public` 上墙；③ `/archive` 收录已发布未揭面作品（印阶段编号），但按笔名筛选与个人书房聚合强制 `work_authors.is_revealed = 1`。 | V5.5 终审定稿 |
| D49 | **双轨 `.xlsx` 互导、跨篇引述消歧与统一删帖治理**：评议 `.xlsx` 拆分为「前台无 `_ps_meta` 纯净阅览版」与「编务台 `curator`/`admin` 互导工作簿（`_ps_meta` 禁存 `user_id`）」，附栏分隔符改为 `─── [破晓附栏] ───`，跨篇引述补全 `> 引自 @<马甲>《<篇名>》：<片段>`，导出强制纯文本转义防公式注入；`review_citations.to_review_id` 改为 `NULLABLE ON DELETE SET NULL`；全站互动实体统一确立「本人或 `admin` 可删，存在子回复/被引述主体采用软删置空显示占位提示」规则。 | V5.5 终审定稿 |
| D50 | **合订本竖排归一化、确定性探针、P1 五闭环前移与 P6a/P6b 拆段**：合订本 EPUB 3.0 与 `Paged.js` A5 打印将 `quiet_poetry` 竖排诗统一归一化为居中横排诗行（网页单篇保留竖排）；危机合约仅 `mutexGroup` 与 `word_count` 硬阻断，其余探针仅作辅助参考；路线拆为 **P1–P7（含 P6a/P6b 共 8 阶段）**，将真实云端五闭环与首次空库恢复演练前移至 P1 门禁，并为历史迁移补齐元数据隐私扫描与上线后防覆盖锁。 | V5.5 终审定稿 |
| D51 | **统一媒体映射表与细粒度媒体安全**：新增 `media_assets` 统一媒体映射表实现 O(1) 实时鉴权与 7 天孤儿对象回收；细化草稿/灰测媒体鉴权（新增 `GET /api/media/lore/[universeId]/[file]`）；全站禁止上传 `image/svg+xml`，所有图片经 `sharp` 强剥 EXIF 及隐私元数据。 | V5.6 规格冻结 |
| D52 | **会话降级、内部路由隐藏与全密文分权灾备**：`src/proxy.ts` 验活失败立即清除过期会话 Cookie（`Max-Age=0`）并降级按 `guest` 处理；公网直访 `/_forbidden` 与 `/_lore-teaser` 无内部 HMAC 签名头统一返回 `404`；`/login?next=` 强制防开放重定向校验；灾备 `cas/` 升级为 `cas/<hmac>.age` 全密文并实施备份只读凭证与清理写凭证物理分离。 | V5.6 规格冻结 |
| D53 | **上传租约回收、流式 EPUB 解析与长篇/修订隔离**：`upload_jobs` 支持精确 `ContentLength` 锁定与 `processing_started_at` 租约超时回收（最多 3 次重试）；共读书籍采用 `fflate` 流式分段解析 EPUB；作品层新增 `work_chapters`（长篇分章）与 `work_drafts`（已发布作品的独立草稿副本隔离）。 | V5.6 规格冻结 |
| D54 | **赛事人工主控防侧信道与票数动静分离**：赛事状态机采用“人工主控 + UTC 时间守卫”并配 Vercel Cron 软提醒；隐名期全面防侧信道（隐藏精确交稿时间、随机 `slug`、哈希乱序、`blind_release_mode`、参赛 `curator` 自动降级盲态只读）；阵营对决票数动静分离（`/api/events/[slug]/vote-counts`）并采用显式幂等投撤票。 | V5.6 规格冻结 |
| D55 | **全站分布式限流、提问箱治理、附议独立表与保序中文检索**：新增通用分布式限流表 `action_rate_limits` 覆盖全站 UGC 写接口；补齐提问箱开关、静默拉黑表 `askbox_mutes` 与举报闭环；评议附议拆分为独立表 `review_seconds`；FTS5 取消 Bigram 去重，拆为 `body_seg_tokens` 与保序 `body_bigram_tokens` 双列并增设自然中文高亮摘录源。 | V5.6 规格冻结 |
| D56 | **OG 缺字兜底、控件对比度修复、全站注册表与确定性迁移回滚护栏**：动态 OG（`/api/og`）切至 Node 运行时并配备缺字兜底与 CDN 缓存；新增 `--border-control` 修复输入框 WCAG 3:1 非文本对比度；固化全站 `site_settings` / `cacheTag` 注册表与 25 项资产路由挂载表；历史迁移废除易失 `id-map.json`，改用确定性命名空间哈希 ID 与 Turso PITR 回滚护栏。 | V5.6 规格冻结 |
| D57 | **V5.8 视觉几何防溢出、触控单栏壳与高密度反线框疲劳校准**：① 内书侧栏固定 `rem`（`13.5rem / 15.5rem`）配版心 `clamp(32em, 40em, 720px)`，在 `xl ≥ 1280px` 展开三栏且 `[A+] 21px` 零水平溢出；② 阅读眉栏按 `pointer: coarse/fine` 分流 `44px/34px`，`< 640px` 内书首屏合并 `48px` 单栏沉浸报头，全套 11 篇规格同步清除旧 `28px`/触顶手势表述；③ 校准纸层亮度差（`washi ↔ book ≥ 1.20:1`）、提亮夜间朱砂 `#E07B70`（`≥ 5.0:1`）、重校 `--border-control`（`#857F73 / #7E776B ≥ 3.1:1`）并拆分 `--ev-accent-ink`（`≥ 5.5:1`）；④ 显式声明跨系统 `--font-ui` 无衬线栈，移动端行距收紧至 `1.78`、旁注下限 `max(12.5px, 0.8em)`、封面大数字流体 `clamp(88px, 14vw, 176px)`；⑤ `06` 评议左轨扩至 3 栏 `240px`、`05` BP 对决启用双层 `WorkIndexRow`、高密度控制条统一采用 `2px solid var(--ink-primary)` 顶线 + `--bg-subtle` 底纹消除线框疲劳。 | V5.8 终审冻结 |
| D58 | **东亚博物题饰谱系、局部特写扩尺与 6 枚储备库**：① 保持单色线刻矢量掩膜工艺，来源扩充至西方出版的东亚题材铜版/石版博物图谱（如 BHL 西博尔德《日本植物志》《日本动物志》），替换 `AST-06`（东亚古树/蕨配月相）、`AST-08`（东亚鸮类）、`AST-10`（东亚植物压叶）；② 桌面/平板常规题饰升至 `3 --lh`（约 `98px`，移动端 `2 --lh`），首页封面题饰放宽至 `clamp(96px, 12vw, 160px)`，`etching-process.mjs` 新增 `etchings.manifest.json` 局部特写裁切与 `1x` 屏最小线距 `≥ 1.5px` 硬门禁，单枚体积放宽至 `≤ 20 KB`；③ 保持 25 项核心资产不变，另建 6 枚储备题饰（`AST-R1`–`R6`，东亚题材 `≥ 3` 枚）同登 `CREDITS.md`，收紧 `05` `events.emblem_asset_key` 枚举下拉（禁后台上传）并补齐未选时按月回退规则（`10–3` 月 `owl` / `4–9` 月 `compass`）。 | V5.9 访谈 |
| D59 | **朱砂/松烟语义减负、阵营色差门禁与交互状态色表**：① 双阵营默认对改为 `canglv_jiangzi`（`▲ 苍绿 vs ▼ 绛紫`），保留备选高色盲友好对 `jiangzi_tenghuang`（`▲ 绛紫 vs ▼ 藤黄`），废除撞色旧预设，CI 新增阵营色与有色实心主赛道（`● / ■`）OKLab `ΔE ≥ 0.07`、双色自身正常 `ΔE ≥ 0.14` 及 Protan/Deutan 色弱模拟 `ΔE ≥ 0.06` 校验；② 危险操作改为 `--ink-primary` 主墨 + `[ ✕ ... ]` 二次确认，表单校验错误独占全角 `！` + `--accent-vermilion-ink`；③ 在 `02` R1 补齐选中底 `--sel-bg`（松烟 `18%`）、引述与检索高亮 `--hl-bg`（固定藤黄图形核 `22%`）、黑幕、禁用虚线态、`✓` 主墨成功提示、延迟 `400ms` 纯排印加载态与正文超链接下划线（`:lang(zh)` 设 `text-decoration-skip-ink: none`）。 | V5.9 访谈 |
| D60 | **响应式 SVG 形符、方头线刻图标纪律与东亚尾花**：① `<TrackGlyph />` 与 `<FactionGlyph />` 改为整像素对齐内联 SVG，尺寸 `round(nearest, clamp(6px, 0.42em, 9px), 1px)`，`○` 空心圆描边 `1.5px`；② `lucide-react` 经 `<Icon />` 统一覆写为方头尖角（`square / miter`，`1x: 1.5` / `2x: 1.25`），且仅限内书阅读眉栏、`/desk` 工具栏与 `/inbox` 使用，外刊导航与操作一律纯文字 `[ ]`；③ `<Fleuron />` 第三款改为东亚古典 `〇〇〇`（与 `❧`、`⁂` 统一作 `0.8em` 内联 SVG）。 | V5.9 访谈 |
| D61 | **纸纹实机三档签收、纯系统 `--font-ui` 与插图智能暗色/纸色化**：① 内书外框纸纹改为 `--washi-grain-opacity`（暂定昼 `0.06` / 夜 `0.04`）由 D29 三档实机签收；② `--font-ui` 移除未自托管的 `Inter` 并合并 `§3.2` 重复行；③ `01` `media_assets` 新增 `is_bright`（上传期 `sharp` 自动计算平均亮度与边缘白底占比），夜间仅对 `data-bright` 亮图自动降亮，新增作者可选 `data-paperize` 线稿昼夜纸色化，并将 `data-bright`、`data-dim`、`data-no-dim`、`data-paperize` 补入 `04` 消毒白名单。 | V5.9 访谈 |
| D62 | **外刊「3 + 9」非对称季刊骨架、三级线制与黄金封面比例**：① 外刊长卷（首页封面以下、`/events`、`/reading`、`/salon`、`/about`）在 `lg/xl ≥ 1024px` 采用「左 3 栏眉题轨 + 右 9 栏内容轨（约 `880px`）」非对称骨架，栏目页刊头统一为「左 8 栏标题导语（`≤ 33px`）+ 右 4 栏 `3 --lh` 题饰 + 底沿 `2px` 主墨栏头线」；② 确立 L1 `2px` 栏头线（紧邻 `ControlStrip` 时省略防叠线）/ L2 `1px` 分组线 / L3 `WorkIndexRow` 半透明细线（`1px solid color-mix(in oklab, var(--border-hair) 55%, transparent)` 或 SVG `stroke-dasharray="1 2"` 细点线，`≤ 8` 行短表无线）三级线制与首屏单一视觉重心铁律；③ 首页排印封面桌面端设 `min-height: clamp(420px, 62vh, 640px)` 三段垂直撑开，首屏底沿自然露出下方「近期新作」`2px` 栏头线。 | V5.9 / V5.10.1 修订 |
| D63 | **全局双层报头分层减负与外刊窄屏目录抽屉**：外刊保持 `28px + 64px = 92px` 硬锁不变：`28px` 刊期状态眉栏左置焦点活动链、右收纳低频 `[ 漫游 ] · [ 昼/夜 ]`；`64px` 主报头去冗余「首页」，桌面 `≥ 1024px` 中部舒朗排 5–6 频道、右侧仅留高频 `[ 检索 ⌘K ] · [ 信箱 ] · [ 书桌 ]`；`< 1024px` 平板与移动端外刊页主栏自动收折为右侧纯排印 `[ 目录 ]` 纸面抽屉（主栏仅留 `BrandMark · [ ⌘K ] · [ 目录 ]`）。 | V5.9 访谈 |
| D64 | **内书开本留白、单篇错落扉页与正文缩进/引文排版律**：① 浮动书页桌面定天头 `3 --lh`、地脚 `4 --lh`、书口左右 `4rem`（`1280–1439px` 三栏全开时自适应收至 `1.5rem` 严保 `[A+] 21px` 零溢出）；② 单篇采用左对齐错落扉页头（归属眉题 → 明朝主标题 → 缩进 `2em` 文楷导语 → 细线署名行 → `1px` 上下双横线编目签 → 空 `2 --lh` 起正文）；③ 固化 `indentMode` 互斥分段律（默认 `'cjk_indent'` 首行缩进 `2em` + 段距 `0`；可选 `'modern_block'` 无缩进 + 段距 `1 --lh`）与整块左缩进 `2em` 霞鹜文楷 `blockquote`（去左侧粗灰竖条）。 | V5.9 访谈 |
| D65 | **讨论室拔句节奏、书房五签分栏与 OG「迷你封面」改版**：① `/salon` 套用 `3 + 9` 分栏、帖内正文限宽 `40em`，`[摘句]` 去除四方框改为杂志「拔句（Pull-quote）」版式；② `/authors/[slug]` 书房刊头下增设纯客户端无状态 `IndexTab` 五签切换（总览态每区默认精选前 `6` 条，零破坏 `'use cache'`）；③ `GET /api/og` 升级为顶部 `4px` 主墨栏头线 + 左上赛道眉题 + 大号标题 + 右下 `48px` 朱印的「迷你排印封面」（仅昼间版、无题饰）。 | V5.9 访谈 |
| D66 | **独立门廊扉页（`/`）、季刊首页迁至 `/home` 与「飞鸟归位」过渡**：① 新增独立布局组 `app/(prologue)` 承载全屏纯净态门廊扉页 `/`（采用方案 A 清润和纸 `--bg-editorial` 零纸纹，隐藏全局 `28px + 64px` 报头与页脚奥付，不设「下次直达首页」跳过开关，右上角仅留 `[ 昼 / 夜 ]`），原四段式季刊首页迁至 `/home`；② 门廊居中排布 `56px`（移动端 `48px`）阴刻飞鸟圆印 +「破晓 PowlShaw」字标 + 管理员维护的随机短句抽取库（`site_settings['prologue.epigraph_pool']`：`'use cache'` 仅缓存短句池数组与馆藏总数，随机抽句下沉至轻量客户端组件或独立 `<Suspense>` + `connection()` 边界以避免缓存固化与 Prerender 冲突，外层预留 `min-height: 2 --lh` 防 CLS）+ 双线交错套框双分支入口（主分支 → `/home`，次分支 → `/wander`）+ 底部等宽纪年微标；③ 进站后报头左上角 `BrandMark` 点击默认回 `/home`，页脚 `Colophon` 留 `[ 返扉页 ]` 回 `/`；④ 依托 Next.js 16.4 官方 `<ViewTransition>` + `<Link transitionTypes={['bird-return']}>`（含异步桥接降级与同名 DOM 排重）增设 D41 仪式 ④「飞鸟归位」（`360ms–380ms`）：点击双分支后中央飞鸟圆印与字标平滑缩放归位至目标页报头左上角 `24px`，不支持或 `prefers-reduced-motion` 下静默直切。 | V5.10 访谈 |
| D67 | **全站文案可手动调整的双层词典体系**：全站页面标题、栏目眉题、按钮文案、空态/异常页文案及门廊双分支/抽取库均严禁散落硬编码于 JSX，统一收口于代码层结构化词典 `apps/web/src/config/site-copy.ts`；并叠加运行时后台覆写层（`01` `site_settings['site.copy_overrides']` 与 `site_settings['prologue.epigraph_pool']`，于 `/desk/admin` 提供文案与短句抽取库编辑台），经 `getSiteCopy()` 合并并按命名空间挂载细粒度标签（`site-copy:prologue` / `site-copy:chrome` / `site-copy:pages` 及总标签 `site-copy`，避免冷门异常页改动引发全站缓存雪崩），且对覆写键名实施白名单与单条长度上限校验，修改保存即 `updateTag` 实时生效。 | V5.10 / V5.10.1 修订 |

## 3. 设计系统摘要

完整规格见 `02-design-system.md`；以下为全站必须一致的骨架。

### 3.1 风格定位、双层画布与尺度骨架（Layer 1 默认；可被 zone 覆盖）

- **风格北极星**：**当代东亚独立文学季刊**。图形沿用 18–19 世纪博物学与天文仪器铜版/石版藏书票（含西方出版的东亚题材博物图谱）。题饰默认出现在页眉、奥付、漫游索书卡、世界观扉页与首页封面；**是否侵入正文与高密度表格由 `zone-tokens.ts` 决定**，不再全站禁止（V5 的 D37/D58 硬锁已废除）。
- **画布**：晓雾青白（昼）/ 墨砚（夜），`R ≤ G ≤ B` 零黄基调。V5 的暖米 `#ECE8DF`、`#F2EDE3`、`#FAF9F7`、`#F3F2EE` 与暖炭墨 `#141310` 全部废止。
- **外刊层**（首页、正赛、特活、评议、共读目录、讨论室、漫游、关于）：现代 12 栏网格（最大宽 `1200px`，移动端折 4 栏），单一雾青底色，零卡片零纸纹。`lg/xl ≥ 1024px` 长卷**默认**采用「左 3 栏眉题轨 + 右 9 栏内容轨（净宽约 `880px`）」非对称季刊骨架（D62 降为默认值，不再硬锁）。
- **三级线制**（强制保留，因其为层级语义而非装饰）：`2px` 栏头线 / `1px` 分组细线 / `1px` 行间细线（`≤ 8` 行短表无线）。`color-mix()` 一律 `in oklab`（规避 Chromium 低彩度色相归零 Bug）。
- **内书层**（单篇作品、共读章节、个人主页、世界观词条、上传入口、信箱）：浮动书页 + `0px` 直角（默认），昼夜层间对比度 `≥ 1.20:1`，正文版心 `clamp(32em, 40em, 720px)`（标准 `17px` 下固定 **40 字 `680px`**）。纸纤维瓦片为可选装饰（D42 降为实现细节）。
- **昼与夜同源**：两层共享同一套雾青灰阶与朱砂/松烟双色令牌，仅切换明度。特活可从传统色库选配 `--ev-accent` 与文本安全墨色 `--ev-accent-ink`（D39 降为 Layer 2 可选项，默认不启用）。

### 3.2 字体栈与标点归位（按本机实测修正）

| 角色 | 字体 | 用途 |
| --- | --- | --- |
| 中文展示 | 源流明体 GenRyuMin（OFL） | 刊头、作品标题、栏目眉题 |
| 中文正文 | 思源宋体 / **`"Noto Serif SC"`**（OFL） | 正文、评议、书评。字重 400 / 600 |
| 中文旁注 | 霞鹜文楷 LXGW WenKai（OFL） | 旁注、引文块、共读便笺、提问箱信笺 |
| 中式标点归位 | `PS-CJK-Punct` 子集 | 置于 `:lang(zh)` 栈首，锁弯引号/破折号/省略号/间隔号 |
| 西文 | Newsreader（含意大利体） | 西文正文、刊期数字、`:lang(en)` 引语 |
| 等宽 | JetBrains Mono（OFL） | 序号、字数、日期、矩阵坐标、打字机模板 |
| 界面无衬线 | 纯系统栈 | 表单、排印按钮、索引签、`≤ 12px` 密集标签 |

**字体可用性实测（`C:\Windows\Fonts` 已核查，2026-12-04）**：本机仅装 `NotoSerifSC-VF.ttf`（族名 `"Noto Serif SC"`）；**未装 `LXGW WenKai`，也未装 `Source Code Pro` / `JetBrains Mono`**。因此楷体与等宽必须**自托管 WOFF2** 并交由 `scripts/build-fonts.mjs` 子集化，否则在裸机环境将静默回退到 `STKaiti`/`SimKai` 与系统等宽，造成跨机字形漂移。

- `:lang(zh)` 下 `font-family` 以对应字重的 `PS-CJK-Punct` 居首、西文 `Newsreader` 在前、中文在后。
- 全部字体以 `unicode-range` 分片 WOFF2 自托管，带内容哈希文件名，`immutable` 一年缓存。
- 作者装帧面板只能在上表 WebFont 中选择，不能引入外部字体。
- **严禁 `font-weight: 800` 伪加粗**：`Noto Serif SC` VF 不支持时会退回点阵宋体，这是 V5→V6 字体走样的直接原因。字重只用 300 / 400 / 500 / 600。

### 3.3 关键组件

- `BrandMark` 品牌标识：阴刻飞鸟圆印（`brand-mark.svg`）+「破晓 PowlShaw」字标，`ink` 与 `vermilion` 双变体。V5 的「昼夜严禁反转为空心圆」独断已废除。
- `TrackGlyph` 赛道形符：**V6 取消奇幻/科幻二分**。第 10 届起默认 `'literary'`，行标改用**单色微标**或**作者自拟风物签**（Layer 2）；1–9 届保留旧四项 `fantasy|scifi|out_of_comp|special` 以兼容历史归档。
- `FactionGlyph` 双阵营旗印：`▲` / `▼` 正交于赛道，保留（D59/D60）。
- `WorkIndexRow` 纯排印标题行：等宽序号 → 形符/风物签 → 展示明朝标题（可附一句无剧透导语）→ 右对齐笔名 / 字数 / `NEW`·`UPD` 微戳。全站作品列表统一使用。
- `Etching`、`Icon`、`IndexTab`、`Hairline`、`Colophon`、`EditionNumeral`、`Stamp`、`Fleuron`：保留工艺规格；**「外刊禁用图标」的禁令废除**，图标使用改为 Layer 2 决策。
- 新增 `CycleWheel` 竖版循环转轮：见 `05-events.md`。四要素（竖排 / 节令巨字 / 年份上标 / 焦点恒定循环窗）为不可改动项。
- 新增 `ArictiaButton` 双线框按钮：见 `02-design-system.md` R8。
- 新增 `ReviewTable` 三段式评议台：见 `06-reviews-askbox.md`。

## 4. 信息架构

### 4.1 路由

| # | 路由 | 层 | 说明 | 规格 |
| --- | --- | --- | --- | --- |
| 0 | `/` | 门廊 | 全屏纯净态品牌扉页、随机短句抽取与双分支入口（D66） | 09 |
| 1 | `/home` | 外刊 | 本期排印封面式四段季刊首页（D43、D66） | 09 |
| 2 | `/wander` | 外刊 | **空房间**（对外文案名）：2D 自由落字、三正交属性、抽取/打乱/布置 | 09 |
| 3 | `/powlshaw`、`/powlshaw/[edition]` | 外刊 | 正赛馆与届次页 | 05 |
| 4 | `/events`、`/events/[slug]` | 外刊 | 特活索引与活动微站 | 05 |
| 5 | `/reviews`、`/reviews/[eventSlug]` | 外刊 | **独立一级评议**：星丝墨河展示页 + 三段式工作台（登录可见） | 06 |
| 6 | `/reading`、`/reading/[slug]` | 外刊 | 共读书目、书籍主页与长篇书评 | 07 |
| 7 | `/reading/[slug]/[chapter]` | 内书 | 共读研读台 | 07 |
| 8 | `/salon`、`/salon/notes`、`/salon/threads` | 外刊 | 讨论室门廊（双舱）+ 短笺子页 + 长谈子页 | 08 |
| 9 | `/search` | 外刊 | 检索与高级筛选（含 `Include/Exclude`，承接原 `/archive` 筛选职能） | 09 |
| 10 | `/about` | 外刊 | 导览平面图与《破晓旧制》 | 09 |
| 11 | `/works/[slug]` | 内书 | 单篇作品 | 04 |
| 12 | `/authors/[slug]` | 内书 | 个人书房 | 03 |
| 13 | `/lab`、`/lab/lore/...` | 内书 | 文学实验室（一期占位）与世界观共创馆（三态保留） | 08 |
| 14 | `/desk/...` | 内书 | 书桌与编务台（受邀门禁） | 03/04/05/07 |
| 15 | `/inbox` | 内书 | 站内信箱（D10） | 03 |

全局报头（按 Next.js `(prologue)`、`(editorial)` 与 `(book)` 三路由组隔离壳层，零页内 CLS，D45、D57、D63、D66）：**门廊层 `app/(prologue)`**（`/`）全程隐藏全局报头与奥付，仅右上角保留 `[ 昼 / 夜 ]`；**外刊层 `app/(editorial)`**全程固定 `28px` 刊期状态眉栏 + `64px` 主报头（`92px`）——`28px` 顶眉栏左侧排印当期焦点活动直达链（休赛期印创社纪年与馆藏总篇数）、右侧收纳低频 `[ 漫游 ] · [ 昼/夜 ]`；`64px` 主报头左侧为 `BrandMark`（`24px` 飞鸟墨印 + 横排站名「破晓 PowlShaw」，点击默认回 `/home` 季刊首页，移除冗余「首页」文字项；返扉页 `/` 入口置于页脚 `Colophon`），桌面 `≥ 1024px` 中部舒朗排印 正赛 / 特活 / 共读 / 讨论室 / 世界观（按开关）/ 归档，右侧仅留高频三项 `[ 检索 ⌘K ] · [ 信箱 ] · [ 书桌 ]`（外刊严禁挂图标，D60）；`< 1024px` 平板与移动端外刊页主栏自动收折频道与低频项至右侧纯排印 `[ 目录 ]` 纸面抽屉（主栏仅留 `BrandMark · [ ⌘K ] · [ 目录 ]`）。**内书沉浸阅读路由**（单篇作品、共读研读台与世界观词条页）在 `≥ 640px` 按输入精度分流（键鼠桌面 `pointer: fine` 为 **`34px` `.ps-system-ui` 护眼阅读眉栏 + `64px` 主栏 = `98px`**，触控平板 `pointer: coarse` 为 **`44px` 阅读眉栏 + `64px` 主栏 = `108px`**），在 **`< 640px` 移动端首屏直接合并为 `48px` 单栏沉浸报头**（`[← 返回] · 篇/章名 · [标准纸本] · [⋯ 工具与导航抽屉]`，底沿紧贴 `1px --ws-accent` 进度线）。向下滚过一屏后桌面端 `translateY` 收起 `64px` 主栏并常驻 `34px` 阅读眉栏，移动/触控平板端整组上收仅留 `1px` 进度线与底边 `[标准纸本]` 常驻逃生角标（上滑 `≥ 48px`、底边轻触、弹层打开或键盘聚焦即展开，废除触顶恢复手势）。

### 4.2 权限、缓存与 SEO 矩阵

角色：`guest`（未登录）、`member`（受邀成员）、`curator`（策划人）、`admin`。
SEO 默认值（D05）：全站输出 `noindex`；下表「可收录」列为允许输出 `index` 的例外。

| 路由 / 资源 | 读 | 写 | 可收录 | 缓存 |
| --- | --- | --- | --- | --- |
| `/`、`/home`、`/about`、`/powlshaw`、`/events` 索引页 | 全部 | curator/admin 配置 | 是 | 未登录走公开 `'use cache'` + `cacheTag`（含 `'prologue'` / `'home'` / `'site-copy'`），写入后 `updateTag` / `revalidateTag(tag, { expire: 0 })` |
| `/works/[slug]` 公开稿 | 全部；气泡与个人状态仅 member | 作者编辑；member 标记、评论、气泡 | 否，作者可按篇开启 | `proxy.ts` 首字节权威可见性预检放行后，正文与编译后 CSS 复用服务端 `'use cache'`；**凡携带有效 `ps_session` 的 HTTP 响应一律注入 `private, no-store` + `Vary: Cookie`**（防个人顶栏跨用户缓存泄露），仅对 `allow_robots_index = 1` 公开页剥离 `X-Robots-Tag: noindex`；个人状态与气泡走私有接口 |
| `/works/[slug]`（含 `/works/[slug]/[chapterSlug]`）仅成员可见稿 / 截稿封存稿（`submitted_sealed`） | `members_only`：member；`submitted_sealed`：仅该作品作者与**非参赛 `admin`**（遵循 `05` 利益冲突锁，参赛管理员同样阻断） | 作者 | 否（强制） | 无权访问由 `proxy.ts` 首字节返回真 `403`；有权限访问注入 `private, no-store` |
| `/events/[slug]/reviews` | 全部（关联 `members_only` 稿件对 guest 脱敏） | 报名评委、作者附言；curator 编务互导 | 否 | 未登录 `guest` 走公开 `'use cache'`；持 Cookie 登录 `member` 由 `proxy.ts` 注入 `private, no-store` 直出含 `members_only` 完整 SSR（零插行 CLS） |
| `/reading`、`/reading/[slug]` | 全部（书目、简介、公开书评） | admin 发书；报名成员写书评 | 否 | 公开 `'use cache'` |
| `/reading/[slug]/[chapter]` | 报名成员；结营后可切换为全体成员只读 | 报名成员气泡 | 否（强制，含 `noarchive`） | 未报名/未登录由 `proxy.ts` 首字节返回真 `403`；报名成员 `private, no-store` |
| `/salon` | 全部（`members_only` 贴对 guest 隐藏） | member | 否 | 未登录 `guest` 走公开 `'use cache'`；持 Cookie 登录 `member` 注入 `private, no-store` 直出合并 SSR |
| `/authors/[slug]` 公开面、`/lore` 开馆态 | 全部 | member / 主创 / curator | 否（书房可由作者开启） | 公开 `'use cache'`（`/lore` 由 `proxy.ts` 预检灰测状态） |
| 私密抽屉、`/inbox`、`/lore` 灰测态、`/desk/*` | 本人 / 白名单 / 对应角色 | 同左 | 否（强制） | 私有 `private, no-store` |
| `/api/media/works/*`、`/api/media/lore/*`、`/api/private/media/books/[bookId]/[file]` | 经 `media_assets` O(1) 实时查源实体权威可见性、`scope`（`draft_only` 仅作者/admin）、`chapter_index` 章节进度锁、灰测白名单 / 报名鉴权（D51） | 仅经 `upload_jobs` 状态机入库 | 否 | 路由本身不进共享缓存，验权后签发 `120s` R2 Presigned GET `307`（非公开/草稿/共读私有媒体强制附 `response-cache-control=private, no-store`） |
| `/fonts/*`、`/etchings/*`、`/textures/*` | 全部 | 构建期（强制带内容指纹文件名） | 允许 | `public, max-age=31536000, immutable` |

**未登录 vs 权限不足 HTTP 状态码契约**：
- 个人工作台页面（`/desk/*`、`/inbox`）：未登录 → `307 Redirect` 至 `/login?next=...`；已登录但角色不足（如 `member` 访问 `/desk/admin` 或 `/desk/curator`）→ `proxy.ts` 首字节内部 `rewrite('/_forbidden', { status: 403 })` 输出真实 HTTP `403`。
- 受限内容页面（`members_only` / `submitted_sealed` / `draft` `/works/[slug]`、未报名或 `taken_down` `/reading/[slug]/[chapter]`、非白名单灰测 `/lore/*`）：未登录或无权 → 不重定向，统一由 `proxy.ts` 首字节返回真实 HTTP `403`（灰测 `/lore` 渲染弦月预告扉页并附私有头）。
- `/api/*` Route Handlers：未登录 → `401` JSON；已登录但无权 → `403` JSON。

私有响应与登录态防泄露头统一由 `src/proxy.ts`（页面路由）与 `withPrivateNoStore()`（Route Handler）注入：**HTTP 边缘缓存与 Next.js `'use cache'` 数据层彻底解耦**——凡携带有效 `ps_session` 的响应一律注入 `Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0`、`Pragma: no-cache`、`Vary: Cookie`（杜绝含个人顶栏的 SSR HTML 跨用户泄露）；私有页面额外附加 `X-Robots-Tag: noindex, nofollow, noarchive`，而公开可收录页（`visibility = 'published'` 且 `allow_robots_index = 1`，以及 5 个白名单公开索引页）仅剥离 `X-Robots-Tag: noindex`，底层正文仍复用服务端 `'use cache'`。`robots.txt` 另对已知 AI 训练爬虫整体 `Disallow`。

## 5. 架构概要

完整规格见 `01-platform.md`。

- **框架与运行时**：Next.js 16.4.5+ App Router（启用 `cacheComponents` / `'use cache'`；已弃用 `experimental.authInterrupts`，改由 `proxy.ts` 首字节真 `403`）、React 19.3+、Node 24 LTS（D25）、TypeScript strict、Tailwind CSS v4（`@theme inline`）、Drizzle ORM。
- **单仓目录与契约边界**：保持 pnpm workspace（根目录 `AGENTS.md` 锁定目录写权与 `git worktree` 硬隔离边界）；共享静态契约位于 `packages/contracts/`（Drizzle 类型、Zod Schema、DTO 与 `cacheTag` 枚举，冻结期修改后双端 rebase），Drizzle Schema 与客户端位于 `packages/db/`，主应用位于 `apps/web/`（含 `src/config/site-copy.ts` 与职责拆分的 `src/lib/server/`、`src/lib/ui/`），阶段工单位于 `docs/handoff/`，离线迁移工具位于 `tools/legacy-migration/`（不进入线上部署包）。
- **云端单一生产栈与本地开发解耦**（D06、D46）：
  - **生产环境**：唯一采用 **Vercel + Turso Cloud (`libSQL`) + Cloudflare R2**（P1 实测 `hkg1` / `sin1` 大陆成员双网与冷备链路后定死单主区，Vercel 函数区贴靠 Turso 主库）。
  - **存储三桶物理隔离**：R2 拆分为 `staging`（24h 自动过期临时桶）、`media`（正式不可变键私有桶）、`backups`（开启 Bucket Lock 的独立备份桶）；所有上传经 `staging` 预签名直传 + `upload_jobs` 事务外解析入库，媒体读取经逻辑路由实时验权签发 `120s` 预签名 `307`。
  - **本地开发与单测**：支持 `file:local.db` 与本地目录模拟适配器实现零云依赖启动，但预生产门禁必须在真实独立 Preview Turso 与 R2 桶上验收。
- **鉴权**：自研 HttpOnly 会话 + Node 原生 `scrypt` 密码哈希；邀请码注册；管理员签发 15 分钟一次性重置口令；基于 `auth_rate_limits` 表的 `user_ip` + `ip` 双层防 DoS 登录限流（D27）。
- **检索**：增设关系伴生表 `search_documents` 对齐 SQLite FTS5（`unicode61`），写入同步输出 `Intl.Segmenter('zh-CN')` 词元与连续汉字重叠双字元（CJK Bigram），单字查询走标题/已揭面笔名/词条别名索引匹配；D22 下架仅翻转伴生表 `visibility_scope` 免重分词。全站 FTS5 不索引共读气泡，登录成员可独立检索本人气泡与划线笔记（D28）。
- **三层异地灾备与分权清理**（D06、D25、D52）：① Turso 原生 PITR 用于快速回滚；② 海外 GitHub Actions（仅持 Turso 只读令牌）每日从一致时点导出全库与增量全密文媒体（`cas/<hmac_sha256>.age`，独立 `manifest`），经固定版本 `zstd` CLI 压缩与 `age` 公钥加密写入独立锁定 `backups` 桶；清理任务通过独立鉴权端点 `POST /api/internal/cleanup-expired` 校验 `site_settings['backup.last_verified_at']` 后触发分批清理，实现读写凭证物理分离；③ 按周/月或里程碑产出脱敏纯文本主权文化归档包（Markdown / JSON / `.xlsx`）；④ 成都轻量服务器仅持 `backups` 桶只读令牌单向 `rclone` 拉取密文落盘验校（解密私钥离线另存）。
- **测试**：Vitest（单元、沙盒编译器、导入导出往返、并发乐观锁）+ Playwright（Preview 真实云端关键路径、响应头与状态码断言、视觉回归）。

## 6. 数据模型总览

共 **44 张业务领域表 + 5 张平台底座表（`auth_rate_limits`、`action_rate_limits`、`upload_jobs`、`media_assets`、`search_documents`）+ 1 张 FTS5 虚拟表（`search_documents_fts`），合计 50 张表对象**（较 V5.5 原 42 张新增 8 张：`media_assets`、`action_rate_limits` 归属 01；`work_chapters`、`work_drafts` 归属 04；`review_seconds`、`askbox_mutes` 归属 06；`margin_bubble_replies`、`margin_bubble_reactions` 归属 07）。字段级定义与显式 `ON DELETE` 外键级联写在各模块规格中，归属如下：

| 领域 | 表 | 规格 |
| --- | --- | --- |
| 身份 | `users`、`sessions`、`invite_codes`、`authors`、`pen_name_claims`、`notifications` | 03 |
| 作品 | `works`、`work_authors`、`work_chapters`、`work_drafts`、`work_revisions`、`work_relations` | 04 |
| 文末互动 | `work_marks`、`comments` | 04 |
| 活动 | `events`、`event_tracks`、`event_judges`、`event_submissions`、`event_participations`、`rule_snapshots`、`event_match_groups`、`event_match_votes` | 05 |
| 评议与提问 | `reviews`、`review_seconds`、`review_citations`、`review_postscripts`、`askbox_items`、`askbox_mutes` | 06 |
| 共读 | `margin_bubbles`、`margin_bubble_replies`、`margin_bubble_reactions`、`reading_books`、`reading_chapters`、`reading_enrollments`、`reading_essays` | 07 |
| 讨论室 | `salon_posts`、`salon_replies` | 08 |
| 世界观 | `lore_universes`、`lore_entries`、`lore_revisions`、`work_lore_links` | 08 |
| 站务与安全 | `site_settings`、`auth_rate_limits`、`action_rate_limits`、`upload_jobs`、`media_assets`、`bulletins`、`legacy_redirects` | 01 / 09 |
| 检索 | `search_documents`（关系伴生表）、`search_documents_fts`（虚拟表） | 01 |

相对 V4 / V5.5 的关键增量：V5.5 阶段新增 `notifications`（D10）、`salon_replies`、`site_settings`、`auth_rate_limits`（D27 双层防 DoS 限流）、`upload_jobs`（D46 幂等上传与事务外解析状态表）、`search_documents`（D28 检索关系伴生表）、`bulletins`、`legacy_redirects`、`event_match_groups` 与 `event_match_votes`（D30），补齐 `works.version`、`works.lore_universe_id`、`comments.is_work_author_anon`、`comments.deleted_at`、`events.sort_order`、`reviews.deleted_at`、`review_citations.to_review_id NULLABLE`、`askbox_items.status`（`'answered_held'`）与 `lore_universes.lead_user_ids_json`；**V5.6 阶段继续新增 6 张表**——`media_assets`（D51 统一媒体鉴权与孤儿回收）、`action_rate_limits`（D55 全站 UGC 写接口分布式限流）、`work_chapters`（D53 长篇分章）、`work_drafts`（D53 已发布作品草稿副本隔离）、`review_seconds`（D55 评议附议独立关系表，消除多人并发写 JSON 数组冲突）与 `askbox_mutes`（D55 提问箱静默拉黑表）。

**V5.7 全站模型同步与异常生命期约束**：
- **跨表枚举与关键列同步**：`works.visibility` 枚举扩展为 `'draft' | 'pending_review' | 'submitted_sealed' | 'published' | 'members_only'`（新增 `'submitted_sealed'` 支撑 `blind_release_mode = 'at_deadline'` 截稿前交稿封存）；`users.status` 统一为 `'active' | 'suspended' | 'deactivated'`；`work_revisions` 补齐 `chapter_id`（`NULLABLE FK → work_chapters.id ON DELETE SET NULL`）支撑分章修订快照；`salon_posts` 补齐 `source_work_id`（`NULLABLE FK → works.id ON DELETE SET NULL`）精准支撑 D22 下架联动；`reading_books` 补齐 `copyright_basis`（授权/研读依据）与 `status = 'taken_down'` / `taken_down_at`（版权紧急下架态，开启后页面/插图/检索 0 秒阻断）；`media_assets` 补齐 `scope`（`'published' | 'draft_only'`）、`chapter_index`（共读章节进度锁）与 `is_bright`（上传期自动高亮度/白底检测布尔位，D61）；`events.emblem_asset_key` 收紧为受控枚举（核心活动题饰键 + 6 枚储备题饰键，D58）；`search_documents.doc_type` 补齐 `'work_chapter'`。
- **账号封禁、退社注销与误发撤稿边界**：① **账号封禁**：管理员置 `users.status = 'suspended'` 时，同一短事务立即清空该用户全部活跃 `sessions` 与 `reset_token_hash`，实现 0 秒强制下线；② **成员退社注销**：执行软注销置 `users.status = 'deactivated'`（不物理删 `users` 行，避免破坏历史作品与评议外键完整性），同事务清空全部 `sessions`、重置口令并驳回待审认领，保留已发表/内部馆藏文学档案署名（如需撤回公开作品按 D04/D22 线下协商转 `members_only`），个人私密抽屉与通知按成员意愿清理或封存；③ **作者误发短时撤稿**：仅允许对**发布 ≤ 15 分钟、零任何外部互动（零评议、零评论、零文末标记、零共读气泡）且未绑定任何活动投稿**的非活动公开作品执行一次性「误发撤回至 `draft`」（同事务清除公开检索索引并立即 `updateTag`），超出该边界一律由管理员按 D22 转内部馆藏（`members_only`）。

全局约定：业务表主键为 ULID 文本（历史迁移实体采用确定性命名空间哈希映射的 26 位 Crockford Base32 类 ULID，D56；`search_documents` 主键为对齐 FTS5 的整型 `rowid`）；时间为 UTC ISO 字符串；JSON 字段使用 Zod schema 校验后写入，高频多人并发互动已拆分为独立关系表（`review_seconds`、`margin_bubble_replies`、`margin_bubble_reactions`），其余低频 JSON 配置字段写入前须经 Zod 校验并在并发场景配合 `version` / `updated_at` 乐观锁；任何面向公众的序列化器及编务 `.xlsx` 均不得输出 `user_id`；无记名选票表 `event_match_votes` 在任何公开、后台及文化归档序列化器中均不得输出 `voter_user_id`。

## 7. 实施路线（D02、D18、D50、D56）

一次性上线，按技术依赖拆分为 **Phase 0（规格冻结）+ 8 个实施阶段（P1–P5、P6a、P6b、P7）**串行实施；遵循「先冻结跨模块契约，再验云端平台闭环，再铺业务功能」，每阶段结束必须通过门禁才进入下一阶段。三端多模型协同分工（Gemini Web Neon × DSH GPT-6.2 Sol × Antigravity）、`git worktree` 物理隔离与阶段工单流程详见同目录 [2026-12-02-powlshaw-v5.10.1-audit-and-tri-model-plan.md](../2026-12-02-powlshaw-v5.10.1-audit-and-tri-model-plan.md) 与根目录 `AGENTS.md`。

> **单人维护二期插拔分层策略（V5.7）**：为确保一人 + AI 编码代理在可控复杂度内高质量交付一期核心主站，**`05` 特种交互画板**（可缩放文学地图、动态贝塞尔连线、沙盒场景树等高成本定制画布）与 **`08 /lore` 时空坐标轴 / 自动反链引擎**在一期**完整预留数据库结构、Schema 字段与只读/导出契约**，其重交互前端 UI 列入**二期插拔模块（Phase 2 Optional Plugins）**，按需平滑挂载而不阻塞一期上线门禁。

| 阶段 | 内容 | 门禁 |
| --- | --- | --- |
| Phase 0 V5.10.1 规格冻结 | 全站 11 份设计文档（`00`–`10`）对齐 V5.10.1 终审契约（含 D51–D67、14 项 P0 跨文档核验收口、Next.js 16.4.5+ 安全基线、独立门廊 `/` 与 `/home` 拆分、全站文案词典 `site-copy.ts`、`packages/contracts` / `packages/db` 拆包与根目录 `AGENTS.md`）：锁定 50 张表（`44+5+1`）Schema 与完整 `ON DELETE` 外键矩阵、全局安全响应头（CSP）、Phase 0 冻结环境变量与密钥总表、`site_settings` 与 `cacheTag` 注册表、25 项核心资产 + 6 枚储备题饰挂载表、外刊 3+9 非对称骨架与内书开本/三栏防溢出规约、盲审防侧信道与迁移回滚护栏 | 11 份规格交叉引用与数值口径零冲突；50 张表外键矩阵、所有端点、CSP、视觉令牌与环境变量密钥清单定稿冻结；双 worktree 均跑通 `pnpm verify` |
| P1 地基、云端闭环与设计系统 | 清空旧仓；平台底座（01：Turso `libSQL`、R2 三桶与 `upload_jobs`、`proxy.ts` 真 403、三层灾备脚本）；尺度与暖墨令牌、OFL 字体与 `PS-CJK-Punct`、飞鸟标识与博物题饰矢量掩膜、排印控件、`site-copy.ts` 词典骨架与 `(prologue)`/`(editorial)`/`(book)` 三路由组壳层（02） | **真实 Preview 五闭环全绿**（Turso 外键/FTS5/短事务、R2 三桶直传重试、热缓存撤权、海外加密产包 + 成都只读拉取、**首次从空库与空桶恢复演练**）+ 大陆至少两网实测敲定 `hkg1`/`sin1`；**视觉定调样张**人工签收（D29）；对比度全绿；`1280px` 下 `[A+] 21px` 零水平溢出、移动端内书首屏壳层 `≤ 48px`、跨路由与沉浸收起 CLS ≤ 0.01 |
| P2 身份、作品与阅读 | 03 中账号/笔名/书房骨架；04 全部（编辑器、`ws-` 无感沙盒、`works.version` 乐观锁、阅读页、修订、文末互动） | 沙盒恶意样例与 Tailwind 类名逃逸全部被拦截；顶栏不可被遮挡；私密稿真 403 响应头与 D22 全链路收拢断言通过 |
| P3 历史档案与发现 | 10 的作品部分（含 `node-unrar-js` 读取 `.rar`、批注/元数据隐私深扫与防覆盖锁）；09 除合订本外全部（`/` 门廊扉页与「飞鸟归位」、`/home` 季刊首页、`/wander`、`/archive`、检索、RSS、OG、关于与 `/desk/admin` 文案/短句库编辑台） | 迁移核对清单经管理员确认；连跑两次幂等一致且抽检 50 篇零乱码；CJK Bigram 生造专名/单字/长句召回测试全绿 |
| P4 活动与评议 | 05 正赛与活动基础（含 `<=` 截稿事务契约）；06 全部（双轨 `.xlsx`、`─── [破晓附栏] ───`、`answered_held`）；10 的评议表部分 | 双轨 `.xlsx` 往返零丢失且公开版无 `_ps_meta`；登录态评议 SSR 零插行跳动；三视角引述与删评降级正确 |
| P5 共读与信箱 | 07 全部；03 的私密抽屉与信箱 | 未报名从页面、插图、章节检索三入口访问均拦截（403 / 零命中 + 私有头）；气泡并发回应零覆盖丢失 |
| P6a 特活引擎与阵营对决 | 05 五维原子能力底座（含阵营 Tag BP 对决展板 `▲/▼`、规则快照与单机试玩模拟器；特种交互画板如文学地图/贝塞尔连线/沙盒场景树预留数据契约、前端 UI 列入二期插拔模块）；10 的特活表部分 | 修改规则包后旧凭证卡不变；阵营对决未揭面期零阵营/教练/投票人泄露且揭面幂等不重记账；单机试玩零写请求 |
| P6b 社区客厅、世界观与合订本 | 08 核心（`/salon` 登录直出 SSR + `/lore` 三态、词条编修与主创鉴权；`/lore` 时空坐标轴与自动反链预留字段契约、UI 列入二期插拔模块）；09 合订本工坊（EPUB 3.0 + 两步 PDF，竖排诗横排归一化） | 灰测态非白名单真 403 / 预告扉页不可穿透；EPUB 通过 `epubcheck`；8 页 A5 测试 PDF 骑马钉重排页序准确且无竖排溢页 |
| P7 全量验收与正式放行 | 全站回归、三断点响应式、键盘可达性、冻结清单与切换前快照、低峰放行，并强制执行**四项破坏性演练**：① 过期会话/登录态缓存/下架压测（验证过期 Cookie 降级 `guest`、登录态公开页含 `private, no-store` 防跨用户泄露与 D22 下架 0 秒撤权）；② 大体积 EPUB（默认 `25 MB` / Pro `50 MB`）强杀租约与 Fencing Token 防踩踏演练（中断 `/commit` 验证 `330s` 租约回收、Fencing Token 防旧 Worker 覆盖与 `staged_media_keys_json` 清理）；③ 盲审渗透测试（验证隐名期防侧信道、`submitted_sealed` 隔离、随机 `slug`、哈希乱序与参赛 `curator` 盲态只读）；④ PITR 与成都密文冷备还原演练（带全量历史数据在空库空桶解密还原 `cas/<hmac>.age` 并复测 PITR 回滚） | 四项破坏性演练全部零缺陷通过；空环境全量恢复后 50 张表记录/外键/媒体哈希 100% 对齐；匿名与私有内容热缓存复测零泄露；Lighthouse 无障碍 ≥ 95 |

## 附录 C：V5 决策（D31–D67）在 V6 的处置

V6 不推翻 V5 的工程判断，只重新划分「底线 / 默认 / 白名单」。共 37 项，处置如下。

### C.1 原样保留（18 项，均为工程或安全价值）

| D | 主题 | 保留理由 |
| --- | --- | --- |
| D34 | 中西标点归位（`PS-CJK-Punct`） | 排印正确性，与审美无关 |
| D36 | 题饰局部特写与矢量化掩膜 | 工艺管线可复用 |
| D46 | R2 三桶物理隔离与幂等上传 | 数据安全 |
| D47 | 自由 CSS `ws-` 沙盒 | 样式不外泄（G2） |
| D48 | 显式身份绑定与揭面门闩 | L0-1 支撑 |
| D49 | 双轨 `.xlsx` 互导与引述消歧 | G4 无损导出 |
| D50 | 合订本竖排归一化与阶段拆分 | 合订本仍需要 |
| D51 | 统一媒体映射与媒体安全 | O(1) 鉴权 |
| D52 | 会话降级与内部路由隐藏 | L0-2 支撑 |
| D53 | 上传租约与流式 EPUB | 稳定性 |
| D54 | 赛事人工主控防侧信道 | L0-1 强化 |
| D55 | 分布式限流与保序检索 | 抗滥用 |
| D56 | OG 缺字兜底与控件对比度 | L0-4 支撑 |
| D59 | 朱砂/松烟语义与交互状态色表 | 语义层保留，删除「仅此一色」的独断 |
| D60 | 整像素 SVG 形符与尾花 | 渲染精度 |
| D61 | 纸纹三档签收与 `--font-ui` | 保留；字体栈按 V6 实测修正 |
| D66 | 独立门廊与 `/home` 迁移 | 架构正确 |
| D67 | 双层文案词典（`site-copy.ts`） | 全站文案收口 |

### C.2 改写为 Layer 1 默认值（12 项，不再是一刀切禁令）

| D | V5 原禁令 | V6 处置 |
| --- | --- | --- |
| D31 | 图形「绝不侵入正文与高密度表格」 | 默认不侵入；侵入需 `zone` 登记 |
| D32 | 暖昼暖墨夜同源（`#14130F`） | 改晓雾青白 + 墨砚夜；「昼夜间同源」原则保留 |
| D33 | 赛道形色双编码（奇幻 `●` / 科幻 `■`） | 因取消二分而失效；改单色微标 + 自拟风物签 |
| D35 | `--u:1em` / `--lh:1.92em` 硬基准 | 保留尺度体系；`--lh` 允许 zone 微调 |
| D38 | 「昼夜严禁反转为空心圆」 | 保留飞鸟印；删除该独断 |
| D39 | 特活 6 组传统色库强制 | 改 Layer 2 可选项，默认不启用 |
| D40 | 直角 `1px` 墨框主按钮 | 保留为**默认**主按钮；zone 可变 |
| D41 | 静默为底 + 四仪式时刻 | 保留（与 L0-6 一致） |
| D43 | 首页 12 栏排印封面 | 保留为默认；zone 可替换 |
| D44 | 制图师图法（`≤12%` 平涂、`≤2` 色相） | 默认保留；`/lab` 可放宽 |
| D62 | 外刊「3+9」非对称骨架 | 保留为默认；废除「必须 3+9」硬锁 |
| D64 | 内书开本留白与正文缩进律 | 保留为默认；允许分区覆盖 |

### C.3 降为实现细节（4 项，不再是设计底线）

| D | V5 地位 | V6 处置 |
| --- | --- | --- |
| D42 | 预烘纸纹瓦片 `≤6KB` AVIF | 可选装饰 |
| D45 | 三路由组壳层 + `28+64=92px` 报头硬锁 | 三路由组保留；报头厚度改弹性 `clamp()` |
| D57 | 内书侧栏 `13.5/15.5rem` + 三栏展开 | 实现细节；保留防溢出要求 |
| D65 | 讨论室 `3+9` + 拔句去框 | 拔句版式保留；`3+9` 降为默认 |

### C.4 明确废除（3 项，均为像素硬锁）

| D | 原内容 | 废除理由 | 承接 |
| --- | --- | --- | --- |
| D37 | 10 核心 + 6 储备题饰，高度 `3 --lh` 硬定 | 与「图形不得侵入」叠加，压制版面自由度 | 工艺由 D36 保留，高度改弹性 |
| D58 | 题饰谱系扩尺与储备库替换 | 同上 | 同上 |
| D63 | `28px + 64px = 92px`「硬锁不变」 | 与「报头弹性化」直接冲突 | 并入 D45 弹性报头 |

> D37 / D58 / D63 属同一谱系（题饰与报头的像素硬锁），合并处理。视觉工艺不丢，只去掉「不可变的数值」。

## 附录 A：参考站机制对照（压缩版）

原则：「去皮取骨」——只取结构与交互，剥离原站配色与圆角，按纸墨令牌重铸。

| 机制 | 参考站 | 落位 |
| --- | --- | --- |
| 和纸外框包暖白内页、修订戳 | 児玉まりあ文学集成、トーチweb | 内书层、`UPD` 修订戳（04） |
| 右对齐明朝眉题、奥付页脚、飞鸟圆印与字标 | 夏葉社、点滅社、ナナロク社 | 全局奥付、`BrandMark`（02） |
| 季刊排印封面、留白、昼夜同纸 | VERSE、Granta、The White Review | 首页封面骨架、暖昼/暖墨夜（09/02） |
| 零图纯文本标题索引 | NOON Annual、Bear Blog、WriteFreely | `WorkIndexRow`（02） |
| 文学时钟 | Literature Clock | 首页封面封底引语（09/10） |
| 博物与天文仪器铜版题饰 | Met Open Access、Biodiversity Heritage Library、Old Book Illustrations | 矢量化页眉藏书票题饰（02） |
| 作者作用域 CSS + 隐藏作者样式；包含/排除筛选 | AO3 | 自由 CSS 沙盒（04）、归档筛选（09） |
| 档案体变形、黑幕、折叠盒 | SCP Foundation、萌娘百科 | 卷宗模板与斜杠块（04）、词条防剧透（08） |
| 旁注、悬停预览、段落编号 | 识典古籍、Gwern.net、OpenEdition | 旁注走廊（04）、双链预览（08）、评议段号锚（06） |
| 逐段锁步对照 | Aquinas.cc、Asymptote | 对照阅读器（04/05） |
| 分章共读、续读、书评 | 微信读书、网易蜗牛读书、Koodo | `/reading`（07） |
| 想读/在读/已读、标签、点格子墙 | 豆瓣读书、Bangumi | 文末互动（04）、书房（03） |
| 划词引述、回链计数、高信噪比流 | Discourse、Tildes、Lobsters | 评委互动（06）、讨论室（08） |
| 剧透分级 | VNDB | 检索剧透折叠（01/09）、章节剧透锁（07） |
| 先答后公开提问箱 | Askbox、村上さんのところ | 提问箱（06） |
| 词条构筑、互斥、算分 | Moxfield、PRTS Wiki | 规则快照构筑台（05） |
| 盲猜连线与揭晓 | 任意门图灵测试、Art Fight | 猜作者连线板（05） |
| 场景树、文学地图 | 明日故乡、搜韵、全历史 | 沙盒场景树、文学地图（05）、世界观地理轴（08） |
| 共享词表、联合署名 | ParaTranz | 合写小队（05） |
| 多世界共创、正典/演绎 | 荏苒之境、Noita Wiki | `/lore`（08） |
| 无计数摘句 | Are.na | 讨论室 `[摘句]`（08） |
| 手账流、伴读微盒 | 竹箒日記、Poolsuite | `[手账]`（08）、伴读微盒（04） |
| 建书篮合订本 | 中文无治主义图书馆 | 合订本工坊（09） |
| 竖排稿纸、注音、窄诗栏 | しずかなインターネット、青空 in Browsers | 诗笺纵排模板（04） |
| 打字机原稿、红井号手稿 | Msaktype、Contained Love | 两套模板（04） |
| 平面案内图、弦月序幕 | 熱海山河、tsukiweb | `/about` 平面图（09）、世界观灰测扉页（08） |
| 门廊扉页与双线交错套框双分支 | arictia.github.io | 独立门廊扉页 `/` 与 `GateFrameButton`（02/09，去渐变按和纸墨线重铸） |
| RSS、阅读进度尺 | Substack、craigmod.com | RSS（09）、进度尺（04） |

其余约 190 个参考站按七个流派（日系和纸、欧美纯文学、华语人文、数字花园、学术档案、克制社区、实验活动）只吸收排印细节，不单独建功能；清单保留在 V4 §2.3。

## 附录 B：《破晓旧制》种子（`/about` 预置，管理员可编辑）

> **破晓旧制**
> - **组织与评议**：写作组分为写作组本体和评委组。评委组由写作组组员自愿报名参加，负责对每一次写作活动进行评议（交稿截止后 1–2 周内），评议完成后视安排于周末线上或线下举行创作谈。
> - **正赛与外场**：破晓正赛分为奇幻组与科幻组，采用关键词抽签写作形式（写作期通常 3–4 周）；错过截稿时间的投稿计入「破晓外场」，评委自由决定是否对外场作品进行评议。
> - **三代赛制演进**：第 1–3 届采用随机分组双败淘汰制；第 4 届定型为一轮—二轮—决赛三段，前两轮分组获至少一胜即获决赛门票；第 5 届及以后取消分组，前两轮由评委投票判定作品是否通过，取得至少一次通过即获决赛门票。
> - **学年自然节律与特殊活动**：正赛避开期中期末，秋季招新后开启一轮，春季期末月前举行决赛；寒暑假及学期空档自由举办冬活、夏活与穿插实验活动（交换写作、二段渐进作战、危机合约/人月计划/舒适圈破壁机/异世界转生、双阵营 Tag BP 对决〔如 pawlkmon 对决〕、虚构写作、中秋合写、沙盒写作、文学地图等），由每年策划人自由沿袭优化或开创全新交互形式。

## 相对 V4 / V5.5 的变更（V5.6 修订要点）

1. **决策记录增补 `D51`–`D56`**：统一收口媒体安全与 `media_assets` 映射、会话清除降级与全密文分权灾备、`upload_jobs` 租约回收与长篇/草稿分表、赛事防侧信道与票数动静分离、全站分布式限流与双列保序中文 FTS5、以及动态 OG 兜底、`--border-control` 对比度修复、全站注册表与确定性迁移回滚护栏。
2. **数据模型总览扩展至 48 张表对象（V5.7 再增 2 张气泡子表至 50 张）**：在 V5.5 原 42 张表基础上新增 6 张表（`media_assets`、`action_rate_limits` 归属 `01`；`work_chapters`、`work_drafts` 归属 `04`；`review_seconds`、`askbox_mutes` 归属 `06`）。
3. **实施路线补充 Phase 0 与 P7 四项破坏性演练**：新增 Phase 0 规格冻结关卡，并在 P7 门禁强制纳入过期会话/下架压测、50MB EPUB 强杀租约恢复、盲审渗透测试、PITR 与成都密文冷备还原演练。

## 相对 V5.6 的变更（V5.7 修订要点）

1. **登录态 HTTP 缓存与数据层 `'use cache'` 彻底解耦（§4.2）**：明确凡携带有效 `ps_session` 的响应一律注入 `Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0`、`Pragma: no-cache`、`Vary: Cookie` 杜绝个人顶栏跨用户缓存泄露；公开可收录页仅剥离 `X-Robots-Tag: noindex`，底层正文仍复用服务端 `'use cache'`。
2. **自由 CSS 沙盒降级与封堵修正（D47）**：废除失效的 `@supports not (selector(:scope))`，改为 PostCSS 构建期直接输出作用域化选择器（或 `@supports not at-rule(@scope)`）；`.work-skin-canvas` 内禁 `position: fixed`（自动降级 `sticky`/`relative`），明文封禁 `@page`、`@media`、`@counter-style`、`@view-transition`、`@import`、`@font-face` 及 `html`/`body`/`:root`/`:has()`/`[data-theme]`。
3. **全站模型与跨文档路由对齐（§4.2、§6、D07）**：同步 `works.visibility` 新增 `'submitted_sealed'`（支撑 `blind_release_mode = 'at_deadline'`）、`users.status`（`active | suspended | deactivated`）、`work_revisions.chapter_id`、`salon_posts.source_work_id`、`reading_books.copyright_basis` 与 `taken_down`、`media_assets.scope`/`chapter_index` 及 `search_documents.doc_type = 'work_chapter'`；统一共读私有媒体路由为 `/api/private/media/books/[bookId]/[file]`。
4. **单人维护二期插拔分层与异常生命期边界（§6、§7、D22、D23）**：明确 `05` 特种交互画板与 `08 /lore` 时空坐标轴/自动反链预留数据结构但 UI 列入二期插拔模块；补齐账号封禁（`suspended` 立即清空活跃 `sessions`）、成员退社软注销（`deactivated`）与作者误发短时撤稿（`≤ 15 分钟`、零外部互动、非活动稿）治理边界；同步 Phase 0 环境变量/CSP 冻结与 P7 `300s` 租约及 Fencing Token 破坏性演练。

## 相对 V5.7 的变更（V5.8 视觉与一致性终审修订要点）

1. **内书三栏 `rem` 解耦与 `xl ≥ 1280px` 零溢出锁定（D35、D57）**：将左目录与右走廊从随正文字号膨胀的 `14em / 16em` 改为固定 `13.5rem (216px)` 与 `15.5rem (248px)`，正文版心施加 `clamp(32em, 40em, 720px)`，确保在 `1280px` 桌面视口下将 `[A+]` 放大至最大 `21px` 时三栏完整展开且零水平滚动溢出。
2. **触控精度分流与移动端内书 `48px` 单栏沉浸报头（D45、D57）**：以 `@media (pointer: coarse)`（`44px`）与 `(pointer: fine)`（`34px`）替代单一 `640px` 宽度判断覆盖 iPad 触控屏；`< 640px` 移动端内书路由首屏合并为 `48px` 单栏沉浸报头释放 `60px` 首屏空间；同步清理 `00 / 04 / 07 / 08` 全部旧版 `28px` 移动眉栏与「轻触顶端热区」残留表述。
3. **纸层分离度、夜间朱砂与特活双令牌校准（D32、D39、D57）**：微调 `--bg-washi-frame`（`#E9E4D8 / #080705`）、`--bg-book-page` 夜间值（`#1F1D18`）与 `--bg-subtle`（`#EEE9DD / #29261F`）使浮页层间对比度达 `1.24:1 / 1.20:1`；重校 `--border-control`（`#857F73 / #7E776B ≥ 3.13:1`）；提亮夜间 `--accent-vermilion` 至 `#E07B70`（`5.20:1`）；将特活传统色拆分为图形核 `--ev-accent` 与文本安全墨色 `--ev-accent-ink`（`≥ 5.5:1`）。
4. **排印下限、高密度反线框疲劳与表数算式修正（§6、D43、D57）**：补充跨系统 `--font-ui` 无衬线栈、移动端 `--lh-mobile: 1.78`、旁注下限 `max(12.5px, 0.8em)`、首页封面大数字流体 `clamp(88px, 14vw, 176px)`；`06` 评议左轨扩至 3 栏 `240px`、`05` BP 对决启用双层 `WorkIndexRow`、高密度控制条采用 `2px` 顶墨线 + `--bg-subtle` 底纹；修正 §6 与 `01` 外键矩阵的表数量算式为 `44 业务表 + 5 底座表 + 1 FTS5 = 50 张表对象`。

## 相对 V5.8 的变更（V5.9 视觉、美术与版式终审修订要点）

1. **东亚博物题饰谱系、特写扩尺与 6 枚储备库（D58）**：纳入西方出版的东亚题材铜版/石版博物图谱（替换 `AST-06/08/10`）；桌面/平板常规题饰升至 `3 --lh`（`98px`）、首页封面题饰升至 `clamp(96px, 12vw, 160px)`，新增局部特写裁切与 `1x` 屏最小净线距 `≥ 1.5px` 硬门禁，单枚上限放宽至 `≤ 20 KB`；增设 `AST-R1`–`R6` 6 枚特活储备题饰并收紧 `events.emblem_asset_key` 枚举与月份回退。
2. **语义色彩减负、交互状态色表、响应式形符与线刻图标（D59、D60、D61）**：阵营默认对改为 `canglv_jiangzi`（`▲ 苍绿 vs ▼ 绛紫`）并增设 OKLab `ΔE` 与色弱模拟 CI 门禁；危险操作改为 `--ink-primary` `[ ✕ ... ]`、表单错误独占 `！` 朱砂墨；补齐选中、引述/检索高亮、黑幕、禁用、错误/成功、加载态与正文链接派生色表；形符改为整像素对齐响应式内联 SVG（`round(nearest, clamp(6px, 0.42em, 9px), 1px)`，`○` 描边 `1.5px`）；`lucide-react` 封装方头尖角且仅限功能区使用（外刊纯文字 `[ ]`）；尾花第三款改为东亚古典 `〇〇〇` 内联 SVG；纸纹改为 `--washi-grain-opacity` 三档实机签收，`--font-ui` 移除未自托管 `Inter`，`media_assets` 新增 `is_bright` 支撑插图夜间精准柔化与 `data-paperize` 线稿纸色化。
3. **全站季刊版式构图、报头减负、内书开本与 OG 迷你封面（D62–D65）**：外刊长卷确立「左 3 栏眉题轨 + 右 9 栏内容轨」非对称季刊骨架、统一栏目不对称刊头带与 `2px / 1px / 1px dotted`（短表无线）三级线制；首页排印封面设为 `min-height: clamp(420px, 62vh, 640px)` 黄金开本；全局 `28px + 64px` 报头分层减负并在 `< 1024px` 外刊页收折为 `[ 目录 ]` 纸面抽屉；内书补齐天头 `3 --lh`、地脚 `4 --lh`、自适应书口留白、左对齐错落扉页头、`indentMode` 缩进与段距互斥律及缩进文楷 `blockquote`；`/salon` 启用 `[摘句]` 拔句（Pull-quote）版式，`/authors/[slug]` 增设无状态 `IndexTab` 五签切换，动态 OG 改版为顶部 `4px` 主墨栏头线的「迷你排印封面」。

## 相对 V5.9 的变更（V5.10 门廊扉页与可调文案修订要点）

1. **独立门廊扉页 `/`、季刊首页迁至 `/home` 与「飞鸟归位」过渡（D66）**：新增 `app/(prologue)` 全屏纯净态布局组承载 `/`（清润和纸 `--bg-editorial` 零纸纹，不设跳过开关），居中呈现阴刻飞鸟圆印、字标、管理员维护的随机短句抽取库（`prologue.epigraph_pool`）与 `1px` 双线交错套框双分支（→ `/home`、→ `/wander`）；原四段式季刊首页迁至 `/home`，进站后报头 `BrandMark` 默认回 `/home`，页脚奥付增设 `[ 返扉页 ]` 回 `/`；增设 D41 仪式 ④「飞鸟归位」（Next.js 16.4 / React 19.3 `<ViewTransition>` + `<Link transitionTypes={['bird-return']}>` 共享元素缩放归位至报头 `24px`，附异步桥接降级）；D05 白名单扩充为 `/`、`/home`、`/about`、`/powlshaw`、`/events`。
2. **全站文案可手动调整体系（D67）**：确立 `apps/web/src/config/site-copy.ts` 代码集中词典 + `site_settings['site.copy_overrides']` / `prologue.epigraph_pool` 后台运行时热覆写双层机制，配 `cacheTag('site-copy')` 与 `'prologue'` 实现零部署改字。
