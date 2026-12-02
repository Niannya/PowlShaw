# 05 正赛馆、多轮阵营对决、五维原子活动引擎与规则快照（V5.10.1）

> 阶段：正赛与活动基础 P4；五维原子能力、阵营 BP 对决与规则快照 P6a（重型交互画板划归二期可插拔组件） ｜ 依赖：01、02、03、04 ｜ 关联决策：D05、D09、D14、D15、D23、D30、D31、D33、D35–D37、D39–D41、D43、D44、D48、D50、D54、D55、D57–D60、D62、D64

## 1. 目标与范围

本模块定义破晓正赛馆、通用活动（含父子多轮特活挂载）与动态赛道模型、不可变首次交稿时间戳与外场判定、评委报名与人工通过确认机制、特殊活动五维正交原子能力配置（含以「pawlkmon对决」为标杆的双阵营分队与 Tag BP 对决展板、教练暗牌突袭与无记名按篇赞成票结算）、版本化规则与 BP 词池快照、策划人人工干预兜底以及结项后的单机试玩模式。

**不在本模块范围**：活动评议长卷交互、评委通过票写操作与 `.xlsx` 双向互导、提问箱归 `06`；单篇阅读器正文排版底层归 `04`。

## 2. 使用场景

1. 作为读者，我要在 `/powlshaw` 沿十届编年轴翻阅历届正赛作品、了解一至三代赛制演变，并直达对应轮次评议板块。
2. 作为参赛成员，我要在写作期抽选关键词（或按危机合约规则包构筑词条并在浏览器实时体检草稿），交稿时自动锁死首次交稿时间；若错过截止时间则自动归入外场赛道。
3. 作为策划人，我要在 `/desk/curator` 不改任何代码，通过勾选五维原子能力与克隆上届规则快照，拼装下一届实验特活，并在中途人员变动时手动调整配对。
4. 作为正赛策划人，我要在评议期结束后查看各作品评委票型汇总，由人工最终确认通过与决赛入围名单（D09）。
5. 作为路过访客，我要在已结项的危机合约、猜作者或阵营 BP 对决特活页顶部开启「单机试玩」，纯浏览器内体验词条算分、盲猜连线或 `5 抽 3` Tag BP 模拟抽卡而不产生数据库写入。
6. 作为参与双阵营 Tag BP 对决特活（如冬活「pawlkmon对决」）的选手、主教练与社团成员，我要在主企划页查看两大教练阵营编制、全新独立 BP 词池可用状态与各轮小对战组 BP 卡；写作期全员（含暗牌选组突袭的教练）按活动配置的隐名释放模式（随交随公开或截稿统一释放）保持组内隐名；投票期对喜爱的作品投出无记名赞成票、实时查看单篇得票拉锯，并在本轮截票揭面时见证组长复核后的双方阵营比分翻牌入账（D30）。

## 3. 界面

### 3.1 破晓正赛馆（`/powlshaw` 与 `/powlshaw/[edition]`）

- **索引页（`/powlshaw`）**：遵循 `02` 外刊栏目刊头与三级线制规范（D58、D62），顶部以 `EditionNumeral`（`96px+`）排印第十届至第一届横向编年速达轴（作为本页首屏唯一主视觉重心，下方当届正在进行的轮次概览区附局部特写 `<Etching name="armillary" />` 铜版题饰，桌面/平板高度 `3 --lh`〔约 `98px`〕、移动端 `2 --lh`，概览区文字标题 `≤ 33px`），可被搜索引擎收录（D05）。
- **届次页（`/powlshaw/[edition]`）**：顶部展示历史赛制适配说明框（1–3 届分组双败淘汰、4 届分组一胜门票制、5–10+ 届无分组轮次制）；其下按轮次与动态赛道索引签（`IndexTab` + 整像素对齐响应式 SVG `<TrackGlyph />`：`●` 奇幻 / `■` 科幻 / `○` 外场，赛道分区页眉可缀 `AST-06` 东亚古树/蕨或 `AST-07` 星轨特写题饰 `3 --lh`，D33、D40、D58、D60）展示 `WorkIndexRow` 列表（遵循三级线制：长表半透明细线/SVG `stroke-dasharray="1 2"` 细点线、`≤ 8` 行短表无线；入围作品行右侧缀 `◉ 决赛入围` 微墨章；在策划人刚确认入围的 `talk` 期或确认后 `7` 天内按对象 ID `localStorage` 触发单次 `320ms` 盖印仪式，`archived` 历史届次直接静默渲染终态，D41、D62），并置直达该轮评议板块与提问箱链接。

### 3.2 特殊活动索引与微站（`/events` 与 `/events/[slug]`）

- **索引页（`/events`）**：采用 `02` 外刊「左 8 栏标题导语 + 右 4 栏题饰 + `2px` 栏头线」刊头与 **`lg/xl` 3+9 非对称季刊骨架**（左 3 栏悬挂年份标尺与赛制导语，右 9 栏陈列历年冬活、夏活与实验企划目录；子轮次活动收敛聚合在父企划条目下展示，不重复刷屏，D62），缀响应式 SVG `◆` 特活形符与启用原子能力微签，可被收录（D05）。
- **活动微站（`/events/[slug]`）**：页眉刊载专属局部特写 `<Etching />` 铜版题饰（**桌面/平板高度 `3 --lh`〔约 `98px`〕、移动端 `2 --lh`**，未显式选配 `emblem_asset_key` 且无父企划继承时，`10–3` 月自动回退冬活默认 `AST-08` 东亚鸮类博物图谱、`4–9` 月自动回退夏活默认 `AST-09` 航海罗盘，亦可从 6 枚 `reserve-*` 特活储备题饰选配，D37、D58）与「叙事即导航」企划宣言（`manifesto_markdown`，主标题 `≤ 33px` 遵循单一视觉重心）；微站页眉题饰与局部强调细线取活动选配的 `--ev-accent` 图形核，而顶眉栏 `13.6px` 文字与特活微签统一取对比度校准后的 **`--ev-accent-ink`**（`WCAG ≥ 5.5:1`，子轮次 `accent_key` 为空时自动继承父企划，仍为空时取 `--ink-secondary`；底色、字体与网格严禁自定义，D39、D57）。其下依次为活动状态进度条、父子多轮索引签栏（`[企划总览 & 词池] · [第一轮] · [第二轮]`）、当前启用的原子交互板（严禁将题饰画片塞入 BP 展板或高密度表格内部，D31）以及赛道索引签作品列表。结项后顶部显示 `[ 单机试玩模式 ]` 切换条；若存在结项后只追加的勘误记录（`errata_log_json` 非空），页尾只读陈列「结项勘误记录」细线框。
- **双阵营 Tag BP 对决展板（`faction_bp_battle`，D30、D33、D39、D41、D44、D54、D59、D60）**：
  - **双阵营比分与名册横幅**：采用与赛道形符（`● ■ ○ ◆`）正交解耦的整像素对齐响应式内联 SVG 阵营旗印 `<FactionGlyph />`——**默认为 `canglv_jiangzi`（`▲ 苍绿阵营 #3B6649 / #8DBE9B vs ▼ 绛紫阵营 #6A3858 / #C68FB3`），备选高色盲友好对 `jiangzi_tenghuang`（`▲ 绛紫 vs ▼ 藤黄`）**（彻底废除与赛道撞色的 `vermilion_indigo`、`shiqing_zheshi` 与 `tuorong_shiqing`，D59）；`1px` 细线切分，允许 `≤ 12%` 不透明度平涂面积色仅表达阵营归属（配打印/色弱斜线网点底纹切换，零卡片阴影，D44），**所有阵营席位、微章与比分栏强制叠印 `▲ / ▼` 几何形符与阵营名称，严禁仅靠颜色区分或混用赛道圆方符（D33、D39、D60）**。顶部展示两位主教练、双方队员名单及**已完成揭面结算轮次的累计阵营总分**（当前未揭面轮次的实时票数显示为 `[本轮待揭面翻牌]`，避免通过总比分跳动反推隐名作品归属）。
  - **BP 词池状态抽屉**：抽屉顶栏采用 `02` `ControlStrip` 原语（`2px solid var(--ink-primary)` 顶墨线 + `--bg-subtle` 底纹，消除线框疲劳，D57），按分类陈列本届新建 `bp_tag_pool` 快照中的全部 Tag 与写作要求说明，区分 `[可用]` 与 `[已消耗 · R1-G2]` 微签。
  - **小对战组细线陈列块（`MatchGroupBlock`）**：每组顶部印组号、**赛前排阵选手席位**（如 `▲ 甲方队·选手甲 × ▼ 乙方队·选手乙`，奇数三人组列三人；揭面前绝不预标暗牌突袭教练）与 **BP 禁选过程条**（依序展示抽出的候选词：`先Pick · 后Ban(删除线) · 后Pick · 先Ban(删除线) · 留存`，突出本组锁定的 **3 个必写 Tag**）；其下强制启用 **`WorkIndexRow` 双层排印变体（`variant="compact-2line"`，D57）** 按确定性伪随机哈希 `SHA256(event_id + work_id)` 乱序陈列本组作品（第一行：序号、形符、完整篇名与右侧赞成票/得分章；第二行：随机 4 位隐名码如 `#R1-G1-7K3M` 或揭面后真实笔名、净字数与本篇必写 Tag 微签，确保 `375px` 窄屏固定两行不乱折，D54、D57）。`review` 投票期内，每行右侧向登录 `member` 渲染无记名按篇赞成票开关 `[ 赞同 · N ]`（实时票数由 `GET /api/events/[slug]/vote-counts` 动静分离拉取并配合客户端乐观更新即时响应，访客只读展示 `N 票`）；`talk` 揭面结算后，原位显现真实作者笔名、阵营形色符（`▲ / ▼`）、`〔教练突袭〕` 微印及确认入账的得分微章（如 `〔阵营 +2〕`、`〔教练 +1〕`）。
  - **揭面与翻牌仪式挂点（D41）**：处于 `talk` 阶段或结算后 `7` 天窗口内（以及访客在 `archived` 页主动点击单机试玩揭晓时），首次浏览按轮次/对战组 ID 记入 `localStorage` 触发单次 **揭面仪式**（覆盖笔名的墨条 `480ms` 自左向右 `clip-path` 退墨显影，同组多篇错峰 `40ms`）与 **翻牌仪式**（双阵营总分 `tabular-nums` 数字每位 `240ms` 从个位向高位错峰滚动落定）；超过窗口的历年 `archived` 页面直接静默渲染终态。

