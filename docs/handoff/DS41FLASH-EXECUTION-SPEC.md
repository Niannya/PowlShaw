# DS41FLASH-EXECUTION-SPEC — 破晓（PowlShaw）V5.10.1 后端全量初建、堆量测试与二轮自检总契约

> **目标执行体**：DSH（DeepSeek Harness）× **`ds4.1flash`**（第一棒主力施工官） **上游前置状态**：Phase 0（`0a` 主仓清基/锁全量依赖/50 表契约初稿/四大资产 CLI + `0b` 契约终审冻结/`site-copy.ts`/三路由组壳 + `v5.10.1-phase0` 双工作树切分）**已全部完成**。本契约直接从 **P1 至 P7** 执行。 **规格唯一真源**：`docs/superpowers/specs/v5/00-master.md` 至 `10-legacy-migration.md`（V5.10.1 终审冻结版；冲突以 `00-master.md` 为准）及仓库根目录 `AGENTS.md`。 **核心定位**：利用充裕 Token 预算执行「原子微任务拆解 + 强约束全量初建 + 80–120 条穷举式测试网 + 十二铁律二轮自检」，将每一阶段推进至 85%–90%+ 编译与常规测试全绿状态，并输出精确索引交接单 `docs/handoff/relay-flash-to-sol.md`，交由第二棒 `GPT-6.2 Sol` 执行破防红队与高危收束。

## 0. 全局执行状态机与「以量换质」5 步纪律（每阶段强制遵循）

每次承接一个阶段任务（`P1`、`P2`、`P3`、`P4`、`P5`、`P6a`、`P6b`、`P7`）或承接 6.2 Sol 退回的机械返工单，必须严格按以下 5 步执行，禁止跳步：

1. **现场核验、返工优先检查与真源精读**：

   * 运行 `git status --short --branch` 与 `git log -n 3 --oneline`，确认位于 **`e:\Tzimtzum\powlshaw-core`** 的 **`feat/core`** 分支，且已通过 `git rebase main` 同步最新主线。

   * 若人类指令要求执行 **`docs/handoff/sol-rework-ticket.md`**，则直接跳至本文件 §5【Sol 退回修改单快速返工协议】精准执行，不重跑整阶段。

   * 完整阅读根目录 `AGENTS.md`、本阶段关联的 `docs/superpowers/specs/v5/0X-*.md` 原文（尤其是 `§4 交互与业务规则`、`§5 数据`、`§6 权限缓存`、`§8 验收标准`）以及 `packages/contracts/src/` 当前全部导出类型与纯函数。

   * 涉及 Next.js 16.4 App Router、Route Handlers、`proxy.ts`、`after()`、`revalidateTag`/`updateTag` 或 `'use cache'` 时，先查阅 `apps/web/node_modules/next/dist/docs/` 对应内部文档。

2. **原子化微任务拆解（严禁一口气改十几个文件）**：

   * 激活 `ff-develop` 技能，将本阶段施工详单按单向依赖拆解为 **6–12 个小颗粒微任务**（每个微任务严格限定 1–3 个业务文件 + 对应单测文件），写入 `docs/handoff/tasks-flash-<phase>.md`。

   * **每完成 1 个微任务，必须立刻运行对应 `pnpm test <target>` 与 `pnpm typecheck` 确认绿灯**，再推进下一个微任务。禁止把所有代码一次性写完再统一排错。

   * 若某单测连续修复 2 轮未收敛，立即切换 `ff-debug` 打印最小复现输入输出定位根因；涉及大批量分词、EPUB 拆章或 816 份文件清洗吞吐时加载 `ff-perf`。

3. **穷举式堆量测试网（80–120 条用例/阶段，以量筛错）**：

   * 严禁只写 3–5 条走过场单测！每个阶段必须编写结构化测试夹具 **`tests/fixtures/flash-<phase>-*.json`** 与测试套件 **`tests/flash-<phase>-*.test.ts`**，覆盖：正常路径、边界值（空串/超长/并发/超时/临界毫秒）、畸形输入、权限矩阵（guest/member/curator/admin/参赛 admin）、外键违规正反断言。

   * **严禁写任何 `TODO`、`@ts-ignore`、`as any` 或空壳函数敷衍交差**；若发现 `packages/contracts/` 确实缺漏字段，立即暂停并在汇报中向人类提出在 `main` 补齐。

4. **强制「Flash 二轮自检」与全仓门禁**：

   * 当本阶段所有微任务完成后，必须运行全仓门禁 **`pnpm verify`**（`format:check` + `lint` + `typecheck` + `test` + `db:fk-check`），100% 零报错、零警告通过。

   * **在提交前，强制执行一轮独立自审**：逐条对照本文件 §2 的 12 条 P0 铁律（I-01 \~ I-12）与当期规格 §8 逐项核查自己刚写的代码（特别是 SQL 条件、Cookie 清理、响应头、`getSession()` 调用点、不可变 `slug`、可空外键），发现违背立刻就地修掉并重跑 `pnpm verify`。

5. **干净中转提交与精确索引交接单 `docs/handoff/relay-flash-to-sol.md`**：

   * 确认无临时调试文件、无硬编码密钥后执行干净提交：`git commit -m "feat(core): <phase> flash full build, exhaustive tests & self-audit"`。

   * 严格按本文件 §4 的固定格式生成/覆写 **`docs/handoff/relay-flash-to-sol.md`**（必须标注高危模块的精确文件路径与核心函数行号范围，方便 6.2 Sol 直接点穴审查，不浪费 Sol 上下文读取机械代码），并向人类输出简洁汇报。

## 1. 物理目录所有权硬红线（违反即阻断）

### 1.1 `powlshaw-core` 允许写入路径

* `packages/db/**`（50 表 Drizzle Schema、连接工厂、迁移、FTS5 辅助、种子脚本）

* `apps/web/src/proxy.ts`

* `apps/web/src/server/**`（`db/`、`storage/`、`auth/`、`queries/`、`actions/`、`cache/`、`seo/`）

* `apps/web/src/lib/server/**`（`workskin-sandbox.ts`、`html-sanitizer.ts`、`search-segmenter.ts`、`xlsx-bridge.ts`、`epub-splitter.ts`、`docx-importer.ts`、`anthology-normalizer.ts` 等）

