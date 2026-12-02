# SOL62-EXECUTION-SPEC — 破晓（PowlShaw）V5.10.1 破防红队、高危收束与终审封板总契约

> **目标执行体**：DSH（DeepSeek Harness）× **`GPT-6.2 Sol`**（第二棒破防红队官 + 高危点穴收束官 + 合并前终审官）
> **上游前置状态**：Phase 0 已完成；每阶段第一棒已由 **`ds4.1flash`** 在同一 `powlshaw-core` 工作树完成全量初版实现、80–120 条堆量常规测试、十二铁律二轮自检与 `pnpm verify` 基础绿灯，并产出 `docs/handoff/relay-flash-to-sol.md`。
> **核心使命与省流铁律**：将 **6.2 Sol 的额度 100% 集中在「打穿 Flash 盲区 + 高危核心点穴加固 + 合并前安全终审」**，严禁把昂贵额度浪费在通读机械代码、编写常规样板或大面积机械返工上（目标节省原方案 75%–80% Sol 额度）。

## 0. 全局省流收束状态机（每阶段 5 步，严控 Token 消耗）

每次在 `e:\Tzimtzum\powlshaw-core`（`feat/core` 分支）承接第二棒收束任务（`P1`–`P7`），必须严格按以下 5 步执行：

1. **定向冷启动（绝不通读机械代码）**：
   - 运行 `git status --short --branch` 与 `git log -n 3 --oneline` 确认已位于 `feat/core` 且第一棒 Flash 提交已落盘。
   - **只读三样东西起步**：① `docs/handoff/relay-flash-to-sol.md`；② `git diff --stat main...HEAD`；③ 交接单「§1 高危模块精确审查索引」里列出的 3–6 个核心文件及对应规格 `0X-*.md` 安全条款。
   - **禁止无目的地通读** Flash 已跑通单测的常规 CRUD、种子脚本、CI YAML、迁移格式解析长脚本，除非红队测试暴露了相关缺陷。
2. **Step 1 — 独立「破防红队」测试（10–20 条高密度穿透断言，专打 Flash 盲区）**：
   - **绝不迷信第一棒的绿灯！** Flash 编写的测试往往与其实现共享同一理解偏差。
   - 在修改任何业务代码之前，严格依据本文件 §3 各阶段的【Sol 破防红队必打靶点】，独立编写 **10–20 条最刁钻的对抗性测试**，统一存入专属目录 **`tests/sol-redteam/<phase>.redteam.test.ts`**（夹具存入 `tests/fixtures/sol-redteam-<phase>.json`）。
   - 运行 `pnpm test tests/sol-redteam/<phase>.redteam.test.ts` 观察哪些靶点打穿了 Flash 的实现，随即执行独立锁死提交：
     `git add tests/sol-redteam/ tests/fixtures/sol-redteam-*.json && git commit -m "test(<phase>): lock sol red-team penetration specs"`，记录哈希 `<SOL_REDTEAM_SHA>`。
3. **Step 2 — 高危点穴收束 vs. 机械返工退回分流（核心省流阀）**：
   - **情况 A（高危安全/并发/SQL/AST/状态机缺陷，涉及 ≤ 3 个核心文件）**：由 6.2 Sol 亲自精准重构或点穴修补，跑通红队测试全绿。若卡壳超过 2 轮，立即调用 `ff-debug` 查根因。
   - **情况 B（大面积常规/机械缺陷，涉及 > 3 个非高危文件，或大批量迁移格式/lint/样板缺失）**：**严禁消耗 6.2 Sol 额度亲自搬砖！** 立即生成 **`docs/handoff/sol-rework-ticket.md`**（逐条写明：`文件路径:行号` + `缺陷现象` + `精确改法` + `验收测试命令`），提交已锁死的红队测试后直接停手，汇报人类「请切回 `ds4.1flash` 执行修改单后再切回 Sol 终审」。
4. **Step 3 — 防放水硬校验 + 全仓门禁 + 针对性 `ff-review`**：
   - 强制执行 `git diff <SOL_REDTEAM_SHA> -- tests/sol-redteam/ tests/fixtures/sol-redteam-*.json`，输出必须**完全为空**。
   - 运行全仓门禁 **`pnpm verify`** 100% 零报错、零警告通过。
   - 加载 **`ff-review`** 对高危 diff 做定向终审（专查 6 件事：写接口漏调 `getSession()`、ULID/时间戳/孤立马甲侧信道泄露、私有出口漏加 `withPrivateNoStore()`、未登记 `cacheTag`/`cache.pending_tags`、外键级联缺失、N+1 查询）。