### 3.3 策划人编务台（`/desk/curator` 与 `/desk/curator/[slug]`）

- 活动新建/克隆向导：支持创建独立特活或挂载于父企划下的子轮次活动（`parent_event_id`），配置五维原子能力开关（保存时实时校验合法组合矩阵）、盲审释放模式（`blind_release_mode`：`'immediate'` 随交随公开 / `'at_deadline'` 截稿统一释放，D54）、专属铜版题饰 **`emblem_asset_key`（仅允许从核心活动题饰键与 6 枚 `reserve-*` 特活储备题饰下拉枚举中选择，严禁后台开放任意图片上传；留空时继承父企划或按月份自动回退，D58）**、传统强调色 `accent_key`（6 色库选 1 或留空继承，与 `emblem_asset_key` 可自由正交组合，D39、D58）、可选首页封面代号 `cover_numeral`（D43）、动态赛道增删排序（选配 `track_variant` 形色编码）与时间线。
- 规则包与 BP 词池工作室：支持编辑危机合约算分规则包（大类、分值/倍率、互斥组、前置依赖、进阶翻倍、安全算分表达式与文本探针）或新建独立的 **BP 词池包（`bp_tag_pool`）**（分类、Tag 名称、详细写作约束描述、随时增补新词与手工重置词条可用态），支持一键克隆快照迭代。
- **阵营对决编务与结算复核台（D30、D39、D54）**：
  - **阵营名册与配额面板**：配置两大阵营名称、选择经 CI 色差与色弱校验的双阵营预设互补色对（`canglv_jiangzi` 默认 `▲ 苍绿 vs ▼ 绛紫` 或 `jiangzi_tenghuang` `▲ 绛紫 vs ▼ 藤黄`，自动绑定 `faction_a ▲` 与 `faction_b ▼` 形色编码，D59）、指定两名主教练账号/笔名及全活动教练暗牌突袭次数上限（默认 `1–2` 次，可调），录入或随机均分后拖拽微调双方选手名单。
  - **小对战组与 BP 录入台**：按轮次创建小对战组，选择双边出战选手（含奇数 3 人组），支持「从当前可用池辅助随机抽 5 词点选记录 Pick/Ban」或「直接录入群聊/语音已完成的 BP 过程与最终必写 Tag」；成组锁定的 Tag 自动标记消耗移出，被 Ban 的 Tag 自动退回可用池。
  - **对决揭面与积分复核台（含策划人与管理员利益冲突锁，D54）**：列出各对战组完赛作品的实时无记名总票数（**不含任何投票人名单**）、真实笔名、阵营及 `is_coach_ambush` 标记；系统按预设分档规则自动填入 `建议加分`，组长/策划人可逐篇自由修改分值（应对平票、对手逾期外场轮空或筹备期规则迭代），确认后一键触发本轮批量揭面与阵营总分入账。**利益冲突降级提示**：若当前登录的 **`curator` 或 `admin`** 在本活动（或父活动）存在参赛投稿、名册席位或主教练身份，未揭面期后台自动切换为**盲态只读模式**（界面顶栏提示「您已参与本届活动，揭面前已自动屏蔽真实笔名与暗牌信息，复核揭面请由非参赛托管结算人操作」）。
- **通过确认与人工干预台**：
  - **票型汇总视图**（D09）：按赛道列出各投稿收到的「通过 / 不通过 / 不表态」统计数字及评委名单，右侧提供策划人确认下拉（`none` / `passed` / `finalist` / `loss_once` / `eliminated`）与备注标签输入框。
  - **配对与状态兜底表**：支持手动拖拽调整盲抽/合写/对战组配对、代录词条、导入 CSV/Excel 结果，并打上 `overridden_by_curator` 人工覆写标记；结项（`archived`）后向非参赛 `admin` 提供「追加结项勘误（Errata）」入口。

## 4. 交互与业务规则

### R1 活动生命周期状态机、“人工主控 + 服务端 UTC 时间守卫”、乐观锁与结项勘误（D54）

- **“人工主控 + 服务端 UTC 时间守卫”与 `events.version` 乐观锁契约（无常驻 Cron 架构，D54）**：
  - 活动阶段推进以策划人/管理员在后台人工操作为主控权威，但所有投稿、改稿挂组与投票写接口**严禁仅依赖 `events.status`**，必须在服务端同步执行 **UTC 时间守卫**（同时校验 `events.status` 与服务端当前 UTC 时间 `now` 及 `writing_deadline_at` / `review_deadline_at`），防止人工未及时切态导致逾期投稿混入正赛或截票后继续计票。
  - 另配受 `CRON_SECRET` 保护的受控内部端点 **`GET /api/internal/cron/events-tick`**（对齐 Vercel Cron 仅发 `GET` 契约，配合 `events.cron_notified_flags` 保证各阶段软提醒幂等不重复轰炸，并兜底重试 `works.needs_search_reindex = 1` 的检索回写），负责在截稿/截票临近或到达时向策划人发送站内软提醒，或对显式开启自动推进的活动执行幂等状态推进与 `'submitted_sealed'` 截稿批量公开释放。
  - **乐观并发锁（`events.version`）**：`events` 表维护整型 `version`，所有人工切态、修改截止时间与 `events-tick` 自动推进均强制执行 `UPDATE events SET ..., version = version + 1 WHERE id = ? AND version = ?`，冲突返回 `409`，彻底消除 Cron 自动推进与策划人改期操作之间的写竞态。
- **状态迁移有向图与受控回退（服务端强制校验，D54）**：
  - `prep → writing`（启动前防死锁校验）：推进至 `writing` 前，若活动启用 `stage_anonymous` 或 `faction_bp_battle`，服务端**强制校验至少存在 1 名未参赛、不在名册且非主教练的 `curator` 或 `admin` 作为「非参赛托管结算人」**，否则阻断启动，杜绝全员参赛触发利益冲突锁导致无法揭面结算的死锁。
  - `writing → prep`：**仅当 `event_submissions` 投稿计数为 `0` 时**才允许从 `writing` 回退至 `prep`（已有投稿禁止回退）。
  - `writing ↔ review`（延期受控回退）：常规为 `writing → review` 单向推进；若因特殊情况需改期延长 `writing_deadline_at`（延后至未来 UTC 时间），且 Cron 已自动推进至 `review`（**尚未进入 `talk` 揭面或结算**），允许非参赛策划人或 `admin` 在**受控审计窗口内**先修改 `writing_deadline_at` 并写入审计日志，随后在同一版本乐观锁校验下执行 **`review → writing` 受控回退**，妥善解决 Cron 自动推进竞态；严禁未改期直接回退绕过时间守卫。
  - `review → talk → archived`：**揭面与结算后严格不可逆**（一旦进入 `talk` 执行揭面/结算或归档为 `archived`，服务端永久拒绝回退至 `review` / `writing` / `prep`，防止破坏盲审完整性与已入账阵营比分）。
- **结项后只追加的带审计日志勘误机制（Errata）**：
  - 活动进入 `archived` 冻结主干后，若发现结算加分笔误或需补录历史外场记录，**严禁解锁回退状态**，改为由非参赛 `admin` 触发只追加（Append-only）的 **Errata 勘误接口**（必填勘误原因，同步写入全站审计日志并追加至 `events.errata_log_json`），仅允许在严格审计下修正笔误的 `awarded_points` 或补录外场归档条目，并在活动页底部公开留痕。

