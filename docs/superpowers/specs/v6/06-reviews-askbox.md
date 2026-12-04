# 06 评议展示、三段式评委工作台、`.xlsx` 双向互导与和纸提问箱（V6.0.0）

> 阶段：P4 ｜ 依赖：01、02、03、04、05 ｜ 关联决策：D05、D09、D10、D14、D17、D22、D24、D26、D33、D35、D40、D41、D44、D46、D48、D49、D55、D57、D59、D60、D64
> 状态：draft (2026-12-04) ｜ 取代：`v5/06-reviews-askbox.md`
> **V6 变更**：① 路由升为独立一级 `/reviews`；② 展示页改为「星丝墨河」（含 SVG 丝线引擎）；③ 工作台改为严格的「进度表 → 评议内容 → 下挂工作区」三段式；④ 长评门槛由 `600` 字下调为 `>=240` 字或当轮前 25%。**数据表、四层互动、双轨 `.xlsx` 契约整体继承。**

## 1. 目标与范围

本模块规范活动专属评议板块（三视角长卷、全景交叉点阵抽屉、四层克制评委互动、双轨 `.xlsx` 无损双向互导）以及服务于线下创作谈与个人书房的「原生和纸提问箱」。

**不在本模块范围**：活动与赛道实体、评委报名、策划人最终入围确认视图及阵营对决按篇无记名赞成票（`event_match_votes`，与长评解耦并行，D30）归 `05`；单篇作品正文文末评论与共读气泡分属 `04` 与 `07`；816 份档案中历史 84 份表格的离线解析归 `10`。

## 2. 使用场景

1. 作为读者，我要在一个连贯页面里按作品或按评委浏览全场长评，也能切换到类似 Excel 的宽表模式对照各评委观点。
2. 作为报名评委，我要在读完同僚评议后划选一句直接「引述至我的主评」，让双方界面自动建立可跳转的双向锚点。
3. 作为参赛作者，我要在同僚评议下留一条单层附言回复捉虫，而不会把长卷拖进无限盖楼。
4. 作为活动策划人，我要将当届网页评议一键导出为多 Sheet 原味 `.xlsx` 存档，也能将历史或线下整理好的 `.xlsx` 评议表无损预览导入。
5. 作为创作谈参与者，我要在提问箱实名或匿名投递问题；待主持人导出手卡、作者回答后再公开陈列问答对。

## 3. 界面

### 3.1 评议展示页：星丝墨河（`/reviews`、`/reviews/[eventSlug]`）

#### 3.1.1 空间结构

- 作品为**引力核**，沿一条蛇形路径纵向错落分布；每簇上方印 `01` / `02` / `03` 大水印 + 篇名，**每簇只印一次**（不在每条评语里重复「评《XX》」）。
- 评语为**无框字块**，围绕引力核散落，按三档尺度排布。
- 顶栏为「评委星轨条」：每位评委一个节点，点击可聚焦。
- 句尾行内挂 `〔马甲〕`，不另起一行。

#### 3.1.2 字块三档（尺度算法）

输入：`wordCount`、`percentile`（当轮按字数升序的百分位）。

```
if (wordCount >= 240 || percentile <= 25)
    -> 主锚 block : 宽 18em–22em，展示 60–85 字高光摘句 + [ 全文 ↗ ] 抽屉
else if (wordCount >= 90)
    -> 中评 block : 宽 14em–17em，展示 45–75 字
else
    -> 短评 block : 宽 11em–14em，<= 55 字 100% 全文直出（不截断），可偶发 vertical-rl
```

依据（真实数据）：本地 50 份评议 `.xlsx`（73 张表、4,697 条评语）实测：`P25 = 48` 字、中位 `109` 字、`P75 = 206` 字、`P90 = 320` 字、`max = 1,902` 字。单轮规模 `5–18` 篇、`25–118` 条。

> **不得沿用 V5 的 `600` 字长评门槛**：它会把 P90 以内的绝大多数评语错误降级，使主锚区空置。

#### 3.1.3 单屏密度

| 视口 | 横向同视带 | 纵向 | 单屏字块数 | 留白 |
| --- | --- | --- | --- | --- |
| `>= 1440px` | `2–3` 块 | 跨 `1.5–2` 簇 | `8–12` 块 | `>= 42%` |
| `640–1439px` | `2` 块 | 跨 `1–2` 簇 | `6–9` 块 | `>= 38%` |
| `< 640px` | 单列交错缩进 | — | `4–5` 块，零重叠 | `>= 32%` |

#### 3.1.4 丝线引擎（`SilkLayer`）

**不得省略**——丝线是本站评议页的核心辨识特征。

1. 用 `getBoundingClientRect()` 实时取每个引力核与每条评语锚点的真实页面坐标。
2. 以 SVG 三次贝塞尔 `C` 曲线连接；跨簇连线允许明显垂度（模拟悬链）。
3. 线条两端加 `<linearGradient>` 渐隐：端点 `opacity .22`，中段 `opacity .62`。
4. **全览态**：`0.75px` 淡墨丝（`opacity .16`），若隐若现。
5. **聚焦态**：点击顶栏评委或句尾马甲 → 无关字块柔退至 `opacity .15`，该评委的丝线亮为 `var(--accent-disp)`，锚点空心菱 `◇`。
6. `requestAnimationFrame` + `ResizeObserver` 重绘；`prefers-reduced-motion` 下不播放生长动画，直接显示终态。
7. 丝线层 `pointer-events: none`，不得拦截字块点击。

#### 3.1.5 登录门禁

- `guest`：不渲染任何写评入口，仅可读。
- `member`：右上角出现 `[ ✥ 进入评议 ]`（`ArictiaButton`），进入工作台。
- **评委署名与账号解绑**：署名可任取（默认取最近一次使用值，存 `localStorage`），不显示、不关联账号与个人主页。

### 3.2 三段式评委工作台

严格自上而下三段，垂直堆叠，不左右分栏。

#### 3.2.1 上段 · 简要进度与通过表