5. **Step 4 — `ff-update` 封板与 `docs/handoff/state-core.md` 跨端交接**：
   - 若存在已清零的 `docs/handoff/sol-rework-ticket.md`，予以删除。
   - 加载 `ff-update` 干净提交：`git commit -m "feat(core): <phase> sol red-team convergence & sign-off"`。
   - 按 `ff66ccff` 规范更新精简版 **`docs/handoff/state-core.md`**（仅写指针：当前阶段、最新 Commit SHA、本阶段就绪的 `packages/db` 表 / `src/server/{queries,actions}` 签名 / `/api/*` 路由清单、本地 `.local-data/local.db` 数据状态、以及供 UI 端 Carbon 直接调用的入口说明），向人类输出简洁封板绿灯汇报。

## 1. 物理目录所有权硬红线

- **允许写入**：`powlshaw-core` 后端与测试领地（`packages/db/**`、`apps/web/src/proxy.ts`、`apps/web/src/server/**`、`apps/web/src/lib/server/**`、`apps/web/src/app/api/**`、`apps/web/scripts/{backup-*,restore-verify,cleanup-expired,import-bundle,verify-migration,db-fk-check,seed-local}.ts`、`tools/legacy-migration/**`、`tests/sol-redteam/**`、`tests/fixtures/sol-redteam-*.json`、`docs/handoff/{state-core.md,sol-rework-ticket.md}`）。
- **绝对禁区**：严禁触碰任何 UI 领地（`(prologue)`/`(editorial)`/`(book)`/`components/`/`styles/`/`lib/ui/`/`site-copy.ts`/`assets/`/`public/`）；严禁私改冻结契约 `packages/contracts/**`、锁文件 `package.json`/`pnpm-lock.yaml` 与 `next.config.ts`；严禁写入只读历史目录 `E:\Tzimtzum\通向无地\破晓相关`。

## 2. V5.10.1 十二条 P0 铁律终审速查清单（核验 Flash 必扫）

| 编号 | 终审一票否决核查点 |
| --- | --- |
| **I-01** | 无 `authInterrupts`；无权页面统一由 `src/proxy.ts` 首字节 `rewrite('/_forbidden', { status: 403 })` |
| **I-02** | `GET /api/internal/cron/events-tick`（非 POST）校验 `CRON_SECRET`；通知清理并入 `POST /api/internal/cleanup-expired` 且受当日备份门闩保护 + `LIMIT 500` 分批 |
| **I-03** | 所有 Server Actions 与写 Route Handlers 均直调 `getSession()` 验库（绝不信任 `x-ps-internal-user`）；写/清 `ps_session` 同步维护 `ps_logged_in=1` |
| **I-04** | `getPrologueCachedData()` 内零 `Math.random()`，仅缓存完整 `epigraphPool` 与公开馆藏数 |
| **I-05** | 发布或 `submitted_sealed` 后 `works.slug` 永久不可变；`/api/media/works/[workRef]/[file]` 拒收隐名/封存 `workId`；媒体文件名全为纯随机 `<randomUuid>.<ext>` |
| **I-06** | 提问箱仅限登录 `member`；无废弃列 `muted_for_author_ids_json`；发信/抽屉/`/inbox`/RSS 全链路实时 `NOT EXISTS (askbox_mutes)` 且被屏蔽投递仍返 `200` |
| **I-07** | `submitted_sealed` 与盲审后台对参赛/名册/教练的 **`admin` 与 `curator`** 一律触发利益冲突锁；`prep → writing` 校验至少 1 名非参赛托管结算人 |
| **I-08** | 共读四入口（章节/插图/气泡/检索）统一双分支 SQL + `reading_books.status <> 'taken_down'`，`concluded_members_readonly` 绝不短路已报名开锁慢读成员 |
| **I-09** | `lore.mode` 仅 `'hidden' \| 'teaser_gray_test' \| 'public_open'`；灰测 `/lore` 返 `200 + noindex + withPrivateNoStore()`，深层词条与配图返真 `403` |
| **I-10** | `event_judges.user_id`、`comments.user_id`、`review_postscripts.user_id` 数据库层 `NULLABLE ON DELETE SET NULL`；`uniq_event_judge` 为 `WHERE user_id IS NOT NULL` 部分唯一索引 |
| **I-11** | `margin_bubbles.target_type` 支持 `'work' \| 'work_chapter' \| 'book_chapter'` |
| **I-12** | `works.needs_search_reindex = 1` + `after()` 分批回写 + `events-tick` 兜底重试；FTS5 Bigram 跨句哨兵统一 `_s_` |