| 状态 | 允许动作 |
| --- | --- |
| `prep`（筹备） | 策划人配置五维能力（通过合法组合校验）、赛道、规则快照；成员可报名评委、在二段企划中提交/投票 Prompt、抽取开题词池。不可公开发布活动稿。启动前校验至少存在 1 名非参赛托管结算人。 |
| `writing`（写作） | 成员抽选词条/关键词并交稿（首次脱离草稿写入不可变 `initial_submitted_at`）；截止前交入正赛赛道，逾期交入 `is_out_of_comp_bucket = 1` 外场赛道；`blind_release_mode = 'immediate'` 随交随公开，`'at_deadline'` 写入 `04` `works.visibility = 'submitted_sealed'`（不可物理删除、仅作者与非参赛 `admin` 可见，截稿瞬间批量翻转为 `'published'`；若开启 `require_submission_audit = 1` 则送审瞬间锁定 `initial_submitted_at`）。 |
| `review`（评议） | 开放 `06` 评议长卷与评委报名；开启 `match_approval_vote` 的活动同步在 `review_deadline_at` 前开放全体登录 `member` 对战组无记名按篇赞成票（实时公开单篇票数）；参赛作者仍可修改错字（刷新 `works.content_updated_at` 但不改变 `initial_submitted_at`），迟交者仍可补交至外场。若改期延长 `writing_deadline_at`，可在受控审计窗口执行 `review → writing` 回退。 |
| `talk`（创作谈与结算） | 集中导出 `06` 创作谈提问单；策划人查阅票型汇总，人工确认正赛晋级/入围状态；阶段隐名与阵营对决活动由非参赛托管结算人（非参赛 `curator` 或非参赛 `admin`）复核加分后一键揭面并锁定本轮阵营积分（不可逆）。 |
| `archived`（已结项） | 线上投稿、配对、猜谜、对战组赞成票与评议投票全量只读冻结（仅允许非参赛 `admin` 追加带审计日志的 Errata 勘误修正笔误或补录外场）；在客户端自动解锁单机沙盒试玩模式（含词条算分、盲猜连线、`5 抽 3` Tag BP 抽卡模拟器，零后端写入）。 |

### R2 首次交稿时间锁定与截稿边界事务契约（D54）

- 所有投稿与投票写接口在进入业务逻辑前，必须同时校验 `events.status` 与服务端权威当前 UTC 时间 `now`（拒绝信任客户端时钟）。
- 作者将草稿首次提交至某活动时，必须在**同一数据库短写事务内**读取可信服务端当前 UTC 时间 `now`，通过 `uniq_event_submission (event_id, work_id)` 防止并发重复交稿，并原子写入 `event_submissions.initial_submitted_at = now`（此列在业务更新路径禁止被修改，仅非参赛 `admin` 在极端纠错场景下可带审计日志修正；当活动开启 `require_submission_audit = 1` 时，在送审进入 `'pending_review'` 的瞬间即锁定 `initial_submitted_at`）。
- **精确截稿边界**：当 `events.writing_deadline_at` 非空时，**`initial_submitted_at <= writing_deadline_at`（恰好等于截稿时刻不算逾期）正常归入目标正赛赛道/对战组**；仅当严格晚于（`initial_submitted_at > writing_deadline_at`）时，自动将 `track_id` 归入该活动的 `is_out_of_comp_bucket = 1` 外场赛道并清空 `match_group_id`（如无外场赛道则提示无法逾期投稿）；策划人可在干预台手工改派赛道并记录 `overridden_by_curator`。

### R3 正赛通过票人工确认与防自投（D09）

- 评委表态（`pass` / `fail` / `abstain`）数据存入 `06` `reviews.pass_vote`。
- 系统**不执行**任何比例阈值（如 50%）自动晋级或自动点亮入围章。`talk` 阶段策划人在票型汇总视图审阅全部票数与评议意见后，由人工逐篇或批量确认 `event_submissions.advancement_status` 为 `passed` / `finalist`（并写入 `decided_by_id`、`decided_at`）。
- **静默防自投**：后端校验 `event_judges.user_id` 与目标稿件 `work_authors -> authors.claimed_by_user_id`（覆盖全部普通与 `strictly_isolated` 严格隔离马甲）存在交集时，`06` 界面不渲染投票控件且接口拒绝写入该篇 `pass_vote`，响应体不透露任何笔名归属原因。

### R4 五维正交原子能力池、合法组合校验矩阵与二期插拔分层（`capabilities_config_json`）

| 维度 | 可选模式 | 工程行为与数据联动 |
| --- | --- | --- |
| 1. 显隐控制 | `public_signed` / `stage_anonymous` | 设为 `stage_anonymous` 时，提交自动生成随机 4 位码 `work_authors.stage_alias_code`（如 `#W26-7K3M`，同作品全员合写作者强一致，替代递增序号）且置 `is_revealed = 0`；未揭面前全面封堵 5 类侧信道（对外隐藏 `created_at` 与精确到秒的 `initial_submitted_at`、强制随机 `slug`、按 `SHA256(event_id + work_id)` 确定性伪随机排序、随机 4 位码，并支持 `blind_release_mode = 'at_deadline'` 写入 `works.visibility = 'submitted_sealed'` 截稿统一释放，D54），全站 API、HTML、RSS、OG 图与检索均不泄露作者。非参赛策划人或非参赛 `admin` 点「揭面」后批量置 `is_revealed = 1`、置 `works.needs_search_reindex = 1` 经 Next.js `after()` 分批回写 `search_documents_fts`（Cron 兜底重试）并经 `cache.pending_tags` 补偿队列重建缓存。 |
| 2. 抽签配对 | `none` / `keyword_pool` / `derangement_blind_draw` / `cowrite_pairing` / `faction_bp_battle` | `keyword_pool` 支持牌面翻牌抽词存入 `event_participations`；`derangement_blind_draw` 采用确定性无自环错位算法分配盲抽目标，确保无人抽到自己；`cowrite_pairing` 生成双人/多人组并同步写入多作者 `work_authors`；`faction_bp_battle` 启用双教练阵营名册与 `event_match_groups` 小对战组 Tag BP 展板（见 R6）。 |
| 3. 规则凭证 | `none` / `kv_card` / `versioned_traits` | `kv_card` 在文首渲染自定义键值对框（如伪编目号）；`versioned_traits` 绑定 `rule_snapshots`（兼容危机合约词条算分卡与阵营对决锁定的必写 Tag 凭证卡，见 R5、R6）。 |
| 4. 阅读形态 | `standard` / `aquinas_parallel` / `sandbox_tree`【二期可插拔】 / `literary_map`【二期可插拔】 / `cowrite_postscripts` | `aquinas_parallel` 基于 `04` `work_relations` 逐段锁步渲染双稿对照；`sandbox_tree`【二期可插拔画板】遵循 `02` R9 制图师图法（`1px/0.5px` 墨线、`≤ 12px` 密集标签用 `system-ui 500`）提供可折叠交互式场景图谱与客户端 `RdN` 多面骰（`crypto.getRandomValues`）；`literary_map`【二期可插拔画板】基于 `AST-19` **大航海时代海图等高线与经纬网语汇**（地名用源流明体，区域归属平涂色不透明度 `≤ 12%` 且单视图 `≤ 2` 色相，配色弱纹理切换，D44）渲染可拖拽平移、缩放与键盘切换地标的全景 SVG 时空地图；`cowrite_postscripts` 展示合写组员分栏后记席。 |
| 5. 扩展交互 | `none` / `two_stage_prompt_vote` / `guess_connections`【二期可插拔】 / `cowrite_glossary` / `match_approval_vote` | `two_stage_prompt_vote` 实现提案提名与限票投票；`guess_connections`【二期可插拔画板】按 `02` R9 制图师三档线型（实线确认 / 虚线 `4 3` 推测连线，悬停仅 `1→2px` 加粗不改几何布局，D44）提供交互式 SVG 贝塞尔连线画板（不设命中率榜单）；`cowrite_glossary` 为同队合写作者提供共享大纲与人名地名词表（仅同队及非参赛策划人可见）；`match_approval_vote` 开启对战组无记名按篇赞成票与揭面阵营积分结算（见 R6）。 |

- **五维能力合法组合校验矩阵（保存 `capabilities_config_json` 时服务端强制校验，非法组合返回 `400` 阻断）**：

| 触发能力 | 强依赖前置条件 | 互斥/禁止组合 |
| --- | --- | --- |
| `faction_bp_battle` | 必须同时启用 `versioned_traits`（且绑定 `kind = 'bp_tag_pool'` 快照）+ `stage_anonymous` + `match_approval_vote` | 禁止搭配 `public_signed` 或 `crisis_traits` 算分快照 |
| `match_approval_vote` | 必须搭配 `faction_bp_battle` | 禁止在非阵营对决活动单独开启 |
| `guess_connections` | 必须搭配 `stage_anonymous` | 禁止搭配 `public_signed`（公开实名无盲猜对象） |
| `cowrite_glossary` / `cowrite_postscripts` | 必须搭配 `cowrite_pairing`（或显式勾选允许多作者合写） | — |
| `aquinas_parallel` | 必须搭配 `derangement_blind_draw`（或存在人工录入的 `04` `work_relations` 配对） | — |

- **单人维护战略二期插拔分层**：
  - 数据库 Schema（含 `event_submissions.map_or_sandbox_meta_json`、`event_participations`）与五维能力配置字段在一期即完整落库保留，零后续迁移成本；
  - 将 **大航海可缩放 SVG 地图（`literary_map`）**、**交互式沙盒场景树（`sandbox_tree`）** 与 **SVG 贝塞尔猜作者画板（`guess_connections`）** 明确标记为**二期可插拔前端画板组件**；
  - **一期上线基线**：历届历史特活（及一期开启上述枚举值的归档页）统一以**标准只读归档目录 + 文首规则凭证卡 + 结构化元数据列表**高质量上线，确保单人全栈研发与运维可控，二期按需零改表热插拔对应交互画板。

### R5 版本化规则与 BP 词池快照、净字数统一口径及服务端复算（`rule_snapshots`）