* `apps/web/src/app/api/**`（全部 Route Handlers）

* `apps/web/scripts/{backup-disaster.ts,backup-sovereign.ts,restore-verify.ts,cleanup-expired.ts,import-bundle.ts,verify-migration.ts,db-fk-check.ts,seed-local.ts}`

* `tools/legacy-migration/**`（816 份历史档案只读扫描、清洗、打包 CLI，不进入线上部署包）

* `tests/fixtures/flash-*.json` 与 `tests/flash-*.test.ts`（以及 P7 的 `tests/p7-destructive-drills.test.ts` 脚手架）

* `deploy/chengdu-cold-backup/**` 与 `.github/workflows/{ci.yml,disaster-backup.yml}`

* `docs/handoff/{tasks-flash-*.md,relay-flash-to-sol.md}`

### 1.2 绝对禁区（严禁创建、修改、格式化或删除）

* **严禁触碰 6.2 Sol 专属破防红队资产**：`tests/sol-redteam/**` 与 `tests/fixtures/sol-redteam-*.json`（永远只读！若返工单要求修通红队测试，只能改业务代码，绝对禁止改红队断言）。

* **严禁触碰 UI 领地**：`apps/web/src/app/(prologue)/**`、`apps/web/src/app/(editorial)/**`、`apps/web/src/app/(book)/**`、`apps/web/src/app/{layout.tsx,not-found.tsx,error.tsx,forbidden.tsx,robots.ts,sitemap.ts,_forbidden/**,_lore-teaser/**}`、`apps/web/src/components/**`、`apps/web/src/styles/**`、`apps/web/src/lib/ui/**`、`apps/web/src/config/site-copy.ts`、`apps/web/assets/**`、`apps/web/public/**`、`apps/web/scripts/{build-fonts.mjs,etching-process.mjs,build-paper-grain.mjs}`。

* **严禁私改冻结契约与锁文件**：`packages/contracts/**`、根与子包 `package.json`、`pnpm-lock.yaml`、`apps/web/next.config.ts` 只读。

* **严禁污染历史源目录**：`E:\Tzimtzum\通向无地\破晓相关` 100% 只读（严禁写临时文件、解压落盘或改名）。

* **严禁越权更新 `docs/handoff/state-core.md`**：该跨端最终指针仅由第二棒 `6.2 Sol` 终审封板后更新，避免 Carbon 误读未终审的半成品状态。

## 2. V5.10.1 十二条 P0 铁律与防歪代码/SQL 模板（写前必查、交前必审）

为确保第一棒产出的代码骨架天然贴合规范、避免第二棒推倒重写，写代码时必须逐字对齐以下 12 条硬约束：

| 编号 | 严禁出现的错误写法（旧版陷阱） | 必须落地的唯一正确模板 / 约束 | 
| ----- | ----- | ----- | 
| **I-01** | `next@16.3.x` 或配置 `experimental.authInterrupts: true` | 锁定 `next@^16.4.5`、`react@^19.3.0`；`cacheComponents: true`；无权页面统一在 `src/proxy.ts` 首字节 `NextResponse.rewrite(new URL('/_forbidden', req.url), { status: 403, headers })` | 
| **I-02** | `POST /api/internal/cron/events-tick` 或独立 `cleanup-notifications` | Vercel Cron 仅发 `GET`：实现 **`GET /api/internal/cron/events-tick`**（校验 `Authorization: Bearer ${CRON_SECRET}`）；通知清理并入 **`POST /api/internal/cleanup-expired`**（先验当日备份清单存在且非零，再按 `LIMIT 500` 分批清：已读 `>180d`、单用户已读 `>1000` 条最旧部分、未读 `>365d`） | 
| **I-03** | 在 Server Action 或写 Route Handler 中信任 `x-ps-internal-user` 头 | `x-ps-internal-user` 仅限 `<Suspense>` 动态只读渲染验签复用；**所有 Server Actions 与写 Route Handlers 必须直调 `getSession()` 查库验活**；写入或清除 `ps_session` 时必须同步设置/清除非 HttpOnly 标志 Cookie `ps_logged_in=1`（清除双发 `Max-Age=0`） | 
| **I-04** | 在门廊 `'use cache'` 查询内调用 `Math.random()` 抽句 | `getPrologueCachedData()`（`'use cache'` + `cacheTag('prologue', 'site-copy:prologue')`）仅返回完整 `epigraphPool: string[]` 与 `publishedWorkCount: number`，随机抽句留给前端 | 
| **I-05** | 对外媒体路由用 `[workId]`、文件名用含时间戳的 `<ulid>.<ext>` 或建 `public_media_token` 列 | 首次发布或交稿封存（`submitted_sealed`）后 **`works.slug` 永久不可变**；`/api/media/works/[workRef]/[file]` 与 `/api/private/work-state/[slug]` 仅接受不可变 `works.slug`（隐名/封存期传 `workId` 返 `404`/`403`）；`media_assets.file_name` 与 R2 键统一用 **`<crypto.randomUUID()>.<ext>`** | 
| **I-06** | 提问箱允许未登录访客投递，或在 `askbox_items` 建废弃列 `muted_for_author_ids_json` | 仅限登录有效 `member` 投递（`sender_user_id NOT NULL`）；**严禁建 `muted_for_author_ids_json` 列**；发信、作者抽屉、`/inbox`、RSS 统一实时过滤：`NOT EXISTS (SELECT 1 FROM askbox_mutes m WHERE m.author_user_id = :viewerUserId AND m.muted_user_id = askbox_items.sender_user_id)`（被屏蔽者投递仍返 HTTP `200`） | 
| **I-07** | `submitted_sealed` 封存稿对所有 `admin` 放行 | `submitted_sealed` 截稿前仅放行关联作者与**非参赛、非名册、非教练的 `admin`**；参赛 `curator` 与参赛 `admin` 未揭面期一律触发利益冲突锁（真 `403` 或盲态只读）；`prep → writing` 前强制校验至少 1 名非参赛托管结算人 | 
| **I-08** | 共读 SQL 用 `concluded_members_readonly` 短路慢读成员，或查不存在的 `reading_books.taken_down` 列 | 列名为 `reading_books.status <> 'taken_down'`；章节页、插图、气泡、全站检索四处**原封不动复用同一双分支 SQL**：`book.status <> 'taken_down' AND ((enrollment.user_id IS NULL AND book.access_mode = 'concluded_members_readonly') OR (enrollment.user_id IS NOT NULL AND (enrollment.spoiler_lock_enabled = 0 OR chapter_index <= enrollment.last_chapter_index)))` | 
| **I-09** | `lore.mode` 枚举不一致或灰测 `/lore` 入口返 `403` | `site_settings['lore.mode']` 固定 `'hidden' | 'teaser_gray_test' | 'public_open'`；`teaser_gray_test` 下非白名单访问 `/lore` 入口 rewrite 至 `/_lore-teaser` 返 **HTTP `200` + `noindex` + `withPrivateNoStore()`**，访问 `/lore/:universe/**` 深层词条与 `/api/media/lore/**` 返**真 HTTP `403`** | 
| **I-10** | `event_judges.user_id`、`comments.user_id`、`review_postscripts.user_id` 设为 `NOT NULL` | 三列数据库层必须为 **`NULLABLE FK → users.id ON DELETE SET NULL`**（在线写接口在 Zod/业务层强校验非空）；`uniq_event_judge` 必须为部分唯一索引 `CREATE UNIQUE INDEX uniq_event_judge ON event_judges(event_id, user_id) WHERE user_id IS NOT NULL` | 
| **I-11** | `margin_bubbles.target_type` 仅支持 `'work' | 'book_chapter'` | 必须支持 **`'work' | 'work_chapter' | 'book_chapter'`**，消除多章原创作品段落索引碰撞 | 
| **I-12** | 揭面依赖不存在的检索队列表；FTS5 用标点作跨句分隔 | `works` 含 `needs_search_reindex INTEGER NOT NULL DEFAULT 0`；揭面事务置 `1` 后在 Next.js `after()` 分批回写 `search_documents_fts` 并清零，`GET /api/internal/cron/events-tick` 扫描残留 `needs_search_reindex = 1` 兜底重试；FTS5 Bigram 跨句/标点分隔统一插入保留词元 **`_s_`** | 