## 3. P1 → P7 逐阶段「破防红队靶点」与「高危点穴清单」

### 【P1】50 表底座、首字节门禁、FTS5、对象存储与灾备收束

- **定向精读范围（跳过种子脚本、`/api/health`、CI YAML 细节）**：`packages/db/src/schema/**`（重点外键与索引）、`apps/web/src/proxy.ts`、`apps/web/src/lib/server/search-segmenter.ts`、`apps/web/src/server/storage/**`、`apps/web/src/app/api/internal/cleanup-expired/**`、`apps/web/scripts/{backup-disaster,restore-verify}.ts`。
- **Sol 破防红队必打靶点（12–16 条）**：
  1. 伪造 `x-ps-internal-rewrite` / `x-ps-internal-user`、重放 `> 5s` 过期 HMAC 签名、公网直访 `/_forbidden` 与 `/_lore-teaser` 必须返 `404`；
  2. `?next=//evil.com`、`?next=/\evil.com` 开放重定向必须回退 `/home`；过期或 `suspended` 会话必须同时清除 `ps_session` 与 `ps_logged_in`；登录态访问公开页带 `private, no-store + Vary: Cookie` 且不误挂 `X-Robots-Tag: noindex`；Turso 连接报错时私有路径 Fail-Closed 返 `503`；
  3. FTS5 跨句伪短语（如 `「……帕。尔克蒙……」`）因 `_s_` 绝不命中 `"帕尔 尔克 克蒙"`；单字 `%` / `_` 通配符注入不越权扫全表；
  4. `upload_jobs` `330s` 租约过期被新 Worker 抢占后，旧 Worker 携带过期 `fencing_token` 写回必须被原子拒绝；SVG 伪装 `image/png` 魔数拦截与 ZIP 膨胀炸弹阻断；
  5. `cleanup-expired` 在当日备份清单缺失或为 0 字节时必须拒绝删除任何数据；
  6. 实跑空库空桶 `backup-disaster` → `restore-verify` 校验 50 表计数、FK 与全部媒体 SHA-256 100% 一致。

### 【P2】马甲隔离、PostCSS `ws-` 沙盒、乐观锁与 D22 收拢收束

- **定向精读范围（跳过常规 CRUD、`.docx` 常规映射、点格子/种子）**：`apps/web/src/lib/server/{workskin-sandbox,html-sanitizer}.ts`、`apps/web/src/server/auth/**`、`apps/web/src/server/queries/authors/**`、`apps/web/src/server/actions/works/{publish,withdraw,takedown}*`。
- **Sol 破防红队必打靶点（12–16 条）**：
  1. 高危 CSS 逃逸绕过：CSS 注释拆分关键字（`p/*x*/osition: fixed`）、大小写混写 `@IMPORT` / `@Font-Face`、嵌套 `:is(:has(...))`、属性选择器 `[class^="ps-"]`、外部 `cursor: url(https://evil.com/p)` / `background: url(...)` 探针、试图用 `!important` 覆盖 `/heimu` 或顶栏 `z-index: 99999`；
  2. HTML 消毒绕过：注入 Tailwind 工具类 `<div class="fixed inset-0 z-50 bg-black">` 必须全部重写为 `ws-*`；非法 `data-*` 与事件属性剥离；
  3. `strictly_isolated` 13 平面渗透扫描：主号书房、主号 RSS、账号通知 RSS、作品详情 JSON、评论 `(作者)` 徽标、未授权 `author-ownership` 接口零字节泄露关联；
  4. `auth_rate_limits` 撞库单用户名跨 IP 绝不锁死真实管理员；`invite_codes` 20 并发抢注仅 1 成功；`works.version` 并发提交必返 `409`；16 分钟或有 1 条互动作品拒撤 `draft`；
  5. D22 转 `members_only` 后 0 秒生效（章节、`search_documents` 含 `related_work_id`、`clock.excluded_work_ids`、`cache.pending_tags` 全同步）。