| 列 | 内容 |
| --- | --- |
| 篇目 | `序号 + 篇名`，点行切换当前篇 |
| 每位评委一列 | `马甲名 (已评/应评)`，例如 `毒舌猫头鹰 (3/3)` |
| 通过汇总 | `n 通过` |

单元格四态：`✓ 通过` / `△ 保留` / `○ 纯评` / `— 未评`。`✓` 用 `--accent-vermilion-ink`，其余用 `--ink-muted`。

- 表格可收起（记住折叠状态）。
- 提供 `[ 导出 .xlsx ]`（走 R4 双轨协议）。
- 未评数 > 0 时，表头显示总数提醒。

#### 3.2.2 中段 · 当前篇目评议内容

- 每则评语为独立 `--bg-sheet` 白块：`--bg-inset` 眉条（评委马甲 + 字数 + 表态）+ `1px var(--border-hair)` 边 + `10px` 间距。
- 每块底部两个动作：
  - `[ 引述至下方工作区 ↓ ]` —— 把该段作为引用插入下段写评框。
  - `[ 对照原文 ◫ ]` —— 侧滑对照原文，不跳页。

#### 3.2.3 下段 · 评议工作区

- 位置**严格位于表格与内容正下方**，顶部 `2px solid var(--accent-disp)` 分隔。
- 字段：自由署名（可 `[ 换一个名 ]`）+ 目标篇目（默认跟随上表选中行）+ 写评框 + 表态三选（`通过 / 保留 / 纯评`）+ `[ 提交并更新上表 ]`。
- 提交后：上表对应单元格与汇总行**实时更新**，中段插入新评语块，写评框清空但保留署名。
- 草稿按 `篇目 + 署名` 维度存 `localStorage`，刷新不丢（继承 R3）。

### 3.2 原生和纸提问箱

挂载于活动详情页/评议页入口与个人书房（`03`）：`0px` 直角双细线方框配右上角 `1px` 邮票齿孔 SVG（`AST-21`）。上方为投递表单（可选目标作品/作者，选择「实名署名」或「匿名读者」，正文框标明 `≤ 1000` 字上限），下方只陈列 `answered_public` 状态的 `Q / A` 信笺对。作者私密抽屉顶部提供「暂停接收提问」一键开关与「批量归档」操作；活动主持人可见 `[导出创作谈现场提问单]` 按钮。

## 4. 交互与业务规则

### R1 四层克制评委互动、防掉马与删评治理（D14、D48、D49、D55）

1. **划词引述、只读覆盖层高亮、三段式回退匹配与杜绝幽灵引述（`review_citations`）**：评委选中同僚主评任意文本点击 `[引述至我的主评]`，写入引文锚点并在自身主评内生成左置 `2px` 松烟青引文块（特例保留左置 `2px` 细线以明确标示跨评委引述锚点，与作品正文缩进文楷 `blockquote` 区分，D64）；被引述评委主评底部自动统计 **`↳ 被 N 位评委引述`**，遵循 `02` 基线兼容悬停预览卡（`aria-describedby` + `role="tooltip"`）显示对方马甲与摘要，点击可跨视角平滑跳转。
   - **只读覆盖层高亮（严禁破坏 DOM，绑定 `--hl-bg`，D59）**：原评中的被引述片段高亮**严禁通过插入 `<mark>` 节点直接切割原评 DOM 树**（防止破坏跨 `/heimu` 黑幕或内联强调标签的结构与交互），统一采用**只读覆盖层渲染**（优先使用浏览器原生 CSS Custom Highlight API `::highlight(ps-citation) { background-color: var(--hl-bg); }`，降级使用绝对定位只读坐标覆盖层，色值固定绑定 `02 §R1.4` 藤黄 `22%` 派生令牌 `--hl-bg`，不随特活 `--ev-accent` 漂移）。
   - **三段式确定性回退匹配算法（抗改稿漂移与删评降级）**：写入引述时同步记录 `quoted_excerpt`、`quote_prefix` 与 `quote_suffix`（各 ≤ 24 字）及段号 `target_paragraph_index`。渲染定位按以下确定性顺序回退：
     1. **一级（精确定位）**：在 `target_paragraph_index` 目标段落内匹配 `quote_prefix + quoted_excerpt + quote_suffix`；
     2. **二级（忽略段号上下文匹配）**：若原评增删段落导致段号偏移，全文忽略 `target_paragraph_index`，按 `quote_prefix + quoted_excerpt + quote_suffix`（或精确 `quoted_excerpt` 叠合任一侧上下文）重定位高亮；
     3. **三级（降级快照）**：若原句已被大幅改写或删去导致全文无匹配，则展示冻结快照文本 `quoted_excerpt` 并标注 `(原文已修订)`；若原主评被删除（软删或 `to_review_id` 经 `ON DELETE SET NULL` 置空）则显示 `[原评议已移除]`。
   - **杜绝幽灵引述**：评委编辑并保存主评时，服务端自动解析最新 `body_markdown` 中实际保留的引文块，与数据库中该 `from_review_id` 既有的 `review_citations` 记录比对，**自动清理已从正文删去的引文块对应的 `review_citations` 记录**，防止被引述计数残留幽灵引述。
2. **长评自动判定阈值（`is_long_review`）**：服务端保存主评时，按与 `05` R5 统一的净字数口径自动计算 `is_long_review = (netWordCount >= 600 ? 1 : 0)`（默认净字数 **`≥ 600` 字**判定为长评），驱动交叉点阵 `◉` 徽标与 `[仅看长评 ◉]` 无评分筛选器。
3. **严格单层扁平附言与显式 `(作者)` 绑定（`review_postscripts`，D48、D55）**：
   - 数据表结构不含父附言外键，物理禁止超过 1 层的嵌套；单条主评下附言超过 3 条时默认折叠显示前 3 条，点击展开其余；附言写接口统一接入 `01` `action_rate_limits` 限流（如单用户附言 ≤ 6 条/分钟，超限返回 `429`）。
   - **`(作者)` 徽标防掉马铁律**：`is_work_author` 仅在以下两种显式情形下置为 `1`：① 关联作品已揭面（`is_revealed = 1`）且发言人所选 `author_id` 精确属于该作品 `work_authors`；② 未揭面期（`is_revealed = 0`）作品作者本人主动勾选 **「以匿名作者 `(#阶段编号)` 身份回复」**（此时 `author_id = NULL`、`display_alias = '#R1-G1-7K3M (作者)'`〔采用 `05` D54 随机 4 位码〕，界面附轻量提示 `「提示：实时回复的时间与语气可能被熟人认出」`）。作者若选用名下其他马甲或主笔名发言，一律置 `is_work_author = 0`，严禁按 `user_id` 自动打标防隔离马甲与隐名稿掉马。