## 3. 分阶段高约束施工详单（P1 → P7）

### 【P1】50 表底座、FTS5、首字节门禁、双模三桶与三层加密灾备

* **必读规格**：`01-platform.md`（全文）、`00-master.md`（§4.2, §5, §6）、`03`–`09` 各篇 `§5 数据`。

* **推荐微任务拆解顺序（写 1 组、绿 1 组）**：

  1. **微任务 1.1 — `packages/db` 全量 50 张表 Schema 与连接工厂**：

     * 完整落盘 44 业务 + 5 底座 + 1 FTS5 共 50 张表：`site_settings`、`legacy_redirects`、`auth_rate_limits`、`action_rate_limits`、`upload_jobs`、`media_assets`、`search_documents`、`search_documents_fts`（FTS5 `unicode61`）、`bulletins`、`users`、`sessions`、`invite_codes`、`authors`、`pen_name_claims`、`notifications`、`works`（含 `version`、`needs_search_reindex`、`lore_universe_id`）、`work_authors`（含 `role`、`is_revealed`、`stage_alias_code`）、`work_chapters`、`work_drafts`、`work_revisions`（`chapter_id NULLABLE ON DELETE SET NULL`）、`work_relations`、`work_marks`、`comments`（`user_id NULLABLE ON DELETE SET NULL`）、`events`（含 `parent_event_id`、`version`、`blind_release_mode`、`accent_key`、`emblem_asset_key`、`cron_notified_flags`、`errata_log_json`）、`event_tracks`（`track_variant`、`is_tea_room`）、`event_judges`（`user_id NULLABLE ON DELETE SET NULL` + 部分唯一索引 `uniq_event_judge WHERE user_id IS NOT NULL`）、`event_submissions`（`ON DELETE RESTRICT`）、`event_participations`（`user_id NULLABLE`）、`rule_snapshots`（`ON DELETE RESTRICT`）、`event_match_groups`、`event_match_votes`、`reviews`（`version`、`deleted_at`）、`review_seconds`、`review_citations`（`to_review_id NULLABLE ON DELETE SET NULL`）、`review_postscripts`（`user_id NULLABLE ON DELETE SET NULL`）、`askbox_items`（**严禁含 `muted_for_author_ids_json`**）、`askbox_mutes`、`margin_bubbles`（`target_type`: `'work' | 'work_chapter' | 'book_chapter'`）、`margin_bubble_replies`（含 `user_id`）、`margin_bubble_reactions`、`reading_books`（含 `copyright_basis`、`status` 含 `'taken_down'`）、`reading_chapters`、`reading_enrollments`、`reading_essays`、`salon_posts`（含 `source_work_id NULLABLE ON DELETE SET NULL`）、`salon_replies`、`lore_universes`、`lore_entries`（含 `version`）、`lore_revisions`、`work_lore_links`。

     * 连接工厂：本地默认 `file:<repo>/.local-data/local.db`，强制 `PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;`；远程支持 Turso `libSQL`。

     * 实装 `apps/web/scripts/db-fk-check.ts` 接入 `pnpm verify`，并编写幂等演示种子脚本 `apps/web/scripts/seed-local.ts`（预置 `admin`/`curator`/`member`、测试作品/活动/世界观）。

  2. **微任务 1.2 — 双列保序 FTS5 分词器与 `/api/health`**：

     * `apps/web/src/lib/server/search-segmenter.ts`：`buildSearchTokens(text)` 生成 `Intl.Segmenter('zh-CN', { granularity: 'word' })` 词元列 + 不去重保序 CJK Bigram 列（跨句/标点插入保留词元 `_s_`）；同步维护 `plain_excerpt_text`；混排查询解析器（`≥ 2` 连续汉字转 Bigram 短语 `"帕尔 尔克"`，拉丁数字/孤立单汉字转 `seg_tokens` `AND`，纯单字走转义 `% _ \` 参数化查询）。

     * `GET /api/health`：实查数据库连接、`PRAGMA foreign_keys` 开启状态、`Intl.Segmenter` 多字中文切词能力，任一异常返 `503`。

  3. **微任务 1.3 — 双模三桶对象存储与 `upload_jobs` 状态机**：

     * `StorageProvider`：无云密钥自动挂载本地 `.local-storage/{staging,media,backups}` 并通过 `/api/internal/local-r2/[bucket]/[...key]` 完整模拟预签名 `PUT`（校验 `ContentLength`）与 `120s` 预签名 `GET 307`（带 `response-cache-control=private, no-store`）。

     * `upload_jobs` 幂等状态机：拒 `image/svg+xml`、魔数校验、ZIP 膨胀比防炸弹、`sharp` 并发上限 `2` 剥 EXIF/GPS 并计算 `media_assets.is_bright`、`processing_started_at` `330s` 租约回收 + `fencing_token` 单调递增防旧 Worker 覆盖、正式文件名 `<crypto.randomUUID()>.<ext>`。

     * 实装 `GET /api/desk/uploads/[jobId]`、`/api/media/works/[workRef]/[file]`（仅接受不可变 `works.slug`）、`/api/media/lore/[universeId]/[file]`、`/api/private/media/books/[bookId]/[file]` 实时 O(1) 验权签发 `120s` `307`。

  4. **微任务 1.4 — `src/proxy.ts` 首字节门禁、HMAC 签名与缓存补偿**：

     * 精确按 `00 §4.2` 与 `01 §R6` 实现：工作台（`/desk/*`、`/inbox`）未登录 `307 → /login?next=...`（拦截 `//evil.com` 回退 `/home`），角色不足首字节 `rewrite('/_forbidden', { status: 403 })`；受限内容无权首字节真 `403`；灰测 `/lore` 入口返 `200`（rewrite `/_lore-teaser`）。

     * `x-ps-internal-rewrite` 与 `x-ps-internal-user` 附时间戳（`5s` 有效期）与 `INTERNAL_REWRITE_SECRET` HMAC-SHA256 签名；公网直访 `/_forbidden`、`_lore-teaser` 无有效签名返 `404`。

     * 过期/`suspended`/`deactivated` 会话双清 `ps_session` 与 `ps_logged_in`（`Max-Age=0`）；有效登录态响应注入 `Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0` + `Vary: Cookie`；Turso 异常时私有路径 Fail-Closed 返 `503`。

     * 实装 `POST /api/internal/revalidate` 与 `site_settings['cache.pending_tags']` 补偿排空器。

  5. **微任务 1.5 — 三层加密灾备、分权清理与冷备配置**：

     * 实现 `backup-disaster.ts`（只读导 50 表 + `cas/<hmac_sha256>.age` + `manifest-YYYYMMDD.json` → `zstd` → `age`）、`backup-sovereign.ts`（脱敏文化归档，严剔密码/会话/`claimed_by_user_id`/`voter_user_id`/私密抽屉）、`restore-verify.ts`（空库空桶解密还原校验 50 表计数/FK/媒体 SHA-256）、`POST /api/internal/cleanup-expired`（独立核验当日备份清单存在且非零后按 `LIMIT 500` 分批清理过期会话/限流/通知与 `>7d` `staged` 媒体）、`deploy/chengdu-cold-backup/` 与 `.github/workflows/disaster-backup.yml`。

* **Flash 堆量测试网最低标准（≥ 90 条用例）**：

  * 50 张表逐表合法插入 + 外键违规拒绝测试（含 `RESTRICT`、`SET NULL` 与 `uniq_event_judge` 多 `NULL` 允许 / 同 `user_id` 拒绝）；

  * `proxy.ts` 30+ 路由 × 4 角色矩阵测试、开放重定向与过期会话双清 Cookie 断言；

  * FTS5 跨句 `_s_` 防误匹配、数汉混排、单字 `% _ \` 转义测试；

  * 上传 SVG/ZIP 炸弹/EXIF 剥离/`is_bright`/`330s` 租约与 `fencing_token` 常规测试；

  * 本地空库空桶跑通 `backup-disaster` → `restore-verify` 往返一致。

* **交接单重点标注给 6.2 Sol 审查的锚点**：`src/proxy.ts` 鉴权与 HMAC 验签函数、`search-segmenter.ts` 跨句查询解析、`upload_jobs` 租约与 Fencing Token 竞态更新、`packages/db` 外键与部分唯一索引定义、`cleanup-expired` 备份门闩校验。

### 【P2】身份与 13 平面马甲隔离、PostCSS `ws-` 沙盒、长篇分章与下架收拢

* **必读规格**：`03-identity-authors.md`（§3.1–3.2, §4 R1–R3, §5.1–5.5, §8）、`04-works-studio.md`（全文）。

* **推荐微任务拆解顺序**：

  1. **微任务 2.1 — 身份鉴权、双层防 DoS 与账号生命期（`src/server/{auth,actions/identity}`）**：

     * Node 原生 `crypto.scrypt` 密码哈希；`invite_codes` 单条条件更新 `WHERE used_count < max_uses`；管理员 `15m` 一次性重置口令（重置吊销全部会话）；自助改密保当前会话踢其余设备。

     * `auth_rate_limits` 双层防 DoS：`user_ip:<username>:<ip_sha256>`（15m 5 次锁 15m）+ `ip:<ip_sha256>`（15m 20 次锁 15m），纯 `user:<username>` 仅记告警绝不锁账号；`action_rate_limits` 通用限流中间件。

     * `suspended` / `deactivated` 短事务清全部 `sessions`/`reset_token_hash`/RSS 令牌、自动 `rejected` 待审认领、响应双清 `ps_session` 与 `ps_logged_in=1`。

  2. **微任务 2.2 — 多笔名、`strictly_isolated` 13 平面隔离与历史认领（`src/server/{queries,actions}/authors`）**：

     * `public_grouped` / `strictly_isolated` 切换与 `author:<slug>` 联动刷新；所有序列化出口严格剥离 `strictly_isolated` 关联（主号书房、主号作品 RSS、账号通知 RSS、作品详情、评论徽标、检索、OG、归档）；隔离马甲可独立签发通知 RSS 令牌。

     * `GET /api/private/author-ownership/[slug]`（带 `withPrivateNoStore()`）；历史认领部分唯一索引并发保护，核准一人后同 `author_id` 其余 `pending` 自动 `rejected` 并写通知（`is_claimable = 0` 拒认领）。

  3. **微任务 2.3 — PostCSS 自由 CSS `ws-` 沙盒与 HTML 消毒器（`src/lib/server/{workskin-sandbox,html-sanitizer}.ts`）**：

     * HTML 消毒：非 `ps-block-*` / `ps-align-*` 的 class/id 双向自动重写 `ws-*`（阻断 Tailwind 类名逃逸）；仅放行合法 `lang` 与 `data-bright`/`data-dim`/`data-no-dim`/`data-paperize`；剥离内联事件与非法 `data-*`；含 `/heimu` 自动标记。

     * PostCSS AST 沙盒：直接构建期作用域化至 `.work-skin-canvas`（**严禁用 `@supports not (selector(:scope))`**）；`position: fixed` 降级 `sticky`/`relative` 并记录告警；明文剥离 `@import`、`@font-face`、`@property`、`@page`、`@media`、`@counter-style`、`@view-transition`、`@layer` 及 `html`/`body`/`:root`/`:has()`/`[data-theme]`/`[class*="ps-"]`/`.ps-system-ui`；`@keyframes` 加 `ws-<workId>-` 前缀；限制 `blur(>24px)` 与 `>3` 层 `box-shadow`；`url(...)` 仅允许本篇 `/api/media/works/<thisWorkSlug>/*`；检测 `follow_site` 单写 `color` 对比度告警。

  4. **微任务 2.4 — `.docx` 导入、分章/修订/草稿隔离、撤稿与 D22 收拢（`src/server/{queries,actions}/works`）**：

     * `docx-importer.ts`：`mammoth` + OOXML 脚注提取，居中诗转 `.ps-align-center`（零内联 style），脚注转 `sidenotes_json`，插图走 `media_assets`（`<randomUuid>.<ext>`）。

     * `work_chapters`（维护 `toc_json` 与 `countNetWords`；`work_revisions` 按 `(work_id, chapter_id)` 保留 30 条常规 + 里程碑版，支持 Diff/回滚）；已发布在线编辑写 `work_drafts`（新图 `scope = 'draft_only'`），发布更新校验 `works.version` 乐观锁（过期 `409`）并原子翻转 `scope = 'published'`；首次发布或 `submitted_sealed` 后 `works.slug` 永久锁定。

     * 撤稿与 D22：① 发布 `≤ 15m` 且零互动非活动公开稿一次性自助撤回 `draft`；② 删未发布 `draft` 仅将独占媒体置 `staged` 交 7 天清理；③ D22 转 `members_only` 短事务级联更新 `work_chapters`、单条 SQL 翻 `search_documents`（含 `related_work_id` 免重分词）、写 `clock.excluded_work_ids`、登记 `cache.pending_tags` 并 `updateTag`。

     * `work_marks`、单层扁平 `comments`（二级返 `400`；`(作者)` 仅显式选用时点亮，严禁按 `user_id` 推断；有子回复时软删占位）与 `GET /api/private/work-state/[slug]`；更新 `seed-local.ts`。

* **Flash 堆量测试网最低标准（≥ 100 条用例）**：

  * `tests/fixtures/flash-p2-workskin-vectors.json` 至少 **80 条**恶意/边界 CSS 与 HTML 消毒样本；

  * 邀请码并发抢注、`works.version` 409 冲突、15 分钟撤稿边界、单层评论/点格子、`strictly_isolated` 常规输出零关联、D22 级联下架完整测试。

* **交接单重点标注给 6.2 Sol 审查的锚点**：`workskin-sandbox.ts` 与 `html-sanitizer.ts` AST 过滤逻辑、`strictly_isolated` 全部序列化出口、D22 短事务级联 SQL、`auth_rate_limits` 防 DoS 与账号封禁双清逻辑。

### 【P3】816 份历史作品真迁移、全局检索、文学时钟、动态 OG 与发现接口

* **必读规格**：`10-legacy-migration.md`（作品、WXR 与文学时钟部分）、`09-home-archive-discovery.md`（§3.0–3.4, §4 R1/R3/R4, §5, §8）。

* **推荐微任务拆解顺序**：

  1. **微任务 3.1 — `tools/legacy-migration` Stage 1（100% 只读扫描与 PII 深扫）**：

     * 只读扫描 `E:\Tzimtzum\通向无地\破晓相关` 816 份文件：跳过 `~$` 锁文件、跳过第 9 届 8 份词频表、跳过第 7 届加密 `.rar.hxd` 取同目录解密稿；用纯 WASM `node-unrar-js` 按 `GB18030` 内存解包 `第四届破晓.rar`；深扫正文/脚注/批注/OOXML `docProps` 中的 QQ 号/手机号/系统实名分级 PII 并剥离高危项；输出 `migration_manifest_preview.html` 与 `overrides.yaml` 钩子。

  2. **微任务 3.2 — `tools/legacy-migration` Stage 2（标准化转换与打包）**：

     * 解析 `.docx`（含 `w:txbxContent` 文本框、OMML 公式与脚注转 `sidenotes_json`）、`.doc`/`.rtf`/`.txt`（编码自动识别）、PDF/组图；纯外文段自动补标 `lang="en"` 等（中英混排段不误标，D34）；解析 `网站残骸.xml` 生成归一化 `legacy_redirects`（无乱码/无尾斜杠/支持 `?p=<id>` 301）并拍平嵌套旧评（`@原评论者` 前缀，`comments.user_id = NULL`）；抽取带时间戳公开作品句生成 `literary-clock.json`（100% 携带有效 `workId`）；实体主键用命名空间 + `legacy_source_id` SHA-256 截断映射 26 位 Crockford Base32 确定性类 ULID；历史公开稿置 `visibility = 'published'`、`allow_robots_index = 0`、`is_revealed = 1`，佚名/官方稿置 `is_claimable = 0`。

  3. **微任务 3.3 — Stage 3 幂等入库与本地两轮真库演练**：

     * 实装 `import-bundle.ts`（防覆盖锁：不回退人工已认领、`bio_markdown`、新修订或已转 `members_only` 状态；支持 `site_settings['migration.frozen_phases']` 护栏、PITR UTC 基线锚点与 `migration-r2-delta-*.jsonl`）与 `verify-migration.ts`。

     * **直接在本地 `.local-data/local.db` 与 `.local-storage/` 连续跑两轮完整作品/WXR/时钟导入，并确认 `verify-migration.ts` 100% 全绿、高危 PII 命中数 === 0**！

  4. **微任务 3.4 — 发现、归档、文学时钟、RSS、Sitemap 与文案覆写接口**：

     * `getPrologueCachedData()`（遵守 I-04）、`getHomePageData()`、`getWanderPoolData()`、`getArchiveWorks(filters)`（`include_*`/`exclude_*` 互斥 `Exclude` 优先、旧 `?track=` 301；作者筛选强制 `wa.is_revealed = 1`，`exclude_author` 用 `NOT EXISTS (... AND wa.is_revealed = 1)` 防差值泄露隐名归属）。

     * `GET /api/literary-clock`（实时剔除 `clock.excluded_work_ids` 与 `members_only`，空语料兜底，`s-maxage=60, stale-while-revalidate=300`）、`GET /api/feed/{works,salon,authors/[slug]}`、`getSitemapEntries()`（仅 5 个白名单公开索引页 + `allow_robots_index = 1` 公开作品/书房）、`site.copy_overrides` 与 `prologue.epigraph_pool` 保存 Action。

  5. **微任务 3.5 — `GET /api/search` 与 `GET /api/og`**：

     * `GET /api/search`：返回 7 个公开/受控分组（`作品`、`作者书房`、`评议`、`书评`、`词条`、`讨论`、`共读章节`）+ 登录态 `我的气泡与笔记` 私有分组，带 `plain_excerpt_text` 高亮定位区间与 `is_spoiler_zone`，严滤 `is_revealed = 0` 真名与 `strictly_isolated` 关联。

     * `GET /api/og`（`export const runtime = 'nodejs'`）：Satori 渲染 `1200×630` 昼间和纸 `#FAF8F4` 迷你排印封面；实现 `og-display-subset.ttf` + 冷僻字分片动态注入二级防豆腐块兜底；私有/封存/灰测目标仅返通用素笺 + `withPrivateNoStore()`。

* **Flash 堆量测试网最低标准（≥ 80 条用例）**：

  * 两轮迁移幂等断言、PII 零残留断言、WXR 乱码与 `?p=` 重定向断言、`exclude_author` 常规与边界测试、`GET /api/search` 8 分组与过滤测试、冷僻字与私有作品 `/api/og` 测试、RSS/Sitemap 过滤测试。

* **交接单重点标注给 6.2 Sol 审查的锚点**：`verify-migration.ts` 汇总输出与 PII 扫查结果、`getArchiveWorks` 的 `exclude_author` SQL、`GET /api/search` 权限与剧透隔离逻辑、`GET /api/og` 私有素笺与冷僻字回退、RSS/Sitemap 零私有泄露。

### 【P4】正赛状态机、盲审封堵、双轨 ExcelJS 评议互导、提问箱与历史评议导入

* **必读规格**：`05-events.md`（§3.1, §4 R1–R3/R6, §5.1–5.4, §8）、`06-reviews-askbox.md`（全文）、`10-legacy-migration.md`（评议 `.xlsx` 与第 3 届 `.txt`）。

* **推荐微任务拆解顺序**：

  1. **微任务 4.1 — 赛事状态机与盲审 5 类侧信道封堵（`src/server/{queries,actions}/events`）**：

     * 有向状态机（`prep → writing → review → talk → archived`）：UTC 毫秒守卫（`<= writing_deadline_at` 归正赛，`> 1ms` 归外场且 `initial_submitted_at` 永不可改）；`events.version` 乐观锁；无投稿才可 `writing → prep`；延长截稿后受控审计窗口可 `review → writing`；揭面后永久不可逆（仅非参赛 `admin` 追加 `errata_log_json`）。

     * `GET /api/internal/cron/events-tick`（`GET` + `CRON_SECRET`）：软提醒幂等写 `cron_notified_flags`、`at_deadline` 批量翻转 `submitted_sealed → published`、扫描 `needs_search_reindex = 1` 兜底重试。

     * 盲审与利益冲突锁：未揭面隐藏 `created_at` 与秒级 `initial_submitted_at`、不可变随机 `slug`、随机 4 位码 `#W26-7K3M`、`SHA256(event_id + work_id)` 确定性伪随机序；参赛/名册/教练的 `curator` 与 `admin` 触发盲态只读且阻断访问他人 `submitted_sealed` 与揭面按钮；`prep → writing` 校验至少 1 名非参赛托管结算人；揭面事务批量置 `is_revealed = 1`、翻 `askbox_items` `'answered_held' → 'answered_public'`、置 `needs_search_reindex = 1` + `after()` 回写 FTS5 + 写 `cache.pending_tags`。

  2. **微任务 4.2 — 评议 CRUD、跨篇引述重定位与双轨 ExcelJS 互导（`src/server/{queries,actions}/reviews` & `xlsx-bridge.ts`）**：

     * 主评 CRUD（`reviews.version` 乐观锁、净字数 `≥ 600` 标 `is_long_review = 1`、软删保留折叠且点阵盘/`.xlsx` 仅映 `deleted_at IS NULL`）；三态通过票 `pass | fail | abstain`（服务端防自投本人及 `strictly_isolated` 马甲且错误提示不掉马；不自动标入围）；独立表 `review_seconds`；单层 `review_postscripts`。

     * `review_citations` 提取 `> 引自 @<马甲>《<篇名>》：<片段>`，编辑清旧引文，原评改稿调 `rebindTextAnchor` 重定位或降级 `(原文已修订)`，原评删除置 `to_review_id = NULL` 显 `[原评议已移除]`。

     * `xlsx-bridge.ts`：① 前台公开阅览版（无 `_ps_meta`、剥 `members_only`）；② 编务互导工作簿（`_ps_meta` 严禁存 `user_id`；`\n─── [破晓附栏] ───\n` 分隔防正文 `---` 截断；导出对 `= + - @ \t \r` 及前导空白公式前缀加防注入单引号，导入无损剥离零累加；茶水间凭 `import_dedup_hash` 幂等防重；产出结构化 Diff 预览）。

  3. **微任务 4.3 — 和纸提问箱与实时 Shadowban（`src/server/{queries,actions}/askbox`）**：

     * 仅登录 `member` 投递（`≤ 1000` 字，同目标单日限 `3` 条，第 `4` 条 `429`）；全链路严格套用 I-06 `NOT EXISTS (SELECT 1 FROM askbox_mutes ...)` 实时过滤（兼容合写单作者屏蔽与事后拉黑/解封）；合写回答校验 `expectedVersion`；支持暂停收问与批量归档。

  4. **微任务 4.4 — 历史 84 份评议 `.xlsx` 与第 3 届 `.txt` 迁移入本地库**：

     * 适配行列转置表、剔 QQ 列、支持 1–3 届 `user_id = NULL` 匿名评委槽，在本地 `local.db` 跑通两轮幂等导入。

* **Flash 堆量测试网最低标准（≥ 90 条用例）**：

  * 状态机全边合法/非法流转与毫秒截稿分流测试；盲审 DTO 字段白名单断言；ExcelJS 含 `---`、公式注入字符、软删重写、茶水间帖三轮往返测试；提问箱单日限额与 `askbox_mutes` 过滤测试；历史评议导入幂等测试。

* **交接单重点标注给 6.2 Sol 审查的锚点**：盲审 DTO 与参赛 `admin` 利益冲突锁、`after()` 揭面回写与 `events-tick`、`xlsx-bridge.ts` 公式防注入往返编解码、`askbox_mutes` 全链路过滤与自投隔离马甲拦截。

### 【P5】流式 EPUB 拆章、四入口双分支防剧透、共读气泡与站内信箱

* **必读规格**：`07-reading.md`（全文）、`03-identity-authors.md`（§3.3–3.4, §4 R4, §5.6, §8）。

* **推荐微任务拆解顺序**：

  1. **微任务 5.1 — `epub-splitter.ts` 流式拆章与版权下架**：

     * `fflate` 流式解析 `.epub`（检 `META-INF/encryption.xml` 拦 DRM；支持 `#fragment` TOC 切章与 URL 编码图片路径解码）及 `GB18030`/UTF-8 `.txt` 智能分章。

     * 插图经 `sharp` 剥 EXIF、**强制写入章节 HTML `<img>` 固有 `width`/`height` 防 CLS**，存 `private-media/books/<bookId>/<randomUuid>.<ext>` 并写 `media_assets.chapter_index`；重拆章按序号稳定复用既有 `reading_chapters.id`；发书必填 `copyright_basis`；`status = 'taken_down'` 0 秒全阻断。

     * 在本地库导入一本公版测试 EPUB 样书供联调。

  2. **微任务 5.2 — 报名、单调进度合并与四入口双分支防剧透**：

     * `sendBeacon` 离线进度服务端单调递增合并 `MAX(existing.last_chapter_index, incoming.chapter_index)`（除非显式重置）。

     * 章节页、`/api/private/media/books/[bookId]/[file]`、气泡列表、`GET /api/search` 四处**严格调用同一共享 SQL 构造器实现 I-08 双分支门禁**；公开 `/reading/[slug]` 缓存查询零报名用户名单。

  3. **微任务 5.3 — 双轨共读气泡与长篇书评（`src/server/actions/bubbles`）**：

     * `margin_bubbles` 支持 `'work' | 'work_chapter' | 'book_chapter'`；修订调 `rebindTextAnchor` 重绑或降级历史留批；独立关系表 `margin_bubble_replies` 与 `margin_bubble_reactions`；`reading_essays` 服务端硬校验原书引用总字数 `≤ 1000` 字并支持 `max_spoiler_chapter_index` 折遮。

  4. **微任务 5.4 — 私密抽屉、站内信箱与通知 RSS**：

     * 私密抽屉（100% `withPrivateNoStore()`）；`notifications` 统一触发器（`excerpt ≤ 100` 字，脱敏隔离马甲与隐名态）；账号级个人通知 RSS 与 `strictly_isolated` 马甲独立通知 RSS（剥 `members_only` 与已删摘要，带 `noindex`）。

* **Flash 堆量测试网最低标准（≥ 85 条用例）**：

  * DRM EPUB、`#fragment` 拆章、`<img>` 宽高注入与重拆章保 ID 测试；四入口 ×（未报名/已报名开锁/已报名关锁/结营态/下架态）防剧透全矩阵测试；乱序进度不倒退、1001 字引文拦截、20 并发气泡回应、通知脱敏与 RSS 测试。

* **交接单重点标注给 6.2 Sol 审查的锚点**：`epub-splitter.ts` DRM/宽高/复用 ID 逻辑、四入口共用防剧透 SQL 构造器、单调进度合并与并发气泡事务。

### 【P6a】五维特活引擎、双阵营 Tag BP 对决与历年特活导入

* **必读规格**：`05-events.md`（§3.2–3.3, §4 R4–R6, §5.5–5.8, §8）、`10-legacy-migration.md`（历年特活表格）。

* **推荐微任务拆解顺序**：

  1. **微任务 6a.1 — 五维能力矩阵与 `rule_snapshots` 服务端独立复算**：

     * 校验 `05 §R4` 合法组合矩阵（非法组合直接 `400`）；子轮次继承 `parent_event_id` 的 `accent_key`/`emblem_asset_key`，根特活按 UTC 月份回退（`10–3` 月 `'owl'` / `4–9` 月 `'compass'`），拦截旧撞色对。

     * `rule_snapshots` 支持 `crisis_traits` 与 `bp_tag_pool` 双模式不可变克隆；交稿 API 忽略客户端字数/分数，服务端独立复算 `mutexGroup`、`requiresIds`、`countNetWords`、`evaluateScoringExpr`（硬违例 `400`）。

     * 实装 `keyword_pool` 抽词、`derangement_blind_draw`、`cowrite_pairing`/`cowrite_glossary`、`two_stage_prompt_vote`，保留二期画板 JSON 字段。

  2. **微任务 6a.2 — 双阵营 Tag BP 对决与动静分离无记名投票**：

     * `bp_tag_pool` 动态消耗派生：每组锁定 3 必写 Tag 标消耗，Ban 掉的 2 Tag 留可用池并支持跨父子轮次继承与人工覆写；主教练暗牌突袭校验次数上限。

     * `event_match_votes` 幂等 `action: 'add' | 'remove'`（`INSERT OR IGNORE` / `DELETE`），同组可多投、允许自投、接 `action_rate_limits`、不触发全页 `updateTag`、严禁序列化 `voter_user_id`；`GET /api/events/[slug]/vote-counts`（`s-maxage=3, stale-while-revalidate=10`，对访客将 D22 下架稿换脱敏占位行）；揭面复核与幂等翻牌结算。

  3. **微任务 6a.3 — 历年特活表格迁移导入本地 `local.db`**。

* **Flash 堆量测试网最低标准（≥ 80 条用例）**：

  * 五维非法组合 `400` 矩阵、客户端伪造分数/字数拦截、Ban 词回池跨轮继承、教练突袭超限、投票幂等与零 `voter_user_id` 泄露、双击结算幂等、历年特活导入幂等测试。

* **交接单重点标注给 6.2 Sol 审查的锚点**：五维组合矩阵校验、服务端算分复算与表达式安全、Ban 词跨轮继承、无记名投票/D22 占位与幂等翻牌结算。

### 【P6b】公共讨论室 `/salon`、世界观共创馆 `/lore` 与合订本后端

* **必读规格**：`08-salon-lore.md`（全文）、`09-home-archive-discovery.md`（§4 R2 合订本）。

* **推荐微任务拆解顺序**：

  1. **微任务 6b.1 — 公共讨论室 `/salon`（`src/server/{queries,actions}/salon`）**：

     * 四签（`[漫谈]/[摘句]/[手账]/[提案]`）、单层 `salon_replies`（二级 `400`）、置顶 + `last_activity_at` / 发帖时间排序、`[提案]` 流转 `open → adopted / archived`、`30m` 编辑窗口（超时 `403`）；摘句写 `source_work_id`（D22 O(1) 级联转 `members_only`），未揭面隐真名，**严禁将 `/reading` 共读章节摘入 `public` 公开流**。

  2. **微任务 6b.2 — 世界观共创馆 `/lore`（`src/server/{queries,actions}/lore`）**：

     * 联动 `proxy.ts` 与 `/api/media/lore/[universeId]/[file]` 执行三态门禁（遵守 I-09）；`curators_only` 拒普通 `member`（`403`）、`apocrypha` 开放编修；`lore_entries.version` 乐观锁（`409`）；`lore_revisions` 快照裁剪保留最近 30 条 + 无损回滚；单层 `[[词名]]` 解析（防互指死循环，未揭面/剧透关联自动脱敏折叠）及二期反链预留。

  3. **微任务 6b.3 — 合订本数据拉取与竖排归一化（`src/lib/server/anthology-normalizer.ts`）**：

     * 公开合订本批量取稿（剥自由 CSS、`quiet_poetry` 竖排诗归一化居中横排、仅放行 `visibility = 'published'`、插图转只读 CORS 安全源）。

* **Flash 堆量测试网最低标准（≥ 80 条用例）**：

  * 灰测穿透 `403`、31 分钟编辑拦截、共读摘句发公开流拦截、词条 `409` 并发与第 31 条裁剪回滚、循环双链 `A ↔ B` 不死锁、合订本竖排诗归一化与非公开稿过滤测试。

* **交接单重点标注给 6.2 Sol 审查的锚点**：共读摘句禁公流与 D22 级联、`/lore` 三态与 `curators_only`/`version` 锁、单层 `[[词名]]` 防死循环与脱敏过滤。

### 【P7】云端压测脚手架与历史档案上云导入

* **执行清单**：

  1. 在人类配置好真实云端 Preview 凭据（Turso Cloud + Cloudflare R2 三私有桶 + 成都节点）后，编写 `tests/p7-destructive-drills.test.ts` 完整可运行测试脚手架（覆盖四项破坏性演练的前置造数、接口调用与清理钩子）；

  2. 执行全量 816 份历史档案上云导入与常规云端五闭环冒烟，生成 `relay-flash-to-sol.md` 交由 `6.2 Sol` 主导四项破坏性真环境压测与 PITR 回滚终审。

## 4. `docs/handoff/relay-flash-to-sol.md` 强制输出模板

每阶段结束前，必须按此精简结构覆写 `docs/handoff/relay-flash-to-sol.md`（总字数控制在 1200 字内，便于 6.2 Sol 低成本直读）：

```
# Relay Handoff: ds4.1flash → GPT-6.2 Sol

- **当前阶段**: P<X>
- **分支与最新 Commit SHA**: `feat/core` @ `<COMMIT_SHA>`
- **pnpm verify 状态**: PASS（测试总数：`<N>` 条，全部绿灯）

## 1. 高危模块精确审查索引（请 Sol 优先精读）
- `<文件路径>:<起始行-结束行>` — <职责与核心不变量说明>
- ...（仅列 3–6 个最核心安全/事务/SQL/AST 文件，不列机械 CRUD）

## 2. 常规与外围变更文件汇总（已通过 Flash 堆量测试）
- `<目录或文件路径>`（<一句话摘要>）

## 3. V5.10.1 十二铁律二轮自检打勾表
- [x] I-01 ~ I-12 中本阶段涉及项逐条写明验证方式与结果（不适用项标 N/A）

## 4. 建议 6.2 Sol 重点破防红队的 3–5 个风险靶点
1. ...

```

## 5. 承接 6.2 Sol 退回修改单（`docs/handoff/sol-rework-ticket.md`）快速返工协议

当 6.2 Sol 在终审时发现大面积机械性缺陷并生成 `docs/handoff/sol-rework-ticket.md` 时，人类会切换回 `ds4.1flash` 发送返工指令：

1. 逐条读取 `sol-rework-ticket.md` 里的文件路径、行号、修改要求与验收命令；

2. **严禁修改 `tests/sol-redteam/**` 与 `tests/fixtures/sol-redteam-*.json`**，仅修改业务代码与 Flash 自身测试；

3. 逐条改完并跑通 `pnpm verify`（含 Sol 已锁死的红队测试全部转绿）；

4. 提交 `fix(core): <phase> resolve sol rework ticket`，在 `relay-flash-to-sol.md` 顶部追加「返工单已全部清零」及新 Commit SHA，交还 6.2 Sol 快速终审封板。