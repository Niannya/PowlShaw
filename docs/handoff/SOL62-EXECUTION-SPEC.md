# SOL62-EXECUTION-SPEC — 破晓（PowlShaw）V6.0 破防红队、高危收束与终审封板总契约

> **目标执行体**：DSH（DeepSeek Harness）× **`GPT-6.2 Sol`**（第二棒破防红队官 + 高危点穴收束官 + 合并前终审官）
> **上游前置状态**：Phase 0c（V6.0 冻结契约）已在 `main` 完成；每阶段第一棒已由 **`ds4.1flash`** 在同一 `powlshaw-core` 工作树完成全量初版实现（或 P1-V6 增量对齐）、80–120 条堆量常规测试、十二铁律二轮自检与 `pnpm verify` + `pnpm build` 双绿，并产出 `docs/handoff/relay-flash-to-sol.md`。
> **规格唯一真源**：`docs/superpowers/specs/v6/00-master.md` 至 `10-legacy-migration.md`（**V6.0 终审定稿**，含 `D68–D75`）及根目录 `AGENTS.md`；`v6/deferred/lab-deferred.md` 与 `v6/deferred/v6.1-roadmap.md` 明确延后不实施（D73 / D75）。
> **核心使命与省流铁律**：将 **6.2 Sol 的额度 100% 集中在「打穿 Flash 盲区 + 高危核心点穴加固 + 合并前安全终审」**，严禁把昂贵额度浪费在通读机械代码、编写常规样板或大面积机械返工上。

## 0. 全局省流收束状态机（每阶段 5 步，严控 Token 消耗）

每次在 `e:\Tzimtzum\powlshaw-core`（`feat/core` 分支）承接第二棒收束任务（`P1-V6 封板`、`P2`–`P7`），必须严格按以下 5 步执行：

1. **定向冷启动（绝不通读机械代码）**：
   - 运行 `git status --short --branch` 与 `git log -n 3 --oneline` 确认已位于 `feat/core` 且第一棒 Flash 提交已落盘。
   - **只读三样东西起步**：① `docs/handoff/relay-flash-to-sol.md`；② `git diff --stat main...HEAD`；③ 交接单「§1 高危模块精确审查索引」里列出的 3–6 个核心文件及对应 `docs/superpowers/specs/v6/0X-*.md` 安全条款。
   - **禁止无目的地通读**常规 CRUD、种子脚本、CI YAML、迁移格式解析长脚本，除非红队测试暴露了相关缺陷。
2. **Step 1 — 独立「破防红队」测试（10–20 条高密度穿透断言，专打 Flash 盲区）**：
   - **绝不迷信第一棒的绿灯！** 在修改任何业务代码之前，严格依据本文件 §3 各阶段的【Sol 破防红队必打靶点】，独立编写 **10–20 条最刁钻的对抗性测试**，统一存入 **`tests/sol-redteam/<phase>.redteam.test.ts`**（夹具存入 `tests/fixtures/sol-redteam-<phase>.json`）。
   - 运行 `pnpm test tests/sol-redteam/<phase>.redteam.test.ts` 观察哪些靶点打穿了 Flash 的实现，随即执行独立锁死提交：
     `git add tests/sol-redteam/ tests/fixtures/sol-redteam-*.json && git commit -m "test(<phase>): lock sol red-team penetration specs"`，记录哈希 `<SOL_REDTEAM_SHA>`。
3. **Step 2 — 高危点穴收束 vs. 机械返工退回分流（核心省流阀）**：
   - **情况 A（高危安全/并发/SQL/AST/状态机缺陷，涉及 ≤ 3 个核心文件）**：由 6.2 Sol 亲自精准重构或点穴修补，跑通红队测试全绿。若卡壳超过 2 轮，立即调用 `ff-debug` 查根因。
   - **情况 B（大面积常规/机械缺陷，涉及 > 3 个非高危文件，或大批量迁移格式/lint/样板缺失）**：**严禁消耗 6.2 Sol 额度亲自搬砖！** 立即生成 **`docs/handoff/sol-rework-ticket.md`**（逐条写明：`文件路径:行号` + `缺陷现象` + `精确改法` + `验收测试命令`），提交已锁死的红队测试后直接停手，汇报人类「请切回 `ds4.1flash` 执行修改单后再切回 Sol 终审」。