- `schema_json` 为经 Zod 判别联合校验的两种快照模式（`kind: 'crisis_traits' | 'bp_tag_pool'`）：
  - **`crisis_traits`（危机合约算分模式）**：包含 `categories[]`、`traits[]`（`id`, `categoryId`, `name`, `points`, `multiplier`, `mutexGroup?`, `requiresIds?`, `canDouble`）、`scoring_expr` 与 `text_probes[]`（`traitId`, `mode: 'regex' | 'word_count' | 'pronoun_ratio' | 'dialogue_ratio' | 'de_di_ratio' | 'manual'`, `pattern?`, `min?`, `max?`）。
  - **`bp_tag_pool`（阵营对决独立词池模式，D30）**：面向「pawlkmon对决」等活动独立新建词池（`base_cloned_from_id` 默认为空，不混用旧活动词库），包含 `categories[]` 与 `tags[]`（`id`, `categoryId`, `name`, `description`, `manualState?: 'available' | 'exhausted' | 'disabled'`）。词条实际消耗状态由父子活动下全部 `event_match_groups.bp_log_json.lockedTagIds` 动态聚合派生并叠加 `manualState` 手工覆写——**仅每组最终成组的必写 Tag（标准为 3 个）自动标记为已消耗，BP 过程中被 Ban 掉的 Tag（标准为 2 个）自动留在可用池供后续对战组及下一轮继续抽取**；策划人可随时增补新词或手工重置词条可用态。
- **`word_count` 净字数统一口径（全站共享纯函数，客户端与服务端严格一致）**：
  - **计入范围**：正文中的**中文汉字字符（CJK 统一表意文字）与连续英文/数字单词**（按词计 `1`）；
  - **严格剔除**：`/sidenote` 作者原注内容、`/fold` 折叠后记块内部文本、`<rt>` 假名/拼音注音文本、全部 HTML 标签及多余空白/标点。
- **安全算分解析器与服务端独立复算铁律**：
  - 使用有限文法递归下降表达式求值器（仅支持数字字面量、词条变量、四则运算、`min/max/floor/ceil/round` 与三元比较），**禁止使用 `eval` 或 `new Function`**。- 个人词条算分结果与对战组必写 BP Tag 统一收束渲染于单篇扉页头下沿的 `02/04` **`BookTitleBlock` `1px` 上下双横线「馆藏编目签」**（零四方外框，D64），不产生全站个人总分排行。
  - **服务端独立复算（严禁轻信客户端）**：作者提交活动稿件时，**服务端交稿 API 必须基于消毒后正文与权威 `rule_snapshots` 独立复算 `mutexGroup`（互斥组）、`requiresIds`（前置依赖）、`word_count`（净字数上下限）与 `scoring_expr`（最终算分）**，并忽略客户端上传的任何算分结果或字数声明；校验不通过直接返回 `400` 阻断交稿。
- **Web Worker 文本体检、防 ReDoS 熔断与阻断分级（D50）**：在编辑器后台线程扫描正文并按两级规则提示：
  - **防 ReDoS `2s` 超时强杀熔断**：Web Worker 执行自定义 `regex` 探针时启动 **`2s` 硬超时定时器**，超时立即调用 `worker.terminate()` 强杀并重建 Worker，同时在规则保存期限制正则长度（`≤ 256` 字符）并拦截明显灾难性回溯模式；
  - **硬阻断级（不达标禁止提交或须策划人干预放行，且服务端交稿 API 强制独立复算）**：`mutexGroup`（互斥词条冲突）、`requiresIds`（前置依赖缺失）、`word_count`（净字数上下限）；
  - **辅助自检级（纯正则/字符集频次统计，仅在侧栏展示 `[参考数值 · 请作者人工核验]`，绝不硬阻断交稿）**：`regex`、`dialogue_ratio`（引号内字数占比）、`pronoun_ratio`（预设第一/二/三人称代词字符频次占比）、`de_di_ratio`（`的/地/得` 字符频次分布提示，不做 NLP 词性语病判定）与 `manual`（作者手工勾选确认）。
- **不可变快照绑定**：作者交稿确认所选词条（或由所属对战组自动继承锁定的必写 Tag）时，服务端将独立复算后的完整词条文本与结果冻结写入 `event_submissions.pinned_rule_snapshot_id` 与 `chosen_traits_result_json`。此后即使策划人编辑或新建 `rule_snapshots`，既已投稿件的凭证卡仍保持提交当届原貌。

### R6 多轮父子挂载、盲审侧信道封堵与双阵营 Tag BP 对决规则（D30、D54、D55）

以两轮冬活「pawlkmon对决」为基准场景，定义高弹性的多轮双阵营分组对抗规范（兼容筹备期规则调优）：

1. **父子多轮协同模型（`events.parent_event_id`）**：
   - 父活动承载全周期共享配置（`capabilities_config_json.factionBattle` 定义两大阵营 `'faction_a' \| 'faction_b'` 的名称、预设互补色对 **`palettePair: 'canglv_jiangzi' \| 'jiangzi_tenghuang'`**〔默认 `'canglv_jiangzi'`，移除与赛道撞色的旧值，D59〕与强制 `▲ / ▼` 专属内联 SVG 形符、两名主教练 `user_id`/`author_id`、全周期单名教练突袭次数上限 `coachMaxAmbushes`〔默认 `1` 或 `2`〕、双方队员名单与默认计分档位表，D33、D39、D60）、共享的 `accent_key`、`emblem_asset_key` 以及 `active_rule_snapshot_id`（`bp_tag_pool` 词池）；子轮次活动若未单独设置 `accent_key` 或 `emblem_asset_key`，默认自动继承父企划；若根活动亦未设置 `emblem_asset_key`，正赛回退 `'armillary'`，特活按活动起始 UTC 月份自动回退（`10–3` 月 `'owl'` / `4–9` 月 `'compass'`，D58）。
   - 各轮次（如第一轮 `R1`、第二轮 `R2`；若赛制改为单轮或增设加赛轮可直接增删子记录，无需改表）作为 `parent_event_id = parent.id` 的子活动运行，各自拥有独立的 `status`、`blind_release_mode`、`writing_deadline_at`、`review_deadline_at`、外场赛道及 `06` 评议板块；第二轮默认继承第一轮消耗后的剩余可用 Tag 池。
2. **赛前分队调控与 BP 展板录入**：
   - 教练遴选、选手报名均分调控（总人数为奇数时允许一方多 1 人并在末尾组成 3 人对战组）与实时抽签 BP 在群聊/语音完成后，由策划人在后台录入各小对战组 `event_match_groups`。
   - 标准 BP 记录顺序为：从可用池抽 5 个 Tag → 抽定先手阵营 → `先手 Pick → 后手 Ban → 后手 Pick → 先手 Ban → 剩余 1 个 Tag 与两个 Pick 合并为本组 3 个必写 Tag`；`bp_log_json` 同时支持简化直录最终必写 `lockedTagIds`（不强绑固定 5 词步数，兼容筹备期微调 BP 规则）。
3. **交稿自动挂组、教练暗牌突袭、盲审 5 类侧信道封堵与利益冲突防死锁（D54）**：
   - **常规选手交稿**：在 `/desk/editor` 选定当轮子活动时，系统按作者账号/笔名自动匹配（或供选择）其所在 `match_group_id`，写入 `faction_key`，并自动将该组 `lockedTagIds` 冻结至 `chosen_traits_result_json` 渲染文首必写 Tag 凭证卡。
   - **主教练暗牌突袭**：赛前排阵名单只列选手，不预标教练；主教练在 `writing` 期内可在编辑器自选本轮任意一个 `match_group_id` 交稿参战（标记 `is_coach_ambush = 1`）。服务端跨父活动全部子轮次统计该教练按时提交的有效突袭稿数，超出 `coachMaxAmbushes` 时拦截提示。
   - **全面封堵盲审 5 类侧信道（未揭面期 `is_revealed = 0`，D54）**：
     1. **时间戳侧信道**：对外接口与 HTML 强制隐藏作品 `created_at` 与精确到秒的 `initial_submitted_at`（防止对照交稿秒级时刻反推作者）；
     2. **URL `slug` 侧信道**：隐名交稿时由服务端强制生成无特征随机 `slug`（禁用作者自定义前缀或递增 ID）；
     3. **展示排序侧信道**：对战组及隐名赛道作品展示严禁按 `initial_submitted_at` 排序，改按确定性伪随机哈希 **`SHA256(event_id + work_id)`** 稳定乱序排列；
     4. **隐名编号侧信道**：弃用暴露交稿先后顺序的递增序号，统一采用随机 4 位码（如 `#R1-G1-7K3M`），同一合写作品下所有 `work_authors` 行保持作品级强一致；
     5. **可见篇目增量侧信道（`submitted_sealed` 状态机闭环）**：由 `events.blind_release_mode` 控制——设为 `'immediate'` 时沿用随交随公开（规则导语明确边界声明：**「系统保证零账号、时间、排序与阵营数据披露，但随交随公开模式下可见篇目增量与个人文风本身不承诺熟人不可猜测」**）；设为 `'at_deadline'` 时，作者交稿在短写事务内将 `04` `works.visibility` 置为 **`'submitted_sealed'`**（已交待统一公开），瞬间锁定 `initial_submitted_at` 且禁止作者物理删除，截稿前正文与 `/api/media/works/[workRef]/[file]`（不可变随机 `slug`）仅作者本人与非参赛 `admin` 可见；到达 `writing_deadline_at` 截稿瞬间由 `events-tick` 或人工切态事务批量将全部 `'submitted_sealed'` 作品原子翻转为 `'published'` 并回填 `initial_published_at`，彻底消除交稿增量侧信道。
   - 在揭面前任何公开 HTML、API、RSS 与检索均**严禁输出单篇的 `faction_key`、`is_coach_ambush` 及真实作者**。
   - **策划人与管理员利益冲突锁及防全员参赛死锁（D54）**：若当前登录的 **`curator` 或 `admin`** 在本活动（或父活动）存在参赛投稿、名册席位（`roster_slots_json`）或主教练身份，未揭面期后台一律自动降级为**盲态只读**（强制屏蔽所有作品真实笔名、`faction_key` 与 `is_coach_ambush` 并禁用揭面结算写操作），**仅允许非参赛托管结算人（非参赛 `curator` 或非参赛 `admin`）执行复核改分与一键揭面**；且活动 `prep → writing` 启动前强制校验至少存在 1 名非参赛托管结算人，防止全员参赛死锁。
   - **逾期自动外场**：严格晚于本轮 `writing_deadline_at` 首次提交的作品，按 R2 自动归入本轮外场赛道，同时清空 `match_group_id`（不进入原对战组投票池，若为教练迟交亦不扣减有效突袭配额）。