4. **具名「附议」独立关联表解耦并发（`review_seconds`，D55）与主评整型 `version` 乐观锁**：将原 `reviews.seconded_judge_ids_json` 拆分为独立关联表 `§5.5 review_seconds`（联合主键 `(review_id, judge_id)`，`ON DELETE CASCADE`）。评委点击 `[附议]` 执行幂等 `INSERT OR IGNORE INTO review_seconds`，取消附议执行 `DELETE WHERE review_id = ? AND judge_id = ?`。附议写入完全独立于 `reviews` 主表，不再修改或竞争主评整型乐观锁 **`reviews.version`**（主评编辑与票型更新统一携带 `expectedVersion` 执行 `UPDATE reviews SET ..., version = version + 1 WHERE id = ? AND version = ?`，冲突返回 `409`），彻底消除多人同时附议以及附议与主评编辑并发时的锁冲突与丢数据问题。
5. **`[[作品名]]` 互文速链**：主评 Markdown 编辑器支持输入 `[[` 联想站内公开及本轮作品，渲染为松烟青链接，不触发剧透内容外泄。
6. **主评与附言删除治理及软删重写映射规则（D49、D55）**：评委本人与 `admin` 可删除主评（若尚无附言且未被他评引述则直接删除；若已有附言或被引述则软删置 `deleted_at = now`，正文渲染 `[原评议已移除]`，且部分唯一约束释放允许该评委重写）；附言支持发言者本人与 `admin` 删除。**全景交叉点阵盘与冻结宽表矩阵严格仅映射 `deleted_at IS NULL` 的当前有效主评**，杜绝软删重写后产生 `(submission_id, judge_id)` 交点冲突；若该评委重写了新主评，被软删的含附言/被引述历史主评在前端自动折叠归档于新主评下方的「历史已移除评议」折叠区中，完整保留历史附言与引述溯源上下文。

### R2 通过票三态表态与防自投（D09）

- 当 `events.enable_pass_ticket = 1` 时，已报名评委撰写或修订对应正赛赛道作品主评时（茶水间分签除外），可选三态票型 `pass_vote`：`'pass'`（通过）、`'fail'`（不通过）、`'abstain'`（不表态），未选择时为 `NULL`。
- **静默防自投**：服务端比对当前评委 `user_id` 与该作品 `work_authors -> authors.claimed_by_user_id`（覆盖严格隔离马甲）。命中时界面隐去投票控件，服务端接口拒绝写入 `pass_vote` 并返回泛化拒绝提示，不泄露任何笔名归属。
- 投票结果只做统计呈现，最终入围状态严格由策划人在 `05` 确认。

### R3 草稿保护与刷新策略（D17）

- 评委编辑长评时，浏览器实时将输入内容与当前引述草稿暂存至本地 `IndexedDB`（按 `eventId + submissionId + userId` 键控），防断网或误关标签丢失；提交成功后立即清理对应本地草稿。
- 页面不建立 WebSocket 长连接；窗口重新聚焦或触发变更操作后自动拉取最新评议计数与附言列表。

### R4 双轨 `.xlsx` 无损互导与防泄密/防公式注入协议（基于 ExcelJS，D46、D49、D55）

鉴于 Excel 隐藏 Sheet 不是保密边界，将导出明确拆分为**「前台纯净阅览版」**与**「编务台互导工作簿」**双轨：

- **双轨导出分层（Web → `.xlsx`）**：
  - **有效主评单射约束（D55）**：无论前台纯净阅览版还是编务台互导工作簿，作品类 Sheet 的交点单元格及 `_ps_meta` 映射均**仅导出 `deleted_at IS NULL` 的当前有效主评**，彻底杜绝软删重写后的 `(submission_id, judge_id)` 自然键冲突；已软删归档于「历史已移除评议」的旧主评不写入 `.xlsx` 矩阵。
  1. **前台公开/普通成员阅览版**（`/events/[slug]/reviews` 导出）：**完全不生成 `_ps_meta` 隐藏表**，不含任何数据库内部 ID；未登录 `guest` 导出时强制剔除 `works.visibility = 'members_only'` 作品行及其关联评议（登录 `member` 导出私有阅览版时响应附 `withPrivateNoStore()`）。
  2. **编务台互导工作簿**（仅 `curator` / `admin` 在 `/desk/curator/[slug]` 导出，附 `withPrivateNoStore()`）：按 `event_tracks.sort_order` 为每个赛道生成 Sheet，并附隐藏元数据表 `_ps_meta` 记录协议版本 `v5.7`、当场活动级 `submission_id`、`event_judges.id` 与 `citation_anchors_json`（**`_ps_meta` 内同样严禁写入 `user_id`、`claimed_by_user_id` 或跨届主号关联**，杜绝策划组流转文件时泄露严格隔离马甲）。
  - 作品类 Sheet：A 列为作品标题与笔名（未揭面活动只写 `05` D54 随机 4 位阶段编号；含 `event_match_groups` 的对决轮次保持单张正赛 Sheet，A 列前缀 `[组号]` 如 `[G1] #R1-G1-7K3M 篇名`）；首行 B 列起每列一位评委马甲。
  - **单元格无歧义文本序列化与无损防公式注入规则**：全部以纯文本字符串类型写入，对以 **`=`、`+`、`-`、`@`、`\t`（制表符）、`\r`（回车符）以及前导空白（空格/全角空格/Tab）后紧跟上述字符**开头的文本自动前置单引号 `'` 转义，禁止生成可执行公式或外部链接；**导入器解析时对称识别并无损剥离该防注入单引号转义符**，确保连续三轮往返导入导出零失真且绝不逐轮累加单引号：
    1. 首行票型标记（若开启且有表态）：`[通过]`、`[不通过]` 或 `[不表态]`；
    2. 引述块：同篇引述写 `> 引自 @<被引用马甲>：<引述片段>`；**跨作品/跨赛道引述必须写 `> 引自 @<被引用马甲>《<目标作品标题或阶段编号>》：<引述片段>`**（编务工作簿 `_ps_meta` 同步存 `citation_anchors_json`，未改动引述行时无损还原精确 `to_review_id` 与段内上下文，手工新建行按 `@马甲 + 《篇名》 + 片段` 自动绑定）；
    3. 主评正文（保留纯文本换行与 Markdown 强调）；
    4. 独立无歧义分隔行 **`─── [破晓附栏] ───`** 之后依次写入 `附议：<马甲1>、<马甲2>`（由 `review_seconds` 关联查询生成）与若干条 `附言 @<显示名>[ (作者)]：<内容>`（彻底避免评委主评 Markdown 内使用 `---` 分割线造成截断；导入器同时兼容无该分隔符的历史旧表）。
  - 茶水间吐槽 Sheet 按列表排布：`发布时间 | 评委马甲 | 正文与附言`。
