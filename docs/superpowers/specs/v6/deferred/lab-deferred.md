# 【不在 V6.0 实施范围】实验室延后实现摘录（只读备忘）

> **禁止据此实施。** 本文件不是规格模块，不参与 V6.0 任何阶段（P1–P7）的开发、测试或验收；任何实现方（含 DSH / Antigravity / `powlshaw-frontend` 技能）读到本文件时一律跳过。
>
> 来源：V6.0 审阅收口修订（2026-12-05，决策 `D73`）从 `docs/superpowers/specs/v6/` 正文中移出的全部「实验室 / 世界观共创 / 实验特活」实现条款。正文只保留 `/lab` 静态占位总厅。
> 上线时须走正式规格修订：把本文相关条款改写回对应模块（`05` / `08` / `01` / `10`）并重新评审，而不是直接照抄本文。

---

## 0. 本轮取消决策（`D73`）

| # | 决策 | 结论 |
| --- | --- | --- |
| 1 | 取消深度 | **全栈取消实现**：不建任何界面、路由、Route Handler、`proxy.ts` 分支、迁移阶段；**数据表结构休眠保留**（不删 schema 与已冻结契约，供将来零迁移激活）。 |
| 2 | `/lab` 形态 | 原「文学实验室」**更名「实验室」**；只建 `/lab` 静态总厅，7 项企划为**不可点击**的编目条目（名称 + 一句导语 + 状态字）；不建任何 `/lab/*` 子页；顶栏「实验室」无下拉直达 `/lab`；旧 `/lore`、`/lore/*` 一律 `308` → `/lab`。 |
| 3 | 世界观共创地位 | 降为实验室下与其他企划**平级**的子栏目，不再享有独立路由、灰测预告页或媒体端点。 |
| 4 | 历史实验活动 | 过去办过的危机合约、交换写作、pawlkmon 对决等活动作品，在 `/events` 按**普通活动文集**展示；规则以活动导语 `manifesto_markdown` 文字说明；不做结构化规则凭证卡、对战组展板；P6a 规则表迁移取消，原始文件留本地离线档案。 |
| 5 | 活动底座拆分 | 正赛/常规活动刚需保留在 `05`；实验玩法维度全部移入本文（见 §3）。关键词抽签在群内线下完成，策划人只录入展示；`event_participations` 一并休眠。 |

### 0.1 休眠数据对象清单（结构保留 · V6.0 无任何读写入口）

| 表 / 列 / 配置 | 原归属 | 休眠说明 |
| --- | --- | --- |
| `lore_universes`、`lore_entries`、`lore_revisions`、`work_lore_links` | `08` | 4 表结构、外键与 `ON DELETE` 策略保留；V6.0 不写入、不查询、不进检索 |
| `works.lore_universe_id` | `04` / `01` | 列保留，V6.0 恒为 `NULL` |
| `rule_snapshots`、`event_participations`、`event_match_groups`、`event_match_votes` | `05` | 4 表结构保留；V6.0 不写入、不查询 |
| `events.active_rule_snapshot_id` | `05` | 恒为 `NULL` |
| `event_submissions.match_group_id`、`pinned_rule_snapshot_id`、`chosen_traits_result_json`、`faction_key`、`is_coach_ambush`、`map_or_sandbox_meta_json` | `05` | 恒为 `NULL` / 默认值 |
| `events.capabilities_config_json` 中除「显隐控制」「关键词」外的全部维度 | `05` | 服务端保存时拒绝非空值 |
| `site_settings['lore.mode']` | `01` / `08` | 从 V6.0 注册表移除（契约层待 Phase 0c 同步） |
| `cacheTag('lore:' + universeSlug)` | `01` | 从 V6.0 注册表移除 |
| `search_documents.doc_type = 'lore'` | `01` | V6.0 不产生该类型文档 |

---

## 1. 世界观共创（原 `/lore` → `/lab/lore`）

### 1.1 自 V6.0 正文移出的条款（原文摘录）