4. **无记名按篇赞成票、动静分离、客户端乐观更新、显式幂等与限流（`event_match_votes`，D54、D55）**：
   - 子轮次处于 `review` 状态**且服务端 UTC 时间未超过 `review_deadline_at`** 时，**全体已登录受邀成员（`member`，含双方所有参赛选手与教练）**均可直接按篇投赞成票。
   - **选票约束与显式幂等写接口**：数据库唯一键为 `(submission_id, voter_user_id)`——即**每人对同一篇作品最多投 1 票（截止前可随时撤回），同一小对战组内不设互斥限制（可同时给组内多篇作品各投 1 票），且允许自投、不设同组或同阵营回避限制**。投票接口采用**显式动作参数 `action: 'add' | 'remove'`**（弃用隐式 toggle 防弱网重试误翻转）：`'add'` 执行 `INSERT OR IGNORE INTO event_match_votes ...`，`'remove'` 执行 `DELETE FROM event_match_votes WHERE submission_id = ? AND voter_user_id = ?`，并接入 `01` **`action_rate_limits`**（单用户 `10 次 / 10 秒` 且每分钟上限 `30 次`）防刷；投票期内若成员被 `suspended`，保留其既有有效票但阻断新投/撤票（D55）。
   - **票数动静分离、客户端乐观更新与严格无记名**：实时票数从 `/events/[slug]` 主体壳剥离，由独立聚合端点 **`GET /api/events/[slug]/vote-counts`**（`Cache-Control: public, s-maxage=3, stale-while-revalidate=10`）输出各篇实时总得票数，**投/撤票不再触发全页 `updateTag('event:' + slug)`**，消除高峰期缓存雪崩；为消除 `s-maxage=3` 短缓存带来的界面滞后体感，成员点击投/撤票时前端立即执行**客户端乐观更新（Optimistic UI）**同步刷新按钮高亮态与本地计数（接口失败或限流时自动回滚并提示），并在缓存失效窗口后与服务端聚合值自动对齐。`voter_user_id` 仅用于唯一性与本人已投高亮态（走私有接口 `withPrivateNoStore()`），严禁出现在任何公开响应、策划人后台视图或主权备份导出包中。投票期内顶部双阵营总比分仅汇总 `is_settled = 1` 的已揭面组别，本轮待结算得分在揭面瞬间统一翻牌计入。
5. **默认分档建议计分与组长复核改分入账（延续 D09）**：
   - 进入 `talk` 阶段准备揭面时，后台复核台（仅非参赛托管结算人可见实名与操作）按各组实际按时完赛篇数、教练参战情况与实时总得票排名，依可配置分档表自动预填 `建议阵营加分`（默认内置基准：① **2 人无教练** 第 1 名 `2` 分、其余 `0` 分；② **3 人无教练** 第 1 名 `2` 分、第 2 名 `1` 分、第 3 名 `0` 分；③ **3 人含教练** 教练须居总票数第 1 名记 `1` 分〔折半〕否则 `0` 分，选手按常规档位预估；④ **4–5 人对战** 教练须居总票数前 2 名记 `1` 分否则 `0` 分，选手居前 2 名记 `2` 分、后续得票档记 `1` 分、末位 `0` 分；分档参数存于 `capabilities_config_json` 可随正式规则定稿直接调整）。
   - 遇同组平票并列、全员弃赛/仅 1 篇完赛轮空、或临时规则修订时，界面高亮 `〔平票/轮空待裁定〕`，非参赛托管结算人可直接手工修改任意作品的 `awarded_points`（支持 `0.5` 步进浮点数）并点击确认结算——服务端在**带 `WHERE is_settled = 0` 幂等锁的同一短事务内**（重复点击绝不重复记账）一键完成：① 本轮全组揭面（以 `WHERE work_id IN (...)` 原子更新 `work_authors.is_revealed = 1`，保证合写作品级强一致）；② 积分固化（`is_settled = 1`、`decided_by_id`、`decided_at`）；③ 将关联作品下处于 `'answered_held'` 暂存态的 `06` `askbox_items` 自动翻转为 `'answered_public'` 上墙（D48）；④ **同事务将本轮全部已揭面 `work` 置 `needs_search_reindex = 1`**，提交后经 Next.js `after()` 分批回写 `search_documents_fts` 笔名（失败由 `GET /api/internal/cron/events-tick` 兜底重试）；⑤ 将全部待刷新标签（`author:<slug>`、`work:<slug>`、父子 `event:<slug>`、`archive`、`reviews:<eventId>`、`home`、`wander`、`feed`、`prologue`）写入 `01` `site_settings['cache.pending_tags']` 补偿队列后立即批量 `updateTag` 防止刷新风暴撕裂。

## 5. 数据

本模块拥有 8 张核心业务表（所有外键均显式声明 `ON DELETE` 策略）：

### 5.1 `events`（正赛单轮、特活主企划与子轮次表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `parent_event_id` | TEXT | NULLABLE FK → `events.id ON DELETE RESTRICT` | 多轮特活指向父企划（单轮特活与父企划本身为空，D30） |
| `slug` | TEXT | UNIQUE NOT NULL | URL 标识 |
| `title` | TEXT | NOT NULL | 活动标题 |
| `category` | TEXT | NOT NULL | `'powlshaw_main' \| 'special_event'` |
| `edition_number` | INTEGER | NULLABLE | 正赛届次（如 `10`） |
| `round_code` | TEXT | NULLABLE | 轮次编码（如 `'R1' \| 'R2' \| 'FINAL'`，支持正赛与多轮特活） |
| `status` | TEXT | NOT NULL DEFAULT `'prep'` | `'prep' \| 'writing' \| 'review' \| 'talk' \| 'archived'` |
| `version` | INTEGER | NOT NULL DEFAULT 1 | 乐观并发锁递增版本号（防人工改期与 Cron 自动推进竞态） |
| `cron_notified_flags` | INTEGER | NOT NULL DEFAULT 0 | 位掩码去重标志（记录截稿/截票临近与到达提醒已发状态，保证 `events-tick` 提醒幂等） |
| `blind_release_mode` | TEXT | NOT NULL DEFAULT `'immediate'` | 盲审作品释放模式：`'immediate'`（随交随公开）\| `'at_deadline'`（交稿写入 `04` `works.visibility = 'submitted_sealed'`，截稿瞬间事务批量翻转为 `'published'`，D54） |
| `require_submission_audit` | INTEGER | NOT NULL DEFAULT 0 | 活动级先审开关（送审瞬间即锁定 `initial_submitted_at`，D15） |
| `enable_pass_ticket` | INTEGER | NOT NULL DEFAULT 0 | 是否开启通过票标记 |
| `capabilities_config_json` | TEXT | NOT NULL DEFAULT `'{}'` | 五维正交配置（经合法组合矩阵校验）与阵营名册/分档算分参数（Zod 校验） |
| `active_rule_snapshot_id` | TEXT | NULLABLE | 当前默认规则/词池快照 ID（弱引用 / 业务层等价 `ON DELETE SET NULL`，避免与 `rule_snapshots.event_id` 产生双向硬外键循环死锁） |
| `manifesto_markdown` | TEXT | NOT NULL DEFAULT `''` | 宣誓/规则导语 |
| `errata_log_json` | TEXT | NOT NULL DEFAULT `'[]'` | 结项后只追加勘误记录 JSON（Zod: `Array<{ id, operatorUserId, reason, changesSummary, createdAt }>`，同步写入审计日志） |
| `writing_deadline_at` | TEXT | NULLABLE | 截稿 UTC 时间 |
| `review_deadline_at` | TEXT | NULLABLE | 评议/投票截止 UTC 时间 |
| `emblem_asset_key` | TEXT | NULLABLE | 受控枚举页眉题饰键：`'armillary' \| 'fern-moon' \| 'orrery' \| 'owl' \| 'compass' \| 'reserve-shiqing' \| 'reserve-tenghuang' \| 'reserve-tuorong' \| 'reserve-canglv' \| 'reserve-jiangzi' \| 'reserve-zheshi'`（服务端 Zod 枚举校验，禁后台上传；子轮次为空继承父企划，根特活为空按 `10–3` 月 `'owl'` / `4–9` 月 `'compass'` 回退，D36、D37、D58） |
| `accent_key` | TEXT | NULLABLE | 特活强调色键（`'shiqing' \| 'tenghuang' \| 'tuorong' \| 'canglv' \| 'jiangzi' \| 'zheshi'`；子轮次为空时继承父企划，D39） |
| `cover_numeral` | TEXT | NULLABLE | 登上首页排印封面时的自定义大字代号（如 `"'26"`、`'II'`；特活为空时自动取活动年份后两位，D43） |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | 父企划下子轮次（`R1`、`R2`、加赛轮）确定性排序序号 |
| `created_at` | TEXT | NOT NULL | 创建时间 |