### 【P3】历史迁移核验、防差值泄露归档、全局检索与动态 OG 收束

- **定向精读范围（跳过 816 份文件格式解析细节，仅审校验报告）**：`verify-migration.ts` 输出报告、`apps/web/src/server/queries/discovery/**`（重点 `exclude_author`）、`apps/web/src/app/api/search/**`、`apps/web/src/app/api/og/**`、`apps/web/src/app/api/feed/**`、`apps/web/src/server/seo/sitemap*`。
- **Sol 破防红队必打靶点（10–14 条）**：
  1. 核验本地 `local.db` 两轮迁移幂等报告与高危 PII（QQ/手机号）扫描命中数 `=== 0`；
  2. `exclude_author` 差值侧信道渗透：对隐名期作品（`is_revealed = 0`）执行排除某真实作者查询，绝不能通过结果集数量差反推出隐名作者；
  3. `GET /api/search` 7+1 分组渗透：未登录或非本人绝不命中他人私密气泡、`members_only`、未揭面真名、隔离马甲关联或共读超前剧透章节；
  4. `GET /api/og` 私有/封存/灰测作品必须仅输出通用素笺（零标题/笔名泄露）+ `withPrivateNoStore()`；生僻字标题动态注入字体分片无缺字；
  5. `/sitemap.xml` 与 `/api/feed/*` 零私有 URL、零未揭面真名、零隔离关联泄露。

### 【P4】正赛状态机、盲审零侧信道、ExcelJS 三轮无损与提问箱收束

- **定向精读范围（跳过 84 份历史表格解析与常规评议 CRUD）**：`apps/web/src/server/{actions,queries}/events/**`、`apps/web/src/app/api/internal/cron/events-tick/**`、`apps/web/src/lib/server/xlsx-bridge.ts`、`apps/web/src/server/actions/reviews/**`、`apps/web/src/server/actions/askbox/**`。
- **Sol 破防红队必打靶点（14–18 条）**：
  1. 盲审 5 类侧信道全链路抓包渗透：未揭面 DTO 零 `user_id`、零 ULID 媒体 URL、零 `created_at`/秒级 `initial_submitted_at`；参赛/在名册/任教练的 **`admin`** 强行请求他人 `submitted_sealed` 稿件或调用揭面接口必须返真 `403`；
  2. 截稿后 `1ms` 自动入外场且 `initial_submitted_at` 不可二次篡改；`prep → writing` 无非参赛托管结算人时必须拦截；揭面后 `needs_search_reindex` 与 `after()` 回写 + `events-tick` 兜底重试验证；
  3. ExcelJS 编务工作簿三轮连续「导出 → 导入 → 再导出」字节无损断言：同时包含正文 `---`、`=SUM(1,2)`、`+cmd`、`-1+1`、`@HYPERLINK`、`\t=1`、` =1`、跨篇引述、软删后重写主评与茶水间帖，单引号绝不累加、正文绝不截断、`_ps_meta` 零 `user_id`；
  4. 评委给本人及名下 `strictly_isolated` 马甲投通过票拦截且报错文案不泄露马甲归属；
  5. 提问箱单日第 4 条返 `429`；合写作品仅作者 A 拉黑某用户时，投递返 `200`，作者 A 抽屉/信箱/RSS 实时不可见、作者 B 仍可见，解封后即时恢复。

### 【P5】流式 EPUB、四入口双分支防剧透与单调进度收束

- **定向精读范围（跳过信箱/抽屉/常规书评 CRUD）**：`apps/web/src/lib/server/epub-splitter.ts`、`apps/web/src/server/queries/reading/**`、`apps/web/src/app/api/private/media/books/**`、`apps/web/src/server/actions/bubbles/**`。
- **Sol 破防红队必打靶点（12–15 条）**：
  1. DRM 加密 EPUB（含 `META-INF/encryption.xml`）立即阻断；单文件 `#fragment` 切章与 URL 编码图片路径正确解析；所有输出 `<img>` 均含非零整数 `width`/`height`；重拆章后既有 `reading_chapters.id` 与历史气泡 100% 保留；
  2. **I-08 四入口双分支防剧透铁律穿透测试**：在结营态 `concluded_members_readonly` 下，已报名且开锁读到第 3 章的慢读成员请求第 4 章正文、第 4 章插图、第 4 章气泡、`GET /api/search` 均必须被严密阻断，而未报名成员可只读；`status = 'taken_down'` 后 4 入口 0 秒全阻断；
  3. 离线乱序进度回放（先报第 5 章、延迟收到旧标签页第 2 章）服务端保持第 5 章绝不倒退；
  4. 长评引用原书 `1001` 字拦截；20 并发气泡回应与轻表态零丢失覆盖；隔离马甲通知 RSS 零主号与 `members_only` 泄露。