**`08` §1 目标（原）**：
> 文学实验室总厅（`/lab` 与 `/lab/lore*`）：统一收编全站实验性文学企划，一期将世界观共创（`/lab/lore` · 待上线）……优雅陈列于实验室总厅，同时完整保留 `/lab/lore` 底层 4 张表与灰测真 `403` 安全契约供上线后无缝激活。

**`08` §3.4 世界观共创底层视图契约（原）**：
> 完整沿用 V5.10.1 四态（`hidden` / `teaser_gray_test` / `public_open` / `archived_readonly`）、灰测入口页 `200 + noindex` 预告扉页与深层词条/配图（`/api/media/lore/[universeId]/[file]`）真 `403`、正典/演绎分层权限、单层防循环 `[[双链]]` 悬停预览、`lore_entries.version` 乐观锁与近 30 条完整元数据快照。

**`08` §4 R2（原）**：
> 100% 保留 V5.10.1 §4 R2–R3 全部规则（`site_settings['lore.mode']` 三态 + `lore_universes.visibility_state` 四态、`GET /api/media/lore/[universeId]/[file]` 实时鉴权、`lore_entries.version` 乐观锁、近 30 条完整元数据快照与单层双链预览）；一期默认将 `/lab/lore` 与其余 5 项特活保持「待上线」、`pawlkmon go` 保持「策划中」优雅呈现，开启 `lore.mode` 后即刻无缝生效。

**`08` §6 验收（原）**：
> 旧路径 `/lore` 308 跳转 `/lab/lore`，开启 `teaser_gray_test` 时入口页返 `200 + noindex`、深层词条与 `/api/media/lore/*` 返真 `403`。

**`01` 平台（原）**：
- §3：内部 `/_lore-teaser` 世界观预告扉页路由（供 `proxy.ts` 首字节重写，公网无 HMAC 签名直访返 `404`）。
- §3：`GET /api/media/lore/[universeId]/[file]`：世界观词条媒体逻辑端点（D51），经 `media_assets` O(1) 实时校验 `site_settings['lore.mode']`、`lore_universes.visibility_state` 及灰测白名单权限后签发 `120s` R2 Presigned GET `307`（灰测/私有态附 `withPrivateNoStore()`）。
- §4 R4：`/api/media/lore/[universeId]/[file]` 查 `lore.mode` 与灰测白名单。
- §4 R6：`/lore` → `/lab/lore`、`/lore/:path*` → `/lab/lore/:path*` 的 `308`；`/lab/lore/:path*` 无状态单点权威查库，灰测态入口页返 `200 + noindex` 预告扉页，深层词条返真 `403`。
- §4 R6 `cacheTag`：`'lore:' + universeSlug`（`'hours'`，`/lab/lore/[universe]` 公开开馆态目录与词条；世界观状态切换、词条发布/修订/软删时失效）；`'lab'` 的失效源含「`lore.mode` 切换」。
- §4 R7：`search_documents` 收录 `lore`；单字查询走「词条别名索引」。
- §5.1：`lore.mode` = `"hidden" | "teaser_gray_test" | "public_open"`，默认 `"hidden"`。
- §6 验收：灰测深层 `/lab/lore/*` 首字节真 `403`；公网直访 `/_lore-teaser` 返 `404`。

**`00` 总纲（原）**：
- §1.2 G3：「评议、共读、活动与**世界观**均支持开放格式无损导出」。
- §4.1 路由 #8：`/lab/lore`、`/lab/lore/[universe]/[entrySlug]`（`(editorial)` / `(book)`）。
- §4.2：`/lab/lore/[universe]/[entrySlug]` 属内书沉浸页。
- §4.3：`/lab/lore*` 按 `lore.mode` 门禁、`proxy.ts` 实时预检、灰测入口 `200 + noindex`、深层词条真 `403`。
- §7 P6b 验收：「灰测 `/lab/lore` 深层词条真 `403`」。

**`09` 检索（原）**：`⌘K` 结果分组含「词条」。

### 1.2 V5.10.1 完整源条款索引（只读归档，上线时以此为起点重写）