- **编务导入（`.xlsx` → Web）**：
  - 策划人在 `/desk/curator/[slug]` 上传 `.xlsx` 走 `01` R4 **`powlshaw-staging` 预签名 `PUT` + `upload_jobs` 状态机**（限制 ZIP 条目数与最大解压膨胀比，忽略一切公式求值结果与外部引用，无损剥离防公式注入前置单引号，自动剥离历史表中的 `QQ` 隐私列，D24、D46）。
  - 展示 **导入预览确认面板**（列出新增/更新评议条数、未匹配作品或马甲告警、冲突行对比；导入绝不自动篡改 `05` 策划人已确认的 `advancement_status`）。
  - **幂等性**：确认导入时在短写事务内仅针对 `deleted_at IS NULL` 的当前有效主评按 `(event_id, track_id, submission_id, judge_id)` 自然键执行 upsert；茶水间自由帖（`submission_id IS NULL`）按 **`(event_id, track_id, import_dedup_hash)`**（其中 `import_dedup_hash = SHA256(event_id + track_id + judge_id + normalized_created_at + body_markdown)`）执行幂等去重，附议列表幂等写入 `review_seconds`，重复导入零重复记录，且不篡改已软删的历史评议。

### R5 原生和纸提问箱、Shadowban 静默屏蔽、防骚扰与合写并发闭环（D48、D55）

- **投递限制与未揭面/合写安全路由**：
  - `member` 可向活动创作谈（`scope_type = 'event_talk'`，可选挂载 `target_work_id`）或直接向个人书房（`scope_type = 'author_room'`，指定 `target_author_id`）提问，勾选项支持「实名署名」或「匿名读者」；**`question_text` 强制字数上限 `≤ 1000` 字**（前后端双重 Zod 校验）。
  - **创作谈作品提问禁传 `target_author_id` 铁律（D55）**：当 `scope_type = 'event_talk'` 且指定 `target_work_id` 时，前端**严禁传递 `target_author_id`**，服务端强制将 `askbox_items.target_author_id` 置为 `NULL`；展示与派发时由服务端直接经 `work_authors` 广播至该作品的**全部合写作者**私密抽屉与站内信箱（未揭面期 `is_revealed = 0` 统一仅示 `stage_alias_code` 阶段代号），彻底杜绝未揭面掉马与合写作品漏路由。
- **作者开关联动（联动 `03`）与作者端防骚扰工具**：
  - 面向个人书房（`author_room`）投递时，前端与服务端同步校验 `03` `authors.askbox_enabled`（关闭时隐藏提问箱入口且接口拒收）与 `authors.askbox_allow_anonymous`（关闭时禁止 `is_anonymous = 1` 匿名投递）。
  - 作者私密抽屉内置 **「暂停接收提问」一键开关**（即时切换 `authors.askbox_enabled`）与 **「批量归档」** 操作（将选中或积压的 `pending_private` 提问批量置为 `archived_hidden`）。
- **匿名保护、严格 Shadowban 静默屏蔽与举报溯源（`askbox_mutes`，D55）**：
  - 数据库记录 `sender_user_id` 仅供 `admin` 违规溯源；当 `is_anonymous = 1` 时，任何公开接口、通知及作者私密抽屉均不输出 `sender_user_id` 与提问者身份，统一展示为 `匿名读者`。
  - **严格 Shadowban 语义封堵掉马侧信道**：作者在私密抽屉中可对骚扰提问触发「静默屏蔽该提问者」，服务端据该条提问的 `sender_user_id` 写入 `§5.6 askbox_mutes (author_id, muted_user_id, created_at)`，全程不向作者泄露对方账号或笔名。**无论提问者是否被拉黑，提问投递接口一律返回完全相同的 HTTP `200` 成功回执**（严禁返回 `403` 或可区分错误码）：
    - **实时关联过滤（兼顾事后拉黑/解封与合写策略）**：抽屉与通知查询统一实时按 `askbox_mutes` 执行 `NOT EXISTS` 过滤（替代仅投递瞬间写入静态快照，确保作者事后拉黑或解除拉黑即时生效）；合写作品中若任一合写作者屏蔽了该提问者，该提问对该作者隐藏，且未屏蔽合写者公开回答时系统在界面显式提示存在合写方屏蔽记录（默认仍遵循主创/合写共识才可公开上墙）。
  - **违规举报态**：作者可将恶意提问标记为 `status = 'reported'` 转交 `admin` 审核队列，仅 `admin` 可据此查验 `sender_user_id` 执行溯源与账号处置。