索引：`idx_events_parent (parent_event_id, sort_order ASC, created_at ASC)`。

### 5.2 `event_tracks`（动态赛道与茶水间分签表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `event_id` | TEXT | NOT NULL FK → `events.id ON DELETE CASCADE` | 所属活动 |
| `slug` | TEXT | NOT NULL | 分签标识 |
| `name` | TEXT | NOT NULL | 名称（如 `奇幻正赛`、`破晓外场`、`茶水间吐槽`） |
| `track_variant` | TEXT | NOT NULL DEFAULT `'special'` | 赛道形色双编码枚举：`'fantasy'` (`●` 朱砂) \| `'scifi'` (`■` 松烟) \| `'out_of_comp'` (`○` 枯墨) \| `'special'` (`◆` 古铜)（D33） |
| `is_out_of_comp_bucket` | INTEGER | NOT NULL DEFAULT 0 | 是否承接逾期外场投稿 |
| `is_tea_room` | INTEGER | NOT NULL DEFAULT 0 | 是否为无归属作品自由评议分签 |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | 排序 |

唯一约束：`uniq_event_track_slug (event_id, slug)`。

### 5.3 `event_judges`（评委报名与限定马甲表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `event_id` | TEXT | NOT NULL FK → `events.id ON DELETE CASCADE` | 活动 |
| `user_id` | TEXT | NULLABLE FK → `users.id ON DELETE SET NULL` | 报名成员（在线报名强校验非空；兼容 `10` 未认领历史评委与 1–3 届匿名评委槽位） |
| `author_id` | TEXT | NULLABLE FK → `authors.id ON DELETE SET NULL` | 可选关联公开笔名 |
| `judge_persona_alias` | TEXT | NOT NULL | 本期限定评委马甲 |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | 矩阵列序 |
| `created_at` | TEXT | NOT NULL | 报名时间 |

部分唯一索引：`uniq_event_judge (event_id, user_id) WHERE user_id IS NOT NULL`（避免历史 `user_id IS NULL` 评委撞唯一键）。

### 5.4 `event_submissions`（活动投稿与资格锁定表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `event_id` | TEXT | NOT NULL FK → `events.id ON DELETE RESTRICT` | 活动（对齐 `01` 严禁误删已投稿的活动；支持截稿前由作者/非参赛管理员标记 `advancement_status = 'withdrawn'` 退赛解绑） |
| `track_id` | TEXT | NOT NULL FK → `event_tracks.id ON DELETE RESTRICT` | 赛道 |
| `match_group_id` | TEXT | NULLABLE FK → `event_match_groups.id ON DELETE SET NULL` | 所属小对战组（外场或非对决活动为空，D30） |
| `work_id` | TEXT | NOT NULL FK → `works.id ON DELETE RESTRICT` | 作品 |
| `initial_submitted_at` | TEXT | NOT NULL | 不可变首次交稿时间（未揭面期对外接口隐藏秒级精度，D54） |
| `advancement_status` | TEXT | NOT NULL DEFAULT `'none'` | `'none' \| 'passed' \| 'finalist' \| 'loss_once' \| 'eliminated'` |
| `faction_key` | TEXT | NULLABLE | 所属阵营键（`'faction_a' \| 'faction_b'`，对应 `▲ / ▼` 专属形符与预设互补色；揭面前禁止公开序列化，D30、D33、D39） |
| `is_coach_ambush` | INTEGER | NOT NULL DEFAULT 0 | 是否为主教练暗牌突袭稿（揭面前禁止公开序列化，D30） |
| `awarded_points` | REAL | NULLABLE | 揭面复核确认入账的阵营加分（支持 `0` / `0.5` / `1` / `2` 等，D30） |
| `decided_by_id` | TEXT | NULLABLE FK → `users.id ON DELETE SET NULL` | 确认结果/复核积分托管结算人（D09、D30） |
| `decided_at` | TEXT | NULLABLE | 确认时间 |
| `manual_result_label` | TEXT | NULLABLE | 自定义历史赛果标签 |
| `selected_keywords_json` | TEXT | NOT NULL DEFAULT `'[]'` | 抽选关键词列表 |
| `pinned_rule_snapshot_id` | TEXT | NULLABLE FK → `rule_snapshots.id ON DELETE RESTRICT` | 交稿时锁定的规则/BP词池快照 |
| `chosen_traits_result_json` | TEXT | NULLABLE | 服务端独立复算后的冻结凭证卡 JSON（含危机合约算分或对战组必写 Tag，Zod 校验） |
| `map_or_sandbox_meta_json` | TEXT | NULLABLE | 地图坐标/时代或沙盒节点（Zod 校验，二期画板数据源） |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | 序位 |

唯一约束：`uniq_event_submission (event_id, work_id)`；索引：`idx_submissions_match_group (match_group_id, initial_submitted_at ASC)`。

### 5.5 `event_participations`（特活互动记录表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `event_id` | TEXT | NOT NULL FK → `events.id ON DELETE CASCADE` | 活动 |
| `user_id` | TEXT | NULLABLE FK → `users.id ON DELETE SET NULL` | 历史导入未认领时可为空；在线操作必填 |
| `author_id` | TEXT | NULLABLE FK → `authors.id ON DELETE SET NULL` | 可选关联笔名 |
| `display_alias` | TEXT | NOT NULL | 展示马甲或组名 |
| `participation_type` | TEXT | NOT NULL | `'keyword_nomination' \| 'prompt_proposal' \| 'prompt_vote' \| 'blind_draw_assignment' \| 'author_homage_guess' \| 'cowrite_team_glossary'` |
| `payload_json` | TEXT | NOT NULL | 按类型校验的 Zod 联合体 |
| `overridden_by_curator` | INTEGER | NOT NULL DEFAULT 0 | 是否经策划人手工干预 |
| `updated_at` | TEXT | NOT NULL | 更新时间 |

### 5.6 `rule_snapshots`（版本化规则与 BP 词池快照包表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `event_id` | TEXT | NOT NULL FK → `events.id ON DELETE RESTRICT` | 所属活动（对齐 `01` 保护历史赛制规则快照不可级联销毁） |
| `version_tag` | TEXT | NOT NULL | 版本标记（如 `2026-winter-v1`、`pawlkmon-pool-v1`） |
| `base_cloned_from_id` | TEXT | NULLABLE FK → `rule_snapshots.id ON DELETE SET NULL` | 克隆来源快照（全新独立词池为空） |
| `schema_json` | TEXT | NOT NULL | 判别联合 `crisis_traits \| bp_tag_pool` 定义（Zod 校验，D30） |
| `created_at` | TEXT | NOT NULL | 创建时间 |

### 5.7 `event_match_groups`（阵营对决小对战组与 BP 记录表，D30）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `event_id` | TEXT | NOT NULL FK → `events.id ON DELETE CASCADE` | 所属轮次子活动（或单轮对决活动） |
| `group_code` | TEXT | NOT NULL | 组编码（如 `'G1'`、`'G2'`） |
| `title` | TEXT | NOT NULL | 展示组名（如 `'第一组'`） |
| `roster_slots_json` | TEXT | NOT NULL DEFAULT `'[]'` | Zod：`Array<{ factionKey, authorId?, userId?, displayAlias }>`（公开排阵选手席，不含暗牌教练；`userId` 仅服务端匹配交稿使用，禁止对外输出） |
| `bp_log_json` | TEXT | NOT NULL DEFAULT `'{}'` | Zod：`{ drawnTagIds: string[], firstPickFaction?: string, steps?: Array<{ action: 'pick' \| 'ban', factionKey: string, tagId: string }>, lockedTagIds: string[] }` |
| `is_settled` | INTEGER | NOT NULL DEFAULT 0 | 本组是否已揭面并锁定入账积分 |
| `overridden_by_curator` | INTEGER | NOT NULL DEFAULT 0 | 是否经策划人手工调整配对/结果 |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | 展板排序 |
| `created_at` | TEXT | NOT NULL | 创建时间 |

唯一约束：`uniq_event_match_group_code (event_id, group_code)`。