### 【P6a】五维特活引擎、BP 跨轮继承与无记名投票收束

- **定向精读范围（跳过历年特活导入与常规词池 CRUD）**：`apps/web/src/server/actions/events/{capabilities,rule-snapshots,bp-match,votes,settle}*`、`apps/web/src/app/api/events/[slug]/vote-counts/**`。
- **Sol 破防红队必打靶点（10–14 条）**：
  1. 五维非法组合 `400` 拦截（如开 `faction_bp_battle` 缺 `bp_tag_pool`/`stage_anonymous`/`match_approval_vote`）与旧撞色对拒绝；
  2. 客户端篡改字数或算分交稿拦截；`evaluateScoringExpr` 注入 `process.exit()` / 原型链攻击拦截；
  3. `bp_tag_pool` Ban 词回池跨父子轮次继承准确性；主教练超限突袭交稿拦截；未揭面期零 `faction_key`/`is_coach_ambush`/`voter_user_id` 泄露；
  4. 并发双击翻牌结算幂等不重复加分；`/vote-counts` 对访客将 D22 下架稿替换为脱敏占位行。

### 【P6b】讨论室摘句联动、世界观三态与防循环双链收束

- **定向精读范围（跳过常规 CRUD 与合订本常规拉取）**：`apps/web/src/server/actions/salon/**`、`apps/web/src/server/{queries,actions}/lore/**`、`apps/web/src/lib/server/anthology-normalizer.ts`。
- **Sol 破防红队必打靶点（10–12 条）**：
  1. `teaser_gray_test` 非白名单穿透 `/lore/:universe/**` 深层词条与 `/api/media/lore/**` 返真 `403`，`/lore` 入口返 `200 + noindex`；`archived_readonly` 拒普通成员写入；
  2. `/salon` 发帖 31 分钟后编辑返 `403`；共读章节摘句发 `public` 公开流必拒；源作品 D22 下架时摘句帖 O(1) 级联降级；
  3. `/lore` `curators_only` 拒普通 `member`；并发编辑 `version` 必返 `409`；第 31 次修改精确裁剪且回滚无损；双向循环链接 `A ↔ B` 解析单层止步不死锁；
  4. 合订本接口拒输出 `members_only`/`draft`/`submitted_sealed` 稿件。

### 【P7】云端真环境四项破坏性终审演练（Sol 主导验收）

- 在第一棒 Flash 完成 `tests/p7-destructive-drills.test.ts` 脚手架与全量 816 份历史档案上云导入后，由 6.2 Sol 主导核验与补强四项破坏性真环境演练：
  1. **演练 ①**：过期/封禁 Cookie 降级 `guest`、登录态公开页零跨用户缓存污染、D22 热缓存下架 0 秒撤权；
  2. **演练 ②**：`25 MB`（及 `50 MB`）大体积 EPUB 上传中途强杀 Worker，验证 `330s` 租约回收、`fencing_token` 拦截旧进程延迟写回与 `staged_media_keys_json` 清理；
  3. **演练 ③**：全链路盲审渗透扫描（HTML、API、RSS、OG、FTS5、媒体 URL、参赛 `admin`/`curator` 后台只读锁零泄露）；
  4. **演练 ④**：从 `powlshaw-backups` 拉取真实 `disaster-YYYYMMDD.tar.zst.age` 与 `cas/*.age` 在全新隔离空库空桶跑通 `restore-verify.ts`（50 表计数、FK、FTS5 与全部媒体 SHA-256 100% 一致）+ 演练一次断网续跑、Turso PITR 回滚与 `migration-r2-delta-*.jsonl` 孤儿清理。