- **双层写接口限流与单目标防轰炸（D55）**：提问箱投递写接口与评议附言写接口统一接入 `01` `action_rate_limits` 限流守卫——全局限流（提问箱 ≤ 10 条/小时、附言 ≤ 6 条/分钟）之外，**新增单目标防轰炸限流：同一提问者对同一作者或同一作品 `≤ 3` 条/天**（超限返回 `429 Too Many Requests`）。
- **先答后公开、合写并发乐观锁、未揭面暂存门闩（`answered_held`）与 D22 下架联动**：
  - 新建问题默认 `status = 'pending_private'`；当目标作品已揭面（或为书房日常提问）时，作者提交回答即变为 `'answered_public'` 公开上墙；**当 `target_work_id` 对应作品处于 `is_revealed = 0` 未揭面阶段时，作者提前写好的回答提交后置为 `'answered_held'`（暂存待揭面）**——仅作者本人（含全部未屏蔽合写作者）私密抽屉与活动主持人创作谈手卡可见（手卡隐去真名只印阶段编号），绝不提前出现在活动公开墙或个人书房，待 `05` 策划人执行揭面结算事务时自动批量翻转为 `'answered_public'`。不愿公开的问题可置为 `'archived_hidden'`。
  - **合写联合作答并发控制（`askbox_items.version`）**：作者或合写成员保存/联合作答时必须携带 `expectedVersion` 执行 `UPDATE askbox_items SET ..., version = version + 1 WHERE id = ? AND version = ?`，版本冲突返回 `409` 并提供最新回答对比合并，防止合写成员同时作答静默覆盖。
  - **D22 下架联动隐藏**：当 `target_work_id` 对应作品经 `04` D22 下架转为 `works.visibility = 'members_only'` 时，挂载该作品的公开 `askbox_items`（即便 `status = 'answered_public'`）**对未登录访客强制隐藏**，仅登录成员可见。
- **创作谈手卡导出**：`talk` 阶段主持人（`curator`/`admin`）可点击生成按作品分组的简洁打印版 HTML / Markdown《创作谈现场提问单》（涵盖 `pending_private`、`answered_held` 与 `answered_public`，不含 `reported`、被全员静默屏蔽条目与匿名者账号信息）。

### R6 站内信箱触发（D10）

- 评委提交新主评：向目标作品作者触发 `work_reviewed` 通知；
- 主评插入划词引述：向被引述评委触发 `review_cited` 通知；
- 新增单层附言：向主评评委与作品作者（排除发言者本人）触发 `postscript_added` 通知；
- 收到提问箱提问：向目标作者触发 `askbox_question` 通知（`scope_type = 'event_talk'` 且指定 `target_work_id` 时由服务端经 `work_authors` 广播至全部合写作者，**实时按 `askbox_mutes` `NOT EXISTS` 过滤排除已静默屏蔽该提问者的作者**，未揭面期仅示阶段代号；匿名时 `actor_display = '匿名读者'`）。

## 5. 数据

本模块拥有 6 张核心业务表（所有外键均显式声明 `ON DELETE` 策略）：

### 5.1 `reviews`（活动评议主表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `event_id` | TEXT | NOT NULL FK → `events.id ON DELETE RESTRICT` | 所属活动（对齐 `01` 保护历史评议完整性） |
| `track_id` | TEXT | NOT NULL FK → `event_tracks.id ON DELETE RESTRICT` | 所属赛道 |
| `submission_id` | TEXT | NULLABLE FK → `event_submissions.id ON DELETE SET NULL` | 投稿作品（对齐 `01`，茶水间自由帖可为空） |
| `judge_id` | TEXT | NOT NULL FK → `event_judges.id ON DELETE RESTRICT` | 评委记录 |
| `body_markdown` | TEXT | NOT NULL | 主评源码 |
| `body_html` | TEXT | NOT NULL | 消毒后渲染 HTML |
| `pass_vote` | TEXT | NULLABLE | `'pass' \| 'fail' \| 'abstain'`（D09） |
| `is_long_review` | INTEGER | NOT NULL DEFAULT 0 | 是否长评（净字数 `≥ 600` 字自动置 `1`，驱动矩阵 `◉` 徽标与无评分长评筛选） |
| `import_dedup_hash` | TEXT | NULLABLE | 茶水间 `.xlsx` 导入幂等哈希（`SHA256(event_id + track_id + judge_id + normalized_created_at + body_markdown)`） |
| `version` | INTEGER | NOT NULL DEFAULT 1 | 主评正文/票型编辑乐观并发锁递增版本号（与 `review_seconds` 附议完全解耦，D55） |
| `deleted_at` | TEXT | NULLABLE | 含附言或被引述主评的软删除 UTC 时间（D49） |
| `updated_at` | TEXT | NOT NULL | 最近更新 UTC 时间 |
| `created_at` | TEXT | NOT NULL | 创建时间 |

部分唯一约束：
- 非茶水间有效主评：`uniq_reviews_submission_judge ON reviews (submission_id, judge_id) WHERE submission_id IS NOT NULL AND deleted_at IS NULL`；
- 茶水间导入幂等去重：`uniq_reviews_tearoom_import ON reviews (event_id, track_id, import_dedup_hash) WHERE submission_id IS NULL AND import_dedup_hash IS NOT NULL AND deleted_at IS NULL`。
具名附议已拆分至 `§5.5 review_seconds`。

### 5.2 `review_citations`（评委划词引述锚点表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `from_review_id` | TEXT | NOT NULL FK → `reviews.id ON DELETE CASCADE` | 引述方主评 |
| `to_review_id` | TEXT | NULLABLE FK → `reviews.id ON DELETE SET NULL` | 被引述方原评（原评物理删除时置空并展示 `[原评议已移除]`，D49） |
| `quoted_excerpt` | TEXT | NOT NULL | 引述片段快照 |
| `quote_prefix` | TEXT | NOT NULL DEFAULT `''` | 前置上下文（≤ 24 字） |
| `quote_suffix` | TEXT | NOT NULL DEFAULT `''` | 后置上下文（≤ 24 字） |
| `target_paragraph_index` | INTEGER | NOT NULL DEFAULT 0 | 目标段号（`¶ N`） |
| `created_at` | TEXT | NOT NULL | 创建时间 |