### 5.8 `event_match_votes`（对战组无记名按篇赞成票表，D30）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `event_id` | TEXT | NOT NULL FK → `events.id ON DELETE CASCADE` | 所属轮次活动 |
| `match_group_id` | TEXT | NOT NULL FK → `event_match_groups.id ON DELETE CASCADE` | 所属小对战组 |
| `submission_id` | TEXT | NOT NULL FK → `event_submissions.id ON DELETE CASCADE` | 目标投稿作品 |
| `voter_user_id` | TEXT | NOT NULL FK → `users.id ON DELETE CASCADE` | 投票成员账号（严格无记名，任何公开/后台 DTO 与导出均禁止序列化） |
| `created_at` | TEXT | NOT NULL | 投票时间 |

唯一约束：`uniq_match_submission_voter (submission_id, voter_user_id)`；索引：`idx_match_votes_group_sub (match_group_id, submission_id)`、`idx_match_votes_event_voter (event_id, voter_user_id)`。

## 6. 权限、缓存与 SEO

- **`/powlshaw` 与 `/events` 索引页**：公开可读，`'use cache'` + `cacheTag('events-index')`，允许 `index, follow`（D05）。
- **`/powlshaw/[edition]` 与 `/events/[slug]`（动静分离、D22 下架脱敏，D54、D55）**：
  - 公开可读，主体壳（企划宣言、小对战组排阵席位、BP 词条、已揭面累计阵营总分、结项勘误记录及按 `SHA256(event_id + work_id)` 排序的目录）走 `'use cache'` + `cacheTag('event:' + slug)`，输出 `noindex, nofollow`。未揭面（`is_settled = 0` / `is_revealed = 0`）前公共 DTO 强制擦除 `faction_key`、`is_coach_ambush`、`created_at`、精确 `initial_submitted_at` 及 `roster_slots_json` 中的 `userId`。
  - **D22 下架脱敏联动**：当活动内某篇作品经 `04` D22 转为 `works.visibility = 'members_only'` 时，活动页目录与 `GET /api/events/[slug]/vote-counts` **对未登录访客将该作品替换为脱敏占位行 `[内部馆藏篇目 · 受邀登录后可见]`**（隐藏标题、原文链接与单篇标识），仅登录成员可见完整篇目与对应票数；未到截稿时间的 `'submitted_sealed'` 作品对非作者与非托管管理员完全不可见。
  - **实时票数动静分离与客户端乐观更新**：各篇实时聚合得票总数剥离至独立端点 **`GET /api/events/[slug]/vote-counts`**，设置 `Cache-Control: public, s-maxage=3, stale-while-revalidate=10`；成员投/撤赞成票接口（显式 `action: 'add' | 'remove'`，受 `01` `action_rate_limits` 限流）**不再触发全页 `updateTag('event:' + slug)`**，前端通过客户端乐观更新即时响应投票动作并在失败时回滚。
  - 涉及本人私有状态（如 `blind_draw_assignment` 受托视角、同队共享词表、本人已投赞成票 `myVotedSubmissionIds` 与教练剩余突袭额度）统一走私有接口 + `withPrivateNoStore()`。
- **交稿与配置写接口防篡改**：保存活动五维配置强制执行 R4 合法组合校验矩阵；活动交稿 API 强制在服务端独立复算 `mutexGroup`、`requiresIds`、`word_count` 与 `scoring_expr`。
- **`GET /api/internal/cron/events-tick`**：仅接受合法 `CRON_SECRET` 鉴权头（对齐 Vercel Cron `GET` 触发），带 `events.version` 乐观锁执行到期软提醒、可选自动状态推进与 `'submitted_sealed'` 截稿批量公开释放。
- **`/desk/curator*`**：仅 `curator` 与 `admin` 可读写，强制 `withPrivateNoStore()`；即使在策划人后台，对决复核接口亦只输出每篇 `COUNT(*)` 总得票数而不查询或返回 `voter_user_id` 名单。**利益冲突锁（覆盖 `curator` 与 `admin`，D54）**：若当前登录的 **`curator` 或 `admin`** 在本活动（或父活动）存在参赛投稿、名册席位或主教练身份，未揭面期后台自动降级为盲态只读，屏蔽真实笔名、`faction_key` 与 `is_coach_ambush`，仅非参赛托管结算人可执行复核与揭面结算；活动 `prep → writing` 启动前强制校验至少存在 1 名非参赛托管结算人；结项后 Errata 勘误接口仅限非参赛 `admin` 只追加操作。

## 7. 边界情况

1. **无自环错位抽签人数不足 2 人**：当参与盲抽总人数 `< 2` 时，算法拦截自动分配并提示策划人手动指派或延期合并。
2. **阶段隐名下评委关联公开笔名**：隐名期内，系统阻止评委将自己的参赛作者身份暴露给评议界面；若评委报名时关联了公开笔名但同时匿名参赛，两套展示名完全解耦。
3. **跨届克隆规则包后修改互斥组**：由于已交稿件保存的是交稿瞬间经服务端独立复算的 `chosen_traits_result_json` 与 `pinned_rule_snapshot_id`，编辑新快照不会追溯改变老作品页面上的凭证卡。新建或删除含规则快照的活动时，按「先写 `events`（`active_rule_snapshot_id = NULL`）→ 写 `rule_snapshots` → 回填 `active_rule_snapshot_id`」顺序操作，确保 `PRAGMA foreign_keys = ON` 下零外键死锁。
4. **双教练暗牌突袭撞入同一对战组或对手全员逾期鸽稿（D30）**：两位主教练互不知情同时选入同一 2 人组或奇数 3 人组时，组内完赛篇数自然升至 4 篇或 5 篇，复核台自动切换至 4–5 人混战建议分档；若某组对手全部未交稿或逾期落入外场导致组内仅剩 1 篇或 0 篇完赛稿，复核台标记 `〔轮空/缺席待确认〕`，由非参赛托管结算人手工确认轮空得分后翻牌结算。
5. **筹备期或赛程中调整 BP 抽取数量与计分细则（D30）**：`bp_log_json` 不强校验必须固定 5 抽 3（支持任意长度 `drawnTagIds` 与 `lockedTagIds`），且最终入账分以组长/非参赛托管结算人在复核台确认写入的 `awarded_points` 为唯一权威源，活动规则迭代无需迁移表结构。

## 8. 验收标准

- [ ] 精确截稿、乐观锁与 UTC 时间守卫测试：恰好等于 `writing_deadline_at` 时刻提交的作品正常归入正赛/对战组，晚于 `1ms+` 提交的作品即使 `events.status` 尚未手动切换亦被服务端 UTC 时间守卫自动归入外场赛道（阵营对决稿同步清空 `match_group_id`），且 `initial_submitted_at` 不可被二次编辑篡改；验证状态迁移有向图与 `events.version` 乐观锁（已有投稿时禁止 `writing → prep`，改期延长 `writing_deadline_at` 后允许在受控审计窗口内带审计日志执行 `review → writing` 回退，揭面/结项后永久禁止从 `talk`/`archived` 回退，结项后仅允许非参赛 `admin` 追加带审计日志的 Errata 勘误，D54）。
- [ ] 五维能力合法组合校验与服务端独立复算测试：尝试保存非法五维组合（如启用 `faction_bp_battle` 却未启用 `bp_tag_pool` 或 `stage_anonymous`）被服务端 `400` 阻断；伪造客户端词条算分或字数提交交稿时，服务端独立复算 `mutexGroup`、`requiresIds`、`word_count`（按不含 `/sidenote`、`/fold` 与 `<rt>` 的统一口径）与 `scoring_expr` 并拦截不合规投稿；向 Web Worker 传入灾难性回溯正则探针在 `2s` 内被强杀熔断。
- [ ] 正赛评委为自己（含名下严格隔离马甲）作品投通过票时，UI 不渲染按钮且服务端返回错误，且错误消息不暴露马甲与主号关系。
- [ ] 多位评委对作品投通过票达全票时，若策划人未在汇总台手工确认，`advancement_status` 仍维持 `none`，界面不自动点亮入围徽章（D09）。
- [ ] 新建规则快照克隆并修改某词条分值后，既有投稿文首凭证卡分值与文本保持原样不变；辅助自检探针（如 `de_di_ratio`、`pronoun_ratio`）未达标时仅提示参考数值而不阻断交稿（D50）。
- [ ] 阵营 BP 对决（D30）中：某组锁定 3 个必写 Tag 并 Ban 掉 2 个 Tag 后，词池状态中仅 3 个成组词标为已消耗，2 个被 Ban 词仍处可用池并由第二轮子活动继承；主教练超出设定的突袭次数上限交稿时被服务端拦截。
- [ ] 盲审 5 类侧信道、封存闭环与利益冲突防死锁验证（D54）：未揭面期抓包确认公开页面与 API 零泄露 `created_at`、秒级 `initial_submitted_at`、`faction_key`、`is_coach_ambush` 与任何 `voter_user_id`；作品采用随机 `slug`、随机 4 位码与 `SHA256(event_id + work_id)` 确定性乱序；`blind_release_mode = 'at_deadline'` 下交稿写入 `works.visibility = 'submitted_sealed'`、截稿前仅作者与非参赛 `admin` 可见，截稿瞬间批量翻转为 `'published'`；参赛/在名册/任教练的 `curator` 与 **`admin`** 访问后台复核台时均自动降级为盲态只读且无法执行揭面；全员参赛无非参赛托管结算人时 `prep → writing` 启动被阻断。
- [ ] 阵营 BP 对决投票期内（D54、D55）：登录成员调用显式 `action: 'add' | 'remove'` 接口可在同一对战组同时给多篇作品（含本人作品）各投 1 票、重复发送 `'add'` 幂等不报错且超频触发 `01` `action_rate_limits` 限流；实时票数经 `GET /api/events/[slug]/vote-counts`（带 `s-maxage=3, stale-while-revalidate=10`）拉取并配合客户端乐观更新即时响应，且投/撤票不触发全页 `updateTag`；D22 下架作品在活动页与 `vote-counts` 对未登录访客替换为脱敏占位行；并发点击两次确认结算不会重复累加阵营积分，暂存的 `answered_held` 提问随揭面同步公开上墙（D48），且揭面作品通过 `works.needs_search_reindex = 1` + `after()` 分批回写 `search_documents_fts` 笔名（Cron 兜底）并经 `cache.pending_tags` 补偿队列刷新全套标签。
- [ ] 在 `archived` 状态页面首次访问时，入围印章、揭面笔名与双阵营总分均直接静默呈现终态，无自动仪式动画；进入单机试玩模式主动触发揭晓、构造词条、猜作者连线或运行 `5 抽 3` BP 抽卡模拟时，仪式动效正常响应且网络面板为零服务端写入请求（D41）。
- [ ] 子轮次特活未配置 `accent_key` / `emblem_asset_key` 时自动继承父企划，根特活未设 `emblem_asset_key` 时按 `10–3` 月 `'owl'` / `4–9` 月 `'compass'` 准确回退，传入枚举外非法 `emblem_asset_key` 或旧撞色 `palettePair` 返回 `400`（D58、D59）；双阵营展板默认采用 `canglv_jiangzi`（`▲ 苍绿 vs ▼ 绛紫`）并同时渲染内联 SVG `▲ / ▼` 专属形符与阵营名称，与赛道 `● ■ ○ ◆` 正交无冲突（D33、D39、D59、D60）。
- [ ] 向安全算分公式注入 `process.exit()` 等非法表达式，解析器直接拒收并报错。