4. **Step 3 — 防放水硬校验 + 全仓双门禁 + 针对性 `ff-review`**：
   - 强制执行 `git diff <SOL_REDTEAM_SHA> -- tests/sol-redteam/ tests/fixtures/sol-redteam-*.json`，输出必须**完全为空**。
   - 依次跑通 **`pnpm verify`** 与 **`pnpm build`** 100% 零报错、零警告通过（含 Windows 临时目录零清理警告）。
   - 加载 **`ff-review`** 对高危 diff 做定向终审（专查 7 件事：写接口漏调 `getSession()`、ULID/时间戳/隔离马甲/`reviewer_user_id` 侧信道泄露、私有出口漏加 `withPrivateNoStore()`、未登记 V6 `cacheTag`/`cache.pending_tags`、外键级联缺失、D73 休眠表/延后维度漏拦、N+1 查询）。
5. **Step 4 — `ff-update` 封板与 `docs/handoff/state-core.md` 跨端交接**：
   - 若存在已清零的 `docs/handoff/sol-rework-ticket.md`，予以删除。
   - 加载 `ff-update` 干净提交：`git commit -m "feat(core): <phase> sol red-team convergence & sign-off"`。
   - 按 `ff66ccff` 规范更新精简版 **`docs/handoff/state-core.md`**（仅写指针：当前阶段、最新 Commit SHA、本阶段就绪的 `packages/db` 表 / `src/server/{queries,actions}` 签名 / `/api/*` 路由清单、本地 `.local-data/local.db` 数据状态、以及供 UI 端 Antigravity 高阶模型直接调用的入口说明），向人类输出简洁封板绿灯汇报。

## 1. 物理目录所有权硬红线

- **允许写入**：`powlshaw-core` 后端与测试领地（`packages/db/**`、`apps/web/src/proxy.ts`、`apps/web/src/server/**`、`apps/web/src/lib/server/**`、`apps/web/src/app/api/**`、`apps/web/scripts/{backup-*,restore-verify,cleanup-expired,import-bundle,verify-migration,db-fk-check,seed-local}.ts`、`tools/legacy-migration/**`、`deploy/**`、`.github/**`、`tests/sol-redteam/**`、`tests/fixtures/sol-redteam-*.json`、`docs/handoff/{state-core.md,sol-rework-ticket.md}`）。
- **绝对禁区**：严禁触碰任何 UI 领地（`(prologue)`/`(editorial)`/`(book)`/`bindery`/`%5Fforbidden`/`components/`/`styles/`/`lib/ui/`/`config/{site-copy,zone-tokens}.ts`/`assets/`/`public/`）；严禁私改冻结契约 `packages/contracts/**`、锁文件 `package.json`/`pnpm-lock.yaml`、`next.config.ts` 与 `phase0-csp.mjs`；严禁写入只读历史目录 `E:\Tzimtzum\通向无地\破晓相关`。

## 2. V6.0 十二条 P0 铁律终审速查清单（核验 Flash 必扫）

| 编号 | 终审一票否决核查点 |
| --- | --- |
| **I-01** | 无 `authInterrupts`、无 `cacheComponents` 冲突段配置（`pnpm build` 全绿）；无权页面统一 `rewrite('/_forbidden', { status: 403 })`（`app/%5Fforbidden/`）；V6 静态 `308` 跳转齐全 |
| **I-02** | `GET /api/internal/cron/events-tick`（非 POST）校验 `CRON_SECRET`；通知清理并入 `POST /api/internal/cleanup-expired` 且受独立 R2 备份验校门闩保护 + `LIMIT 500` 分批 |
| **I-03** | 所有 Server Actions 与写 Route Handlers 均直调 `getSession()` 验库 + 资源级写授权；写/清 `ps_session` 同步维护 `ps_logged_in=1` |
| **I-04** | `getPrologueCachedData()` 内零 `Math.random()`、零总篇数统计，仅缓存完整 `epigraphPool` 与 `audioAssetKey` |
| **I-05** | 发布或 `submitted_sealed` 后 `works.slug` 永久不可变；`/api/media/works/[workRef]/[file]` 拒收隐名/封存 `workId`；媒体文件名全 `<randomUuid>.<ext>`；私有对象签名固定 `response-cache-control=private, no-store` |
| **I-06** | 提问箱仅限登录 `member`；无废弃列 `muted_for_author_ids_json`；发信/抽屉/`/inbox`/RSS 全链路实时 `NOT EXISTS (askbox_mutes)` 且被屏蔽投递仍返 `200` |
| **I-07** | `submitted_sealed` 与盲审后台对参赛 **`admin` 与 `curator`** 一律触发利益冲突锁；`prep → writing` 校验至少 1 名非参赛托管结算人 |
| **I-08** | 共读四入口（章节/插图/气泡/检索）统一双分支 SQL + `reading_books.status <> 'taken_down'`，`concluded_members_readonly` 绝不短路已报名开锁慢读成员 |
| **I-09** | **D73 休眠守卫**：8 张休眠表零读写入口；无 `lore.mode`、无 `/_lore-teaser`、无 `/api/media/lore/*`、无 `doc_type='lore'`；`/lore*` `308 → /lab`、`/lab/*` `404`；`capabilities_config_json` 拒一切延后维度 |
| **I-10** | `event_judges.user_id`、`comments.user_id`、`review_postscripts.user_id`、`reviews.judge_id`、`reviews.reviewer_user_id` 数据库层 `NULLABLE ON DELETE SET NULL`；三张部分唯一索引（`uniq_event_judge`、`uniq_reviews_submission_judge`〔含 `judge_id IS NOT NULL`〕与 `uniq_reviews_submission_vote`）完备；**`reviews.reviewer_user_id` 零对外泄露** |
| **I-11** | `margin_bubbles.target_type` 支持 `'work' \| 'work_chapter' \| 'book_chapter'` |
| **I-12** | `works.needs_search_reindex = 1` + `after()` 分批回写 + `events-tick` 兜底；FTS5 跨句哨兵 `_s_` + 单字/纯符号真实参数化 LIKE SQL 路径与主检索共用 ACL |