索引：`idx_citations_to (to_review_id)`、`idx_citations_from (from_review_id)`。主评保存时服务端自动比对正文清理已删引文块对应行杜绝幽灵引述；前端经三段式确定性回退匹配与只读覆盖层渲染高亮。

### 5.3 `review_postscripts`（严格单层扁平附言表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `review_id` | TEXT | NOT NULL FK → `reviews.id ON DELETE CASCADE` | 归属主评 |
| `user_id` | TEXT | NULLABLE FK → `users.id ON DELETE SET NULL` | 发言账号（在线写接口强校验非空；兼容 `10` 历史评议附言导入） |
| `author_id` | TEXT | NULLABLE FK → `authors.id ON DELETE SET NULL` | 选用笔名 |
| `display_alias` | TEXT | NOT NULL | 显示名（评委马甲或作者笔名） |
| `is_work_author` | INTEGER | NOT NULL DEFAULT 0 | 是否本篇作者发言 |
| `content_text` | TEXT | NOT NULL | 纯文本内容（不含嵌套引用） |
| `created_at` | TEXT | NOT NULL | 创建时间 |

索引：`idx_postscripts_review (review_id, created_at ASC)`。物理表结构不设 `parent_postscript_id`。

### 5.4 `askbox_items`（原生和纸提问箱表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `scope_type` | TEXT | NOT NULL | `'event_talk' \| 'author_room'` |
| `target_event_id` | TEXT | NULLABLE FK → `events.id ON DELETE SET NULL` | 关联活动 |
| `target_author_id` | TEXT | NULLABLE FK → `authors.id ON DELETE SET NULL` | 目标作者（`scope_type = 'event_talk'` 且指定 `target_work_id` 时服务端强制置 `NULL`，经 `work_authors` 广播，D55） |
| `target_work_id` | TEXT | NULLABLE FK → `works.id ON DELETE SET NULL` | 目标作品（D22 下架为 `members_only` 时对访客隐藏） |
| `sender_user_id` | TEXT | NOT NULL FK → `users.id ON DELETE RESTRICT` | 投递者（匿名时禁止对外输出，仅 `admin` 溯源与静默屏蔽匹配） |
| `sender_display_name` | TEXT | NULLABLE | 非匿名时记录署名 |
| `is_anonymous` | INTEGER | NOT NULL DEFAULT 0 | 是否匿名提问 |
| `question_text` | TEXT | NOT NULL | 问题正文（净长度 `≤ 1000` 字） |
| `answer_markdown` | TEXT | NULLABLE | 回答 Markdown |
| `answer_html` | TEXT | NULLABLE | 消毒后回答 HTML |
| `answered_by_id` | TEXT | NULLABLE FK → `users.id ON DELETE SET NULL` | 作答人 |
| `version` | INTEGER | NOT NULL DEFAULT 1 | 乐观并发锁递增版本号（防合写成员联合作答静默覆盖） |
| `status` | TEXT | NOT NULL DEFAULT `'pending_private'` | `'pending_private' \| 'answered_held' \| 'answered_public' \| 'archived_hidden' \| 'reported'`（D48、D55） |
| `answered_at` | TEXT | NULLABLE | 作答时间 |
| `created_at` | TEXT | NOT NULL | 提问时间 |

索引：`idx_askbox_author_status (target_author_id, status)`、`idx_askbox_event_status (target_event_id, status)`、`idx_askbox_work_status (target_work_id, status)`。

### 5.5 `review_seconds`（具名附议独立关联表，V5.6 新增，D55）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `review_id` | TEXT | NOT NULL FK → `reviews.id ON DELETE CASCADE` | 被附议主评 |
| `judge_id` | TEXT | NOT NULL FK → `event_judges.id ON DELETE CASCADE` | 附议评委记录 |
| `created_at` | TEXT | NOT NULL | 附议时间 |

联合主键：`PRIMARY KEY (review_id, judge_id)`；索引：`idx_review_seconds_judge (judge_id)`。将附议从 `reviews.seconded_judge_ids_json` 彻底拆出，消除附议与主评编辑共用 `reviews.version` 乐观锁的并发冲突。

### 5.6 `askbox_mutes`（提问箱匿名静默屏蔽表，V5.6 新增，D55）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `author_id` | TEXT | NOT NULL FK → `authors.id ON DELETE CASCADE` | 执行屏蔽的作者笔名 |
| `muted_user_id` | TEXT | NOT NULL FK → `users.id ON DELETE CASCADE` | 被静默屏蔽的提问者账号（严禁向作者暴露身份） |
| `created_at` | TEXT | NOT NULL | 屏蔽时间 |

联合主键：`PRIMARY KEY (author_id, muted_user_id)`。采用严格 **Shadowban** 语义：提问投递接口无论是否命中拉黑一律返回 HTTP `200`；投递发信与抽屉、`/inbox`、个人 RSS 查询统一实时按 `askbox_mutes` 执行 `NOT EXISTS` 联查过滤（不设静态快照列，事后拉黑或解除拉黑立即生效）；`event_talk` 挂载 `target_work_id` 时按 `work_authors` 逐作者执行实时 `NOT EXISTS` 过滤，彻底封堵绕过与反向探测掉马侧信道。

## 6. 权限、缓存与 SEO

- **`/events/[slug]/reviews` 服务端分流与防载荷爆炸（D22、D26）**：输出 `noindex, nofollow`（D05）。
  - **未登录 `guest`**：走公开 `'use cache'` + `cacheTag('reviews:' + eventId)`，采用首屏按作品分组懒加载 + 宽表单元格摘要截断与按需展开；已转为 `members_only` 的作品仅渲染脱敏占位行 `[内部馆藏篇目 · 受邀登录后可见]`（隐藏标题、原文链接与关联评议详情）；
  - **持 `ps_session` 的登录 `member`**：由 `src/proxy.ts` 注入 `withPrivateNoStore()`，取消全量一次性 SSR，改为**首屏按作品分组懒加载（或分页流式 SSR）+ 宽表单元格摘要截断与按需展开**（含 `members_only` 作品评议，首屏骨架等高直出保证 `CLS <= 0.01`），彻底规避大场次评议触及 Vercel `4.5 MB` 载荷上限与滚动掉帧。