## 9. 相对 V4 的变更

1. **取消通过票自动判定（D09）**：删除 V4 裁定 03 中“赞成票 ≥ 50% 自动点亮入围”规则，改为票型汇总展示 + 策划人手动确认入围并记录 `decided_by_id`/`decided_at`。
2. **修正字段与表完善**：`event_judges.judge_Persona_alias` 统一规范小写蛇形命名 `judge_persona_alias`；`event_tracks` 增加 `is_tea_room` 标志；`event_participations.user_id` 设为可空以兼容未认领历史表导入。
3. **补全安全算分与状态机约束**：明确禁止 `eval`/`new Function`，定义递归下降安全算分器与五阶段明确允许动作边界；细化阶段隐名期间跨 RSS/OG/检索的隐藏保障。
4. **SEO 精度与可视化交互落地（D05、D23）**：明确仅 `/powlshaw` 与 `/events` 主索引页可收录，活动内页与届次页默认 `noindex`；明确文学地图、沙盒场景树与猜作者连线均采用完整独立可视化交互实现并遵循键盘可达性与减少动画规范。
5. **增补多轮父子特活与双阵营 Tag BP 对决底座（D30，V5.3）**：`events` 增加 `parent_event_id` 支持跨轮共享阵营/词池/总分与分轮独立截稿评议；`rule_snapshots` 扩展 `bp_tag_pool` 独立词池模式（成组词消耗、Ban 词回池）；新增 `event_match_groups` 与 `event_match_votes` 两表及教练暗牌突袭、随交随公开隐名、无记名按篇赞成票（同组不互斥、可自投、实时亮单篇票数、揭面翻牌阵营分）与组长复核改分结算机制。
6. **V5.6 修订要点（D54、D55）**：
   - 确立无常驻 Cron 架构下的 **“人工主控 + 服务端 UTC 时间守卫”** 契约（投稿/投票写接口双校验 `status` 与服务端 UTC 截止时间），增配受 `CRON_SECRET` 保护的 `GET /api/internal/cron/events-tick`，并明确状态迁移有向图（`prep ↔ writing` 仅无投稿可回退，`writing → review` 延期须先改截稿时间并记审计日志，`review → talk → archived` 揭面后不可逆，D54）；
   - 全面封堵盲审 5 类侧信道（未揭面隐藏 `created_at` 与秒级 `initial_submitted_at`、强制随机 `slug`、按 `SHA256(event_id + work_id)` 确定性伪随机排序、随机 4 位码替代递增序号、`events` 新增 `blind_release_mode` 支持 `'immediate' | 'at_deadline'`），并新增**策划人利益冲突锁**（参赛/在名册/任教练的 `curator` 未揭面期后台自动降级为盲态只读，仅非参赛策划人或 `admin` 可复核揭面，D54）；
   - 阵营对决票数实施**动静分离与显式幂等**：`/events/[slug]` 主体壳走 `'use cache'`，实时票数剥离至 `GET /api/events/[slug]/vote-counts`（`s-maxage=3, stale-while-revalidate=10`）且投/撤票不再触发全页 `updateTag`；投票写接口改为显式 `action: 'add' | 'remove'`（`INSERT OR IGNORE` / `DELETE`）并接入 `01` `action_rate_limits` 限流（D54、D55）；
   - 一键揭面结算事务明确同事务置 `works.needs_search_reindex = 1`，提交后经 Next.js `after()` 分批回写 `search_documents_fts` 中已揭面笔名（失败由 `GET /api/internal/cron/events-tick` 兜底重试）。

## 10. 相对 V5.6 的变更（V5.7 修订要点）

1. **闭环盲审 `blind_release_mode = 'at_deadline'` 状态机（P0-1）**：正式联动 `04` `works.visibility = 'submitted_sealed'`，明确截稿前封存不可物理删除、仅作者与非参赛 `admin` 可见，截稿瞬间由事务批量原子翻转为 `'published'`。
2. **五维能力合法组合校验矩阵、二期插拔分层与服务端独立复算（P1-1）**：增补五维能力合法组合校验矩阵阻断非法配置；保留完整数据库 Schema 与配置字段，将大航海 SVG 地图（`literary_map`）、交互式沙盒场景树（`sandbox_tree`）与 SVG 贝塞尔猜作者画板（`guess_connections`）明确标记为二期可插拔前端画板，一期以标准只读归档 + 规则凭证卡高质量上线；强制服务端交稿 API 独立复算 `mutexGroup`、`requiresIds`、`word_count` 与 `scoring_expr`；Web Worker 正则探针加 `2s` 超时强杀熔断防 ReDoS；明文定义 `word_count` 净字数统一口径（计入中文汉字与英文单词，剔除 `/sidenote`、`/fold` 与 `<rt>`）。
3. **活动状态机乐观锁、受控回退、结项勘误与利益冲突防死锁（P1-2）**：`events` 表新增整型 `version` 乐观锁与 `errata_log_json`；明确改期延长 `writing_deadline_at` 后可在受控审计窗口内执行 `review → writing` 状态回退；新增结项后只追加的带审计日志 Errata 勘误机制；明确 `admin` 参赛时同等触发盲态只读锁，且活动 `prep → writing` 启动前强制校验至少存在 1 名非参赛托管结算人防止全员参赛死锁。
4. **D22 下架联动脱敏、外键约束补全与投票乐观更新（P1-5 / P2 / P3）**：明确 D22 下架作品在活动页与 `GET /api/events/[slug]/vote-counts` 对未登录访客替换为脱敏占位行；为 `05` 全部 8 张表的全部外键显式补全 `ON DELETE` 策略；为 `vote-counts` 短缓存补充客户端乐观更新（Optimistic UI）与失败回滚说明。

## 11. 相对 V5.7 的变更（V5.8 修订要点）

1. **特活双令牌色核、BP 双层行与控制条层级升级（D39、D57）**：微站小字眉栏切换至 `--ev-accent-ink`（`≥ 5.5:1`）；`MatchGroupBlock` 作品列表强制采用双层 `WorkIndexRow (compact-2line)` 化解 7 项信息元窄屏拥挤；BP 词池抽屉头接入 `ControlStrip`（`2px` 顶线 + `--bg-subtle` 底纹）。

## 12. 相对 V5.8 的变更（V5.9 修订要点）

1. **题饰储备库枚举收紧、按月回退与 3+9 索引版式（D58、D62、D64）**：活动页眉题饰高度升至桌面/平板 `3 --lh`（约 `98px`、移动端 `2 --lh`），沿用并收紧 `events.emblem_asset_key` 为受控枚举（核心活动题饰键 + 6 枚 `reserve-*` 特活储备键，禁后台上传），补齐根特活未选时按 `10–3` 月 `'owl'` / `4–9` 月 `'compass'` 自动回退规则；`/events` 索引页启用 `3 + 9` 非对称季刊骨架，单篇文首规则凭证卡收束对齐 `BookTitleBlock` `1px` 双横线编目签。
2. **双阵营去撞色互补对与响应式 SVG 形符（D59、D60）**：`palettePair` 默认改为 `canglv_jiangzi`（`▲ 苍绿 vs ▼ 绛紫`）、备选 `jiangzi_tenghuang`，彻底移除与赛道撞色的 `vermilion_indigo` / `shiqing_zheshi` / `tuorong_shiqing`；`<TrackGlyph />` 与 `<FactionGlyph />` 对齐整像素响应式内联 SVG。