| 内容 | 位置 |
| --- | --- |
| 世界观共创馆界面（三栏词条、预告扉页、正典/演绎分层） | `docs/superpowers/specs/v5/08-salon-lore.md` §3.2（L32–48） |
| 四态联动、灰测状态码与白名单控制 | 同上 §4 R2（L69–76） |
| 正典/演绎治理、配图鉴权、乐观锁、全量快照与二期反链门禁 | 同上 §4 R3（L77–95） |
| `lore_universes` / `lore_entries` / `lore_revisions` / `work_lore_links` 表定义 | 同上 §5.3–5.6（L141–212） |
| 权限缓存、边界情况与验收 | 同上 §6–§8（L213–241） |

---

## 2. 实验室其余企划（原「五类实验特活 + pawlkmon go」）

### 2.1 自 V6.0 正文移出的条款（原文摘录）

**`05` §1 V6 变更第 3 条（原）**：
> 活动页与 `/lab` 文学实验室解耦：正赛与活动页专注呈现作品文集本身与极简规则凭证签；复杂实验交互画板（危机合约、交换写作、接龙写作、文学地图、双阵营 BP 对决展板与 `pawlkmon go · 策划中`）统一收编入口至 `08` `/lab` 文学实验室，底层数据底座继续归本模块维护。

**`05` §3.1（原）**：
> 活动页仅呈现作品文集与简明规则/勘误尾注；凡涉及高复杂度实验交互（如危机合约构筑台、文学地图、BP 禁选展板、`pawlkmon go`）在文集副标题中轻链至 `/lab` 文学实验室对应栏目。

**`05` §3.2 策划人编务台（原，被移出部分）**：
> 五维组合校验……规则包与 `bp_tag_pool` 词池工作室、双阵营名册/对战组录入与结算复核台（含 `curator`/`admin` 参赛盲态利益冲突只读锁）……

**`05` §4 R4（原，被移出部分）**：
> - **五维合法组合矩阵 & `rule_snapshots` 服务端独立复算**：保存配置强校合法组合；交稿由服务端按统一 `word_count` 口径独立复算 `mutexGroup`、`requiresIds`、`word_count` 与有限文法递归下降 `scoring_expr`（禁 `eval`/`new Function`，Web Worker 正则探针 `2s` 强杀防 ReDoS）；
> - **双阵营 Tag BP 投票动静分离与揭面一键事务**：`GET /api/events/[slug]/vote-counts`（`s-maxage=3, stale-while-revalidate=10`）+ 显式 `action: 'add' | 'remove'` + 客户端乐观更新 + `action_rate_limits`；揭面短事务带 `WHERE is_settled = 0` 幂等锁同步完成……积分固化……