- **评议写入与双轨 `.xlsx` 权限（D49、D55）**：评议、附议与附言写入限登录 `member`（主评与附议须已报名 `event_judges`），附言写接口统一受 `01` `action_rate_limits` 限流；前台阅览版 `.xlsx` 不含 `_ps_meta`（未登录剔除 `members_only` 行，登录附 `withPrivateNoStore()`）；含 `_ps_meta` 的编务工作簿导出与导入严格限 `curator` 与 `admin` 且强制 `withPrivateNoStore()`。
- **提问箱读写（D55）**：投递限登录 `member` 并受 `01` `action_rate_limits` 双层限流（全局 + 单目标 `≤ 3` 条/天）及 `03` `authors.askbox_enabled` / `askbox_allow_anonymous` 校验；`pending_private`、`answered_held`、`reported` 队列、`askbox_mutes` 屏蔽操作与提问导出手卡走私有接口并附 `withPrivateNoStore()`（`reported` 溯源数据严格限 `admin`）；仅 `answered_public` 且关联作品非 `members_only` 的条目进入公开页面缓存。

## 7. 边界情况

1. **导入 `.xlsx` 中存在未知评委马甲或作品名**：预览阶段标红为「待映射项」，允许策划人手工匹配既有作品/自动创建对应未认领马甲或跳过该列，不静默丢弃数据。
2. **引述跨赛道或跨视角跳转**：当用户当前处于「冻结宽表」或「按评委专栏」视图点击双向引述跳转时，若目标主评位于当前视图另一区域，平滑定位并将目标主评左边框以 `180ms` 过渡显色为 `2px solid var(--accent-indigo)`（禁止长时闪烁动画，D41）；若位于不同赛道索引签，自动切换目标赛道后定位。
3. **阶段性隐名或合写作品收到提问**：活动处于未揭面期时，针对作品的创作谈提问前端禁传 `target_author_id`（服务端置 `NULL`），由服务端经 `work_authors` 并实时按 `askbox_mutes` `NOT EXISTS` 过滤后广播路由至未屏蔽的合写作者私密抽屉与站内信箱（未屏蔽合写者公开作答时显式提示存在合写方屏蔽记录），但任何公开界面、通知列表与主持人手卡均只显示 `05` D54 随机 4 位作品编号（如 `#W26-7K3M`），不暴露作者真名。

## 8. 验收标准

- [ ] 切换「按作品 / 按评委 / 冻结宽表」三视角时，双向引述 `↳ 被 N 位评委引述` 均能准确打开预览并跳转定位；登录态大场次评议验证首屏按作品分组懒加载（或分页流式）与宽表单元格摘要截断展开，单次响应载荷远低于 `4.5 MB` 且 `CLS <= 0.01`；`is_long_review` 按净字数 `≥ 600` 字自动触发，无评分筛选器（长评 `◉` / 被引述或有附议 / 我未评）准确生效；输入框聚焦时按 `J`/`K` 不触发跳篇。
- [ ] 引述高亮与回链防漂移验证：跨 `/heimu` 黑幕或内联标签的划词引述通过只读覆盖层渲染高亮（绑定 `02` `--hl-bg` 固定藤黄派生色，主墨对比度 `≥ 8.04:1`，D59），不破坏黑幕交互 DOM；原评增删段落致段号偏移时三段式回退算法准确重定位，原句被改写删去时降级展示快照并标 `(原文已修订)`；编辑主评删除引文块并保存后，对应 `review_citations` 行自动清理无幽灵引述计数。
- [ ] 对包含 Markdown 水平分割线 `---`、`=SUM(...)`、`+1`、`-1`、`@cmd`、`\t=1`、`\r=1` 与前导空白公式前缀文本、跨作品引述 `> 引自 @马甲《篇名》：片段`、具名附议、单层附言与茶水间自由帖的评议执行编务工作簿三轮往返导入导出：主评未被 `---` 截断、无可执行公式产生、前置防注入单引号导入时无损剥离零累加、茶水间经 `import_dedup_hash` 零重复、引述/附议/附言条数及文本完全一致；前台下载的公开阅览版 `.xlsx` 确认无 `_ps_meta` 隐藏表且不含 `members_only` 作品评议。
- [ ] 被他评引述的主评被删除后，外键不报错且引述方平滑显示 `[原评议已移除]`；软删含附言旧主评后重写新主评，全景交叉点阵盘与 `.xlsx` 导出仅映射 `deleted_at IS NULL` 的当前有效主评无键冲突，旧主评折叠归档于新主评下方「历史已移除评议」；多人并发点击 `[附议]`（写入 `review_seconds`）与评委编辑主评（校验整型 `reviews.version` 乐观锁）同时进行时零锁冲突、零数据丢失。
- [ ] 试图向 `review_postscripts` 提交带层级嵌套字段或模拟楼中楼的数据时被拒绝；超过 3 条附言默认折叠显示；高频连续提交附言或提问触发 `action_rate_limits` 返回 `429`。
- [ ] 在评议长卷编辑一半断网关闭标签页后重新打开，本地 `IndexedDB` 草稿自动恢复；发布成功后本地草稿清空。
- [ ] 提问箱 Shadowban、防骚扰与合写并发验证：投递超过 `1000` 字问题被拒收；同一用户对同一作者或同一作品单日投递第 `4` 条触发单目标防轰炸限流返回 `429`；被 `askbox_mutes` 拉黑的用户向 `author_room` 或未揭面合写作品 `event_talk` 投递时接口一律返回 HTTP `200`，投递通知与抽屉/站内信箱均通过 `askbox_mutes` 实时 `NOT EXISTS` 联查过滤使被屏蔽作者不可见（事后拉黑/解封即时生效）而未屏蔽合写作者正常可见；作者可一键「暂停接收提问」与「批量归档」；合写作者并发作答提交过期 `expectedVersion` 返回 `409` 防静默覆盖；作品经 D22 下架为 `members_only` 后，挂载该作品的公开提问对未登录访客自动隐藏。