## 3. P1 → P7 逐阶段「破防红队靶点」与「高危点穴清单」

### 【P1】50 表底座（含 V6 增量列）、首字节门禁、FTS5、对象存储与加密灾备收束

> **P1-V6 复审闭环重点**：本轮同步核验历史 `sol-rework-ticket.md` 6 项关闭证据（`pnpm build`、上传资源写授权与租约隔离、R2 私有字节缓存、单字 LIKE 真实 SQL 路径、真实加密空库还原、Windows 零清理警告）以及新增的 V6 增量迁移与 D73 清理项，全部通过后删除 `sol-rework-ticket.md` 并正式封板 `state-core.md`。

- **定向精读范围**：`packages/db/src/schema/**` 与 `0003_v6_delta.sql`、`apps/web/src/proxy.ts` & `gate.ts`、`apps/web/src/lib/server/{search-segmenter,search-literal}.ts`、`apps/web/src/server/{uploads,media,storage,backup}/**`。
- **Sol 破防红队必打靶点（14–18 条）**：
  1. 伪造 `x-ps-internal-rewrite` / `x-ps-internal-user`、重放 `> 5s` 过期 HMAC 签名、公网直访 `/_forbidden` 必须返 `404`；
  2. V6 永久 `308` 重定向精准命中（`/archive → /search`、`/archive/print → /bindery/print`、`/events/e1/reviews → /reviews/e1`、`/lore` & `/lore/u1/entry → /lab`），且 `/lab/lore` 绝不误放行、`/api/media/lore/*` 已不存在（`404`）；
  3. `?next=//evil.com` / `/\evil.com` 回退 `/home`；过期/`suspended` 会话双清 `ps_session` & `ps_logged_in`；登录态公开页带 `private, no-store + Vary: Cookie` 且不误挂 `noindex`；Turso 报错时私有路径 Fail-Closed `503`；
  4. FTS5 跨句伪短语因 `_s_` 绝不命中；单字/纯符号（`%`、`_`、`\`）走真实参数化 LIKE 路径且严守 ACL（零 `members_only`/`doc_type='lore'` 泄露）；
  5. 上传目标跨用户越权 presign/commit 必拒；`330s` 租约抢占后旧 `fencing_token` 写回与删 staging 均被原子拦截；R2 私有 GET 签名固定 `response-cache-control=private, no-store`；
  6. `backup-disaster` → 真密文解密 `restore-verify` 在隔离空库空桶校验 50 表（含 V6 增量列与 `uniq_reviews_submission_vote`）、FK、FTS 与媒体 SHA-256 100% 一致；`backup-sovereign` 零 `reviews.reviewer_user_id` 泄露；缺失/损坏备份阻断 `cleanup-expired`。

### 【P2】马甲隔离、PostCSS `ws-` 沙盒、作品 `motif_tag`、四向回链与 D22 收拢收束

- **定向精读范围**：`apps/web/src/lib/server/{workskin-sandbox,html-sanitizer}.ts`、`apps/web/src/server/auth/**`、`apps/web/src/server/queries/{authors,works}/**`、`apps/web/src/server/actions/works/{publish,withdraw,takedown}*`。
- **Sol 破防红队必打靶点（12–16 条）**：
  1. 高危 CSS 逃逸绕过：CSS 注释拆分（`p/*x*/osition: fixed`）、大小写混写 `@IMPORT`、`@Font-Face`、嵌套 `:is(:has(...))`、`[class^="ps-"]`、外部 `url(...)` 探针、`!important` 覆盖 `/heimu` 或 `z-index: 99999`；
  2. HTML 消毒绕过：Tailwind 工具类 `<div class="fixed inset-0 z-50">` 全重写 `ws-*`；非法 `data-*` 与事件属性剥离；
  3. `strictly_isolated` 13 平面渗透扫描 + 个人主页评议专栏绝不暴露 `reviews.judge_id IS NULL` 的自由署名评议；
  4. 文末四向回链与 `D75` 预览/源码门禁/邻篇渗透：`guest` 请求公开作品时，`salonEchoes` 绝不泄露 `members_only` 讨论帖或未揭面隐名真名；盲审作品及未显式开启 `shareCustomCssSource === true` 的已揭面作品（防隔离马甲原始 CSS 注释掉马）其 `rawCustomCssSource` 恒为 `null`，且盲审 `adjacentNavigation` 严格按 `SHA256(event_id + work_id)` 排序（与投稿时间无关）；`GET /api/works/[slug]/preview` 拒收 ULID、对访客严拒 `members_only`/`submitted_sealed`/`draft` 且对未揭面稿件仅返阶段码；
  5. `auth_rate_limits` 跨 IP 撞库不锁管理员；`invite_codes` 20 并发仅 1 成功；`works.version` 并发返 `409`；16m/有互动拒撤 `draft`；D22 转 `members_only` 0 秒全链路收拢（含回链、检索、时钟、V6 `cacheTag`）。

### 【P3】历史迁移核验、`/search` 防差值泄露、空房间候选池、检索与动态 OG 收束

- **定向精读范围**：`verify-migration.ts` 输出报告、`apps/web/src/server/queries/discovery/**`（重点 `exclude_author` 与 `/wander` 候选池）、`apps/web/src/app/api/{search,og,feed,literary-clock}/**`、`apps/web/src/lib/server/anthology-normalizer.ts`、`apps/web/src/server/seo/sitemap*`。
- **Sol 破防红队必打靶点（10–14 条）**：
  1. 核验本地 `local.db` `--phase=works` 两轮迁移幂等报告、高危 PII === 0、8 张 D73 休眠表行数 === 0、第 10 届兼容 `'literary'`；
  2. `/search` `exclude_author` 差值侧信道渗透：对隐名期作品（`is_revealed = 0`）排除某真实作者，绝不能通过结果数差值反推归属；
  3. `GET /api/search` 6+1 分组渗透：无 `lore` 分组；未登录/非本人绝不命中他人私密气泡、`members_only`、未揭面真名、隔离马甲关联或共读剧透章节；
  4. `/wander` 候选池零未揭面/私有作品泄露；`GET /api/og` 私有/封存仅返通用素笺 + `withPrivateNoStore()` + 冷僻字兜底；合订本接口拒输出非 `published` 稿；`/sitemap.xml` 与 `/api/feed/*` 零私有泄露。

### 【P4】正赛状态机、D73 能力拦截、独立评议自由署名隔离、ExcelJS 三轮无损与提问箱收束

- **定向精读范围**：`apps/web/src/server/{actions,queries}/events/**`、`apps/web/src/app/api/internal/cron/events-tick/**`、`apps/web/src/lib/server/xlsx-bridge.ts`、`apps/web/src/server/{actions,queries}/reviews/**`、`apps/web/src/server/actions/askbox/**`。
- **Sol 破防红队必打靶点（14–18 条）**：
  1. 盲审 5 类侧信道全链路抓包：未揭面 DTO 零 `user_id`/ULID/`created_at`/秒级 `initial_submitted_at`；参赛 `admin` 强访他人 `submitted_sealed` 或调揭面返真 `403`；
  2. **D73 能力拦截与 `talkSummaryThreadId` 安全校验**：合法 `talkSummaryThreadId` 正常投射，路径穿越字符或提交任何延后实验维度（`faction_bp_battle`/`kv_card`/`versioned_traits`/`aquinas_parallel`/`match_approval_vote` 等）保存活动必返 `400`；8 张休眠表零写入；
  3. 截稿后 `1ms` 入外场且 `initial_submitted_at` 不可改；`prep → writing` 无非参赛托管结算人拦截；揭面 `after()` + `events-tick` 兜底验证；
  4. **自由署名强隔离与防刷票红队**：任意 `judge_display_name` 写评后，所有公开/成员 DTO、HTML、`.xlsx`、个人主页零 `reviewer_user_id` 泄露且不挂入个人主页；同一账号换 2 个不同 `judge_display_name` 给同一篇投 `pass_vote` 被 `uniq_reviews_submission_vote` 拦截；给本人或隔离马甲投通过票拦截且报错不掉马；重评 `>= 240`/前 25% 与 60–85 摘句准确；
  5. ExcelJS 编务工作簿三轮连续往返字节无损（含 `---`、公式注入字符、`judge_display_name`、软删重写、茶水间帖，`_ps_meta` 零 `user_id`/`reviewer_user_id`）；
  6. 提问箱单日第 4 条 `429`；合写单方 Shadowban 精确可见性与解封即时恢复。

### 【P5】流式 EPUB、四入口双分支防剧透与单调进度收束

- **定向精读范围**：`apps/web/src/lib/server/epub-splitter.ts`、`apps/web/src/server/queries/reading/**`、`apps/web/src/app/api/private/media/books/**`、`apps/web/src/server/actions/bubbles/**`。
- **Sol 破防红队必打靶点（12–15 条）**：
  1. DRM 加密 EPUB 立即阻断；`#fragment` 切章与 URL 编码图片路径正确解析；输出 `<img>` 均含非零 `width`/`height`；重拆章保留既有 `reading_chapters.id` 与历史气泡；
  2. **I-08 四入口双分支防剧透铁律穿透（含 `D75` 整章总批）**：`concluded_members_readonly` 下，已报名且开锁读至第 3 章的慢读成员请求第 4 章正文、插图、段内气泡与整章总批（`paragraph_index = -1`）、`/api/search` 均被阻断，未报名成员可只读；`status = 'taken_down'` 后 4 入口（含整章总批）0 秒阻断；
  3. 乱序离线进度不倒退；长评引用原书 `1001` 字拦截；20 并发气泡回应与轻表态零覆盖；隔离马甲通知 RSS 零主号与 `members_only` 泄露。

### 【P6】讨论室 `NOTES/THREADS` 引用联动、D22 级联与 `/lab` 静态护栏收束

- **定向精读范围**：`apps/web/src/server/{actions,queries}/salon/**`、`apps/web/src/lib/server/anthology-normalizer.ts`、`apps/web/src/proxy.ts`（`/lab*` & `/lore*`）。
- **Sol 破防红队必打靶点（10–12 条）**：
  1. `THREADS` 缺标题返 `400`；发帖 31 分钟后编辑返 `403`；二级回复返 `400`；
  2. 共读章节摘句发 `public` 公开流必拒；未揭面作品禁止公开摘句/泄露真名；
  3. 源作品 D22 下架时，`source_work_id` 摘句帖与 `referenced_work_ids_json` 自动微匣/合订本列表对 `guest` 立即收拢（零标题/slug 泄露）；
  4. 合订本导出接口拒输出 `members_only`/`draft`/`submitted_sealed` 稿件；
  5. **D73 最终封锁复核**：`/lore` & `/lore/any` 均 `308 → /lab`，`/lab/lore` 返 `404`，8 张休眠表全库 0 行写入。

### 【P7】云端真环境四项破坏性终审演练（Sol 主导验收）

- 在第一棒 Flash 完成 `tests/p7-destructive-drills.test.ts` 脚手架与两阶段（`--phase=works` → `--phase=reviews`）全量 816 份历史档案上云导入后，由 6.2 Sol 主导核验与补强四项破坏性真环境演练：
  1. **演练 ①**：过期/封禁 Cookie 降级 `guest`、登录态公开页零跨用户缓存污染、D22 热缓存下架 0 秒撤权；
  2. **演练 ②**：`25 MB`（及 `50 MB`）大体积 EPUB 上传中途强杀 Worker，验证 `330s` 租约回收、`fencing_token` 拦截旧进程延迟写回与 `staged_media_keys_json` 清理；
  3. **演练 ③**：全链路盲审与自由署名隔离渗透扫描（HTML、API、RSS、OG、FTS5、媒体 URL、参赛 `admin`/`curator` 后台只读锁与 `reviews.reviewer_user_id` 零泄露）；
  4. **演练 ④**：从 `powlshaw-backups` 拉取真实 `disaster-YYYYMMDD.tar.zst.age` 与 `cas/*.age` 在全新隔离空库空桶跑通 `restore-verify.ts`（50 表计数、FK、FTS5 与全部媒体 SHA-256 100% 一致）+ 断网续跑、Turso PITR 回滚与 `migration-r2-delta-*.jsonl` 孤儿清理。