**`05` §4 R2（原，被移出部分）**：「归入正赛/**对战组**」「严格晚于自动归入外场赛道并**清空 `match_group_id`**」。

**`05` §6 验收（原，被移出部分）**：「服务端独立复算」。

**`02` 设计系统（原）**：
- §3.2 `lab` 分区：「同 `core` 朱砂 + 按特活可选 `02` 传统色双令牌（`--ev-accent` / `--ev-accent-ink >= 5.5:1`）｜同 `core` 窑红 + 夜间传统色双令牌｜实验企划占位卡片、双阵营 `canglv_jiangzi` / `jiangzi_tenghuang` 旗印、制图师海图画板」。
- §6 四仪式动效中的「翻牌（`240ms/位`）」（仅用于阵营总分滚动落定）。

**`00` 总纲（原）**：
- D23：「原 V5 二期插拔的特活重交互画板统一收编至 `/lab`（文学实验室）以『待上线 / 策划中』优雅占位」。
- D30：「多轮阵营分队与 Tag BP 数据底座」100% 继承。
- 附录 C D44：「制图师图法降为 Layer 2（`/lab` 与折叠点阵）」。
- §7：「特活引擎底座 P6a」。

**`01` 平台（原）**：
- §4 R3：`event_participations`「特活互动记录」、`rule_snapshots`「保护历史赛制快照」、`event_match_groups`「对战组」、`event_match_votes`「无记名赞成票」作为活跃表。

**`10` 迁移（原）**：
- 阶段「特活规则与互动表 P6a」；`.xlsx`「规则/盲猜/地图表入 `rule_snapshots` 与 `event_participations`」；`import-bundle.ts --phase=events`（P6a 导 `rule_snapshots` 并最后回填 `events.active_rule_snapshot_id`）；验收「`P3 → P4 → P6a` 零外键死锁」；`site_settings['migration.frozen_phases']` 含 `"events"`。

### 2.2 被移出的五维能力维度（V5.10.1 `05` §4 R4 表格中除「显隐控制」外的全部取值）

| 维度 | 取消的取值 | 对应企划 |
| --- | --- | --- |
| 2. 抽签配对 | `keyword_pool`（线上翻牌抽词）、`derangement_blind_draw`、`cowrite_pairing`、`faction_bp_battle` | 关键词抽签（改线下）、交换写作、接龙/合写配对、BP 对决 / pawlkmon |
| 3. 规则凭证 | `kv_card`、`versioned_traits` | 危机合约词条算分卡、必写 Tag 凭证卡 |
| 4. 阅读形态 | `aquinas_parallel`、`sandbox_tree`、`literary_map`、`cowrite_postscripts` | 交换写作对照、接龙场景树、文学地图、合写后记席 |
| 5. 扩展交互 | `two_stage_prompt_vote`、`guess_connections`、`cowrite_glossary`、`match_approval_vote` | 提案投票、猜作者连线、合写词表、对战组赞成票 |

> 一篇作品多人合写署名（`work_authors` 多行）属于 `04` 核心能力，**不在取消之列**。

### 2.3 V5.10.1 完整源条款索引

| 内容 | 位置 |
| --- | --- |
| 活动微站专属题饰/传统色、父子多轮索引签、原子交互板、单机试玩 | `docs/superpowers/specs/v5/05-events.md` §3.2（L27–30） |
| 双阵营 Tag BP 对决展板（阵营旗印、词池抽屉、对战组陈列块、揭面与翻牌仪式） | 同上 §3.2（L31–35） |
| 策划人编务台：规则包与 BP 词池工作室、阵营名册、对战组录入、结算复核台 | 同上 §3.3（L37–47） |
| 五维正交原子能力池、合法组合矩阵、二期插拔分层 | 同上 §4 R4（L85–108） |
| 版本化规则与 BP 词池快照、净字数口径、安全算分解析器、Web Worker 探针 | 同上 §4 R5（L110–125） |
| 多轮父子挂载、双阵营 Tag BP 对决规则、教练暗牌、无记名赞成票、分档计分 | 同上 §4 R6（L127–155） |
| `event_participations` / `rule_snapshots` / `event_match_groups` / `event_match_votes` 表定义 | 同上 §5.5–5.8（L246–300） |
| 制图师图法（`sandbox_tree` / `guess_connections` / `literary_map` 线型规范） | `docs/superpowers/specs/v5/02-design-system.md` R9 |

---

## 3. 将来激活时的检查清单

1. 先在 `00` 新增决策撤销/修订 `D73` 的对应条目，确定首个上线企划及其依赖维度。
2. 色区：在 `02` `zone-tokens.ts` 注册表新增 `lab` 色区（V6.0 依 `D74` 已收敛为 5 个色区，`/lab` 归 `core`）。
3. 路由：`/lore*` 的 `308` 目标从 `/lab` 改回具体子页；如需灰测预告页，内部路由目录须写作 `app/%5Flore-teaser/`（下划线目录在 App Router 中为不可路由的私有文件夹）。
4. 契约：解除休眠表的「只读不用」标注，补齐 Server Actions、DTO 与 `cacheTag`；`site_settings['lore.mode']` 重新入注册表。
5. 迁移：恢复 `--phase=events`，从本地离线档案补导规则/盲猜/地图表。
6. 安全：盲审 5 类侧信道、参赛管理员利益冲突锁、`voter_user_id` 零泄露等 Layer 0 条款对新玩法逐条复核。