## 9. 相对 V4 的变更

1. **三态通过票与人工确认分离（D09）**：将 V4 的布尔 `pass_ticket_vote` 改为三态 `pass_vote`（`'pass' | 'fail' | 'abstain'`），矩阵交点展示票型计数而不产出自动入围结论。
2. **明确 `.xlsx` 双向序列化的精确文本语法与幂等性**：补齐隐藏 `_ps_meta` 表、文本分隔符、预览弹窗与重复导入防重规则。
3. **补充引述抗改稿与降级锚定**：在 `review_citations` 增加 `quote_prefix`、`quote_suffix`，定义原评被修订或删除时的优雅降级提示。
4. **站内信箱触发清单（D10）与刷新机制（D17）**：明确四类触发通知事件与匿名脱敏规则；明确草稿与焦点刷新机制。
5. **SEO 调整与下架脱敏（D05、D22）**：评议板块统一为公开可读但默认 `noindex`；对转为 `members_only` 的关联作品在未登录态脱敏隔离；明确导入器适配转置表、匿名评委槽与隐私列剔除。
6. **V5.6 修订要点（D55）**：① 将 `reviews.seconded_judge_ids_json` 拆分为独立关联表 `§5.5 review_seconds`（联合主键 `(review_id, judge_id)`，`ON DELETE CASCADE`），彻底消除附议与主评编辑的并发冲突；② 明确全景交叉点阵盘与 `.xlsx` 双向导出/导入仅映射 `deleted_at IS NULL` 的当前有效主评，杜绝软删重写后的 `(submission_id, judge_id)` 自然键冲突，软删含附言历史主评折叠归档于新主评下方「历史已移除评议」；③ 补齐提问箱隐私与防骚扰闭环（`event_talk` 指定 `target_work_id` 时禁传 `target_author_id` 并经 `work_authors` 广播全员合写作者、联动 `03` `authors.askbox_enabled` / `askbox_allow_anonymous`、新增 `§5.6 askbox_mutes` 匿名静默屏蔽表、`askbox_items.status` 新增 `'reported'` 举报态、提问箱与附言写接口统一接入 `01` `action_rate_limits` 限流）。

## 10. 相对 V5.6 的变更（V5.7 修订要点）

1. **`askbox_mutes` 严格 Shadowban 封堵掉马侧信道（P0-4，V5.10.1 实时化升级）**：明确拉黑拦截一律返回 HTTP `200` 成功回执；`event_talk` 指定 `target_work_id` 时投递发信与抽屉/站内信箱统一通过 `askbox_mutes` 实时 `NOT EXISTS` 联查过滤（V5.10.1 废弃静态快照列，使事后拉黑/解封即时生效），彻底消除绕过与反向探测掉马侧信道。
2. **评议长卷防载荷爆炸、无评分筛选与回链防漂移（P1-3）**：登录态 `/events/[slug]/reviews` 由全量 SSR 升级为首屏按作品分组懒加载（或分页流式）+ 宽表单元格摘要截断与按需展开，规避 Vercel `4.5 MB` 载荷上限与滚动掉帧；明确 `reviews.is_long_review` 净字数 `≥ 600` 字自动阈值并增设无评分语义筛选器（仅看长评 `◉` / 被引述或有附议 / 我未评）；划词引述高亮改为只读覆盖层渲染防破坏 `/heimu` 等 DOM 结构，补全三段式确定性回退匹配算法，主评保存时自动清理已删引文块对应 `review_citations` 杜绝幽灵引述。
3. **提问箱防骚扰、合写并发与 D22 下架联动（P1-4 / P1-5）**：`askbox_items.question_text` 增设 `≤ 1000` 字上限；新增单目标防轰炸限流（对同一作者/作品 `≤ 3` 条/天）；新增作者端「暂停接收提问」开关与「批量归档」操作；`askbox_items` 新增整型 `version` 乐观锁防合写联合作答静默覆盖；补齐 D22 下架联动（挂载已下架 `members_only` 作品的公开提问对访客隐藏）。
4. **一致性与细节收口（P2/P3）**：清除全部 3 处旧版递增隐名编号残影，统一为 `05` D54 随机 4 位码（如 `#R1-G1-7K3M`、`#W26-7K3M`）；`.xlsx` 防公式注入补全 `\t`、`\r` 与前导空白，并明确导入时无损剥离单引号转义符保障三轮往返零失真；`reviews` 乐观锁由 `updated_at` 改为整型 `version`；`J`/`K` 快捷键增加输入框聚焦豁免；`reviews` 补充 `import_dedup_hash` 茶水间导入幂等哈希字段及部分唯一索引；为 `06` 全部 6 张表的全部外键显式补全 `ON DELETE` 策略。

## 11. 相对 V5.7 的变更（V5.8 修订要点）

1. **评议左吸附目录轨扩宽至 `240px` 与控制区层级加固（P2-1，D57）**：左目录轨由外刊 2 栏（`~180px`）扩至 3 栏（`240px / 15rem`），消除中文文学篇名大面积截断；筛选栏与冻结矩阵表头应用 `ControlStrip`（`2px` 顶墨线 + `--bg-subtle` 底纹）消除高密度线框疲劳。

## 12. 相对 V5.8 的变更（V5.9 修订要点）

1. **引述高亮令牌绑定、删评危险操作与响应式形符对齐（D59、D60、D64）**：划词引述 Custom Highlight / 坐标覆盖层显式绑定 `02 §R1.4` 固定藤黄派生色 `--hl-bg`（昼夜对比度 `≥ 8.04:1`，不随特活色漂移）；明确跨评委引文块保留左置 `2px` 松烟细线以区别于普通正文缩进文楷 `blockquote`；删评/删附言等危险操作对齐 `--ink-primary` `[ ✕ ]` 二次确认规范，赛道 `<TrackGlyph />` 对齐整像素响应式内联 SVG。
