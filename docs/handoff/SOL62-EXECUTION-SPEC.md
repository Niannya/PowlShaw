# SOL62-EXECUTION-SPEC — 破晓（PowlShaw）V5.10.1 核心后端与数据管线执行总契约

> **目标执行体**：DSH（DeepSeek Harness）× **GPT-6.2 Sol**
> **规格唯一真源**：`docs/superpowers/specs/v5/00-master.md` 至 `10-legacy-migration.md`（V5.10.1 终审冻结版；模块与总纲冲突时以 `00-master.md` 为准）及仓库根目录 `AGENTS.md`。
> **文档性质**：纯机器可执行工程契约。收到人类下发的「开始执行【阶段 X】」指令后，立即定位本文档对应阶段章节，按 §0 标准状态机闭环执行，无需向人类重复确认已定案的架构决策。

---

## 0. 全局执行状态机（每阶段强制遵循）

每次承接一个阶段任务（`Phase 0a`、`P1`、`P2`、`P3`、`P4`、`P5`、`P6a`、`P6b`、`P7`），必须严格按以下 6 步顺序执行，禁止跳步：

1. **现场核验与真源精读**：
   - 执行 `git status --short --branch` 与 `git log -n 3 --oneline` 确认当前分支与工作树正确（`Phase 0a` 位于主仓 `e:\Tzimtzum\powlshaw` 的 `main` 分支；`P1–P7` 必须位于 `e:\Tzimtzum\powlshaw-core` 的 `feat/core` 分支，且已 `git rebase main`）。
   - 完整读取根目录 `AGENTS.md`、本阶段关联的 `docs/superpowers/specs/v5/0X-*.md` 原文（尤其是 `§4 交互与业务规则`、`§5 数据`、`§8 验收标准`）以及 `packages/contracts/src/` 当前导出类型。
   - 若涉及 Next.js 16.4 App Router、Route Handlers、`proxy.ts`、`after()`、`revalidateTag` 或 `'use cache'`，先查阅 `apps/web/node_modules/next/dist/docs/` 对应内部文档。
2. **加载工作流技能与任务拆解**：
   - `Phase 0a` 加载 `ff-initial`；`P1–P6b` 强制加载 **`ff-develop`（L 档）**，将该阶段子任务按单向依赖写入 `docs/handoff/tasks-core-<phase>.md`（每条任务注明 `Owned Files` 独占文件白名单与验证命令）。
   - 若遇到测试报错超过 2 轮未收敛，立即切换加载 **`ff-debug`** 定位根因，禁止盲目试错改断言；涉及批量分词、EPUB 拆章或 816 份文件清洗吞吐瓶颈时加载 **`ff-perf`**。
3. **Step 1 — 物理隔离「红队造测子代理」（先红灯锁死，严禁自出题自放水）**：
   - 在写任何业务实现代码前，派发一个**只允许写入 `tests/fixtures/**` 与 `tests/**/*.test.ts`** 的独立干净子代理（禁止读取或修改 `packages/db/src`、`apps/web/src`、`tools/`）。
   - 该子代理严格依据本文件各阶段列出的【红队必测攻击与边界向量清单】及 `v5/` 规格 §8，编写结构化测试夹具 JSON（每个高危模块不少于 40 条覆盖正常、边界与恶意输入）及 Vitest 测试套件。
   - 主代理亲自运行 `pnpm test <target>` 确认测试因业务未实现而**真实失败（红灯）**，随即在 `feat/core` 执行独立锁死提交：
     `git add tests/ && git commit -m "test(<phase>): lock red-team fixtures and failing specs"`，记录该提交哈希 `<REDTEAM_SHA>`。
4. **Step 2 — 物理隔离「业务实现子代理」（最小充分实现转绿灯）**：
   - 按 `tasks-core-<phase>.md` 的依赖顺序派发实现子代理，**仅允许修改本阶段 `Owned Files` 白名单内的生产代码，严禁触碰 `tests/fixtures/**`**。
   - 持续运行对应单测直至全部转为绿灯。
5. **Step 3 — 防放水硬校验 + 全仓门禁 + `ff-review`**：
   - 强制执行 `git diff <REDTEAM_SHA> -- tests/fixtures/`，输出必须**完全为空**（确保未通过删改红队样本蒙混过关）。
   - 强制执行全仓门禁 `pnpm verify`（串联 `format:check` + `lint` + `typecheck` + `test` + `db:fk-check`），必须 100% 零报错、零警告通过。
   - 加载 **`ff-review`** 对 `git diff main...HEAD` 执行合并前自审（重点排查：写接口漏调 `getSession()`、ULID 侧信道泄露、漏加 `withPrivateNoStore()`、未登记 `cacheTag`、外键级联缺失、N+1 查询）。
6. **Step 4 — `ff-update` 收尾与 `ff66ccff` 跨端交接单输出**：
   - 加载 **`ff-update`** 检查无硬编码密钥/临时调试文件后完成干净提交。
   - 按 **`ff66ccff`** 规范更新 `docs/handoff/state-core.md`（仅写指针：当前阶段、最新 Commit SHA、本阶段落地的 `packages/db` 表 / `src/server/{queries,actions}` 函数签名 / `/api/*` 路由清单、本地 `.local-data/local.db` 种子或历史迁移状态、以及供 UI 端 Carbon 直接调用的真实入口说明），最后向人类输出简洁绿灯汇报。

---

## 1. 物理目录所有权硬红线（违反即阻断）

### 1.1 `powlshaw-core`（`P1–P7` 常规阶段）唯一允许写入路径
- `packages/db/**`（50 张表 Drizzle Schema、`libSQL`/本地 SQLite 客户端、迁移、FTS5 触发/辅助、开发种子脚本）
- `apps/web/src/proxy.ts`（Next.js 16 首字节门禁、权威可见性预检、内部 HMAC 签名重写与响应头注入）
- `apps/web/src/server/**`（`db/`、`storage/`、`auth/`、`queries/`、`actions/`、`cache/`、`seo/`）
- `apps/web/src/lib/server/**`（`workskin-sandbox.ts`、`html-sanitizer.ts`、`search-segmenter.ts`、`xlsx-bridge.ts`、`epub-splitter.ts`、`docx-importer.ts` 等纯服务端引擎）
- `apps/web/src/app/api/**`（全部 Route Handlers：含 `/api/health`、`/api/search`、`/api/literary-clock`、`/api/og`、`/api/feed/**`、`/api/media/**`、`/api/private/**`、`/api/desk/uploads/**`、`/api/events/[slug]/vote-counts`、`/api/internal/{cron/events-tick,cleanup-expired,revalidate}`）
- `apps/web/scripts/{backup-disaster.ts,backup-sovereign.ts,restore-verify.ts,cleanup-expired.ts,import-bundle.ts,verify-migration.ts,db-fk-check.ts,seed-local.ts}`
- `tools/asset-pipeline/**`（供 UI 侧薄封装脚本调用的字体分片、铜版矢量化、纸纹生成与 `culori` 色差校验底层引擎）
- `tools/legacy-migration/**`（816 份历史档案只读扫描、清洗、打包 CLI，不进入线上部署包）
- `tests/**`（全部 Vitest 单元/集成/红队安全测试与夹具）
- `deploy/chengdu-cold-backup/**` 与 `.github/workflows/{ci.yml,disaster-backup.yml}`
- `docs/handoff/{tasks-core-*.md,state-core.md}`

### 1.2 绝对禁区（P1–P7 严禁创建、修改或格式化）
- **严禁触碰 UI 领地**：`apps/web/src/app/(prologue)/**`、`apps/web/src/app/(editorial)/**`、`apps/web/src/app/(book)/**`、`apps/web/src/app/{layout.tsx,not-found.tsx,error.tsx,forbidden.tsx,robots.ts,sitemap.ts,_forbidden/**,_lore-teaser/**}`、`apps/web/src/components/**`、`apps/web/src/styles/**`、`apps/web/src/lib/ui/**`、`apps/web/src/config/site-copy.ts`、`apps/web/assets/**`、`apps/web/public/**`、`apps/web/scripts/{build-fonts.mjs,etching-process.mjs,build-paper-grain.mjs}`。
- **严禁私改冻结契约与锁文件**：`P1–P7` 期间 `packages/contracts/**`、根与子包 `package.json`、`pnpm-lock.yaml`、`apps/web/next.config.ts` 均为只读！若发现契约缺漏，必须暂停并向人类提出在 `main` 契约窗口修订，**严禁在业务代码中使用 `as any` 或私改锁文件绕过**。
- **严禁污染历史源目录**：读取 `E:\Tzimtzum\通向无地\破晓相关` 时必须 100% 只读（严禁在该目录内写临时文件、解压落盘或改文件名）。

---

## 2. V5.10.1 后端 14 项 P0 与二次复核铁律速查表（写代码前逐条对照）

| 编号 | 严禁出现的错误写法（旧版陷阱） | 必须实现的 V5.10.1 唯一正确写法 |
| --- | --- | --- |
| **I-01** | `next@16.3.x` 或配置 `experimental.authInterrupts: true` | 锁定 `next@^16.4.5`、`react@^19.3.0`；开启 `cacheComponents: true`；无权页面统一在 `src/proxy.ts` 首字节 `NextResponse.rewrite(new URL('/_forbidden', req.url), { status: 403, headers })` |
| **I-02** | `POST /api/internal/cron/events-tick` 或独立 `cleanup-notifications` | Vercel Cron 仅发 `GET`：实现 **`GET /api/internal/cron/events-tick`**（校验 `Authorization: Bearer ${CRON_SECRET}`）；通知清理并入 **`POST /api/internal/cleanup-expired`**（受当日备份门闩保护，按 `LIMIT 500` 分批清理：已读 `>180d`、单用户已读 `>1000` 条最旧部分、未读 `>365d`） |
| **I-03** | 在 Server Action / 写 Route Handler 中信任 `x-ps-internal-user` 头 | `x-ps-internal-user` 仅限 `<Suspense>` 动态只读渲染路径验签复用；**所有 Server Actions 与写 Route Handlers 必须直调 `getSession()` 查库验活**；登录写入与注销/过期/封禁清除 `ps_session` 时必须同步维护非 HttpOnly 标志 Cookie `ps_logged_in=1`（清除时双发 `Max-Age=0`） |
| **I-04** | 在门廊 `/` 的 `'use cache'` 函数内执行 `Math.random()` 抽句 | `getPrologueCachedData()`（`'use cache'` + `cacheTag('prologue', 'site-copy:prologue')`）仅返回完整 `epigraphPool: string[]` 与公开馆藏总数 `publishedWorkCount: number`，随机抽句留给前端组件 |
| **I-05** | 对外媒体路由用 `[workId]` 或文件名用含时间戳的 `<ulid>.<ext>` 或建 `public_media_token` 列 | 作品首次发布或交稿封存（`submitted_sealed`）后 **`works.slug` 永久不可变**；`/api/media/works/[workRef]/[file]` 与 `/api/private/work-state/[slug]` 仅接受不可变 `works.slug`（隐名/封存期传 `workId` 一律返 `404`/`403`）；全站 `media_assets.file_name` 与 R2 对象键统一用纯随机 **`<crypto.randomUUID()>.<ext>`** |
| **I-06** | 提问箱允许未登录访客投递，或在 `askbox_items` 建 `muted_for_author_ids_json` 列 | 提问箱仅限登录有效 `member` 投递（`sender_user_id NOT NULL`）；**彻底废除 `muted_for_author_ids_json` 列**，在投递发信通知、作者提问抽屉、`/inbox` 与个人 RSS 查询中统一执行 `NOT EXISTS (SELECT 1 FROM askbox_mutes m WHERE ...)` 实时过滤（被屏蔽者投递仍返 HTTP `200`） |
| **I-07** | `submitted_sealed` 封存稿对所有 `admin` 放行 | `submitted_sealed` 截稿前仅放行该作品关联作者与**非参赛、非名册、非教练的 `admin`**；参赛 `curator` 与参赛 `admin` 在未揭面期访问后台与封存稿一律触发利益冲突锁（返回真 `403` 或盲态只读）；`prep → writing` 启动前强制校验至少存在 1 名非参赛托管结算人 |
| **I-08** | 共读 SQL 用 `concluded_members_readonly` 短路慢读成员，或查 `reading_books.taken_down` 列 | 列名为 `reading_books.status <> 'taken_down'`；章节页、插图、气泡、全站检索四处统一使用双分支门禁：`book.status <> 'taken_down' AND ((enrollment.user_id IS NULL AND book.access_mode = 'concluded_members_readonly') OR (enrollment.user_id IS NOT NULL AND (enrollment.spoiler_lock_enabled = 0 OR chapter_index <= enrollment.last_chapter_index)))` |
| **I-09** | `lore.mode` 枚举不一致或灰测 `/lore` 入口页返 `403` | `site_settings['lore.mode']` 固定为 `'hidden' \| 'teaser_gray_test' \| 'public_open'`；`teaser_gray_test` 下非白名单访问 `/lore` 入口 rewrite 至 `/_lore-teaser` 返回 **HTTP `200` + `noindex` + `withPrivateNoStore()`**，访问 `/lore/:universe/**` 深层词条与 `/api/media/lore/**` 返回**真 HTTP `403`** |
| **I-10** | `event_judges.user_id`、`comments.user_id`、`review_postscripts.user_id` 设为 `NOT NULL` | 三列在数据库层必须为 **`NULLABLE FK → users.id ON DELETE SET NULL`** 以兼容历史未认领数据导入（在线写接口在 Zod/业务层强校验非空）；`uniq_event_judge` 必须声明为部分唯一索引 `CREATE UNIQUE INDEX uniq_event_judge ON event_judges(event_id, user_id) WHERE user_id IS NOT NULL` |
| **I-11** | `margin_bubbles.target_type` 仅支持 `'work' \| 'book_chapter'` | 必须支持 **`'work' \| 'work_chapter' \| 'book_chapter'`**，消除多章原创作品段落索引碰撞 |
| **I-12** | 揭面依赖不存在的检索队列表；FTS5 用标点作跨句分隔 | `works` 表含 `needs_search_reindex INTEGER NOT NULL DEFAULT 0`；揭面事务置 `1` 后在 Next.js `after()` 分批回写 `search_documents_fts` 并清零，`GET /api/internal/cron/events-tick` 每次扫描残留 `needs_search_reindex = 1` 兜底重试；FTS5 Bigram 跨句/标点分隔统一插入保留词元 **`_s_`** |

---

## 3. 分阶段详细施工契约（Phase 0a → P7）

---

### 【Phase 0a】主仓清基、全量依赖锁定、50 表契约初稿与四大资产 CLI 引擎

- **工作目录与分支**：**特批在主仓 `e:\Tzimtzum\powlshaw` 的 `main` 分支直接执行**（此阶段尚不切 worktree）。
- **必读规格**：`AGENTS.md`、`00-master.md`（全文）、`01-platform.md`（§3–§5）、`02-design-system.md`（§R1, §R3, §R5）、`03`–`10` 各篇的 `§5 数据`。
- **执行清单**：
  1. **保护性备份飞鸟圆印蓝本与清空 `v0.3.0`（最高优先级）**：
     - 先将 `apps/web/public/apple-touch-icon.png` 复制备份至 `apps/web/assets/brand/apple-touch-icon.png` 并校验字节数 `=== 14026`。
     - 彻底删除 `v0.3.0` 遗留业务代码（旧 `apps/web/src/**`、旧 `apps/web/tests/**`、旧 `apps/web/scripts/**`、`docs/api/openapi.yaml`、`docs/vercel-deployment.md`），**严禁删除 `.git`、`AGENTS.md`、`apps/web/AGENTS.md`、`docs/superpowers/**`、`docs/handoff/**` 与 `apps/web/assets/brand/apple-touch-icon.png`**。
  2. **Monorepo 骨架与一次性全阶段依赖锁（杜绝后续阶段 `pnpm-lock.yaml` 冲突）**：
     - 配置 `.nvmrc`（`24`）、`pnpm-workspace.yaml`（包含 `apps/*`、`packages/*`、`tools/*`）、根 `tsconfig.base.json`（`strict: true`、`noUncheckedIndexedAccess: true`、`moduleResolution: "bundler"`）、`.gitignore`（忽略 `.local-data/`、`.local-storage/`、`.worktrees/`、`.env*` 但保留 `.env.example`）。
     - 根 `package.json` 必须暴露标准门禁脚本：
       - `"verify": "pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm db:fk-check"`
       - `"db:fk-check"`：Phase 0a 先指向可运行的占位校验脚本（P1 接入真实 SQLite/libSQL `PRAGMA foreign_key_check`）。
     - 在各包一次性安装齐 P1–P7 全部核准依赖并生成唯一锁定的 `pnpm-lock.yaml`：
       - `packages/contracts`：`zod`
       - `packages/db`：`drizzle-orm`、`@libsql/client`、`drizzle-kit`、`ulid`
       - `tools/asset-pipeline`：`sharp`、`potrace`（及类型声明）、`svgo`、`culori`、`subset-font`、`opentype.js`
       - `tools/legacy-migration`：`mammoth`、`exceljs`、`fflate`、`node-unrar-js`、`fast-xml-parser`、`yaml`
       - `apps/web`：`next@^16.4.5`、`react@^19.3.0`、`react-dom@^19.3.0`、`tailwindcss@^4.1.0`、`@tailwindcss/postcss`、`postcss`、`postcss-selector-parser`、`sanitize-html`、`mammoth`、`sharp`、`exceljs`、`fflate`、`@aws-sdk/client-s3`、`@aws-sdk/s3-request-presigner`、`@tiptap/core`、`@tiptap/react`、`@tiptap/pm`、`@tiptap/starter-kit`、`lucide-react`、`pdf-lib`、`pdfjs-dist`、`pagedjs`、`culori`、`ulid`；开发依赖 `vitest`、`@playwright/test`、`eslint`、`typescript`、`prettier`。
     - 配置 `apps/web/next.config.ts`：开启 `cacheComponents: true`（严禁出现 `authInterrupts`）；配置 `01 §3.1` 全站安全响应头；配置 `/fonts/:path*`、`/etchings/:path*`、`/textures/:path*` 的 `public, max-age=31536000, immutable`；配置 RSS 协议路由重写（`/feed.xml` → `/api/feed/works`、`/salon/feed.xml` → `/api/feed/salon`、`/authors/:slug/feed.xml` → `/api/feed/authors/:slug`）；配置 `apps/web/.env.example` 对齐 `01 §3.2` 全部 17 项环境变量。
  3. **编写 `packages/contracts/`（`@powlshaw/contracts`）全套初稿与共享纯算法**：
     - `src/constants.ts`：角色枚举（`guest | member | curator | admin`）、作品可见性（含 `submitted_sealed`）、`TRACK_VARIANTS`（`fantasy | scifi | open | special`）、`FACTION_KEYS`（`faction_a | faction_b`）、`FACTION_PALETTE_PAIRS`（`canglv_jiangzi | jiangzi_tenghuang`）、6 组 `EVENT_ACCENT_KEYS`、16 枚 `EMBLEM_ASSET_KEYS`（10 核心 + `AST-R1..R6`）、8 套 `LAYOUT_PRESETS` + 2 套多模态 + 6 种实验块类型。
     - `src/cache-tags.ts`：完整类型安全实现 `01 §R6` 全部 16 类 `cacheTag` 构造函数与推荐 `cacheLife` 映射。
     - `src/site-settings.ts`：`01 §5.1` 全部 10 个 `site_settings` 键名及其严格 Zod Schema。
     - `src/entities/*.ts` 与 `src/dto/*.ts`：对照 `01`–`09` §5 完整定义 50 张表的实体类型、前端脱敏公开 DTO（**严禁在任何公开 DTO 中出现 `user_id`、`claimed_by_user_id`、`voter_user_id`、隐名期 `created_at` 或秒级 `initial_submitted_at`**）以及统一 `ActionResult<T>` 返回结构。
     - `src/algorithms/`（100% 无 DOM 同构纯函数，附完整 Vitest 单测）：
       - `word-count.ts`：`countNetWords(htmlOrAst)`（`05 §R5`：计入 CJK 汉字与连续英数单词，严格剔除 `/sidenote`、`/fold`、`<rt>` 及 HTML 标签）。
       - `rebinding.ts`：`rebindTextAnchor(...)`（`07 §R1` & `06 §R1`：精确偏移 → 前后缀上下文滑窗 → 模糊编辑距离 → 歧义检测降级 `ambiguous_orphaned` 5 级重绑定纯函数，支持剔除 `<rt>`/`<sup>` 偏移）。
       - `scoring-expr.ts`：`evaluateScoringExpr(expr, vars)`（`05 §R5`：手写递归下降解析器，支持数字、变量、四则、`min/max/floor/ceil/round`、比较与三元运算，严禁 `eval`/`new Function`，超长/非法语法直接抛类型化错误）。
       - `imposition.ts`：`computeSaddleStitchSheets(totalPages)`（`09 §R2`：自动补齐 4 的倍数空白页并输出 A4 横向双面骑马钉页码对，如 8 页输出 `[[8,1],[2,7],[6,3],[4,5]]`）。
       - `shuffle.ts`：基于确定性种子与 Fisher-Yates 的漫游洗牌袋算法及 `derangementBlindDraw` 无自环错位抽签算法（`05 §R4`）。
  4. **编写 `tools/asset-pipeline/`（`@powlshaw/asset-pipeline`）四大构建 CLI 底层引擎（附单测）**：
     - `font-subsetter.ts`：基于纯 JS/WASM `subset-font` + `opentype.js`（零 Python 系统依赖），支持从源 TTF/OTF 切分 `unicode-range` WOFF2（带内容哈希文件名），抽取弯引号/破折号（保留 `GSUB` 连字表与 `U+2E3A`）/省略号/间隔号及扩展全角标点生成 `< 15 KB` 的 `PS-CJK-Punct-*` WOFF2，产出 `og-display-subset.ttf`（常用 3500 字）与 `font-coverage-report.json`。
     - `etching-vectorizer.ts`：读取 `etchings.manifest.json` 局部裁切框 → `sharp` 灰度去白边二值化 → **实算目标高度（`98px`）下 `1x` 屏最小净线距 `≥ 1.5px` 且最细线宽 `≥ 0.75px` 门禁校验** → `potrace` 单路径矢量化 → `svgo` 压缩（硬校验单文件 `≤ 20 KB`）输出带指纹 SVG。
     - `paper-grain.ts`：确定性生成无缝平铺 `256×256` 灰度纸纤维瓦片，经 `sharp` 输出 `≤ 6 KB` 带指纹 `.avif`。
     - `contrast-checker.ts`：基于 `culori` 实现 WCAG 对比度（含叠印纸纹最深像素后的 `washi ↔ book ≥ 1.20:1`、`--border-control ≥ 3.1:1`、`--ev-accent-ink ≥ 5.5:1`、夜间朱砂 `≥ 5.0:1`）及双阵营色与主赛道 OKLab `ΔE ≥ 0.07`、双色自身 `ΔE ≥ 0.14`、Protan/Deutan 色弱模拟 `ΔE ≥ 0.06` 门禁校验器。
  5. **最小可构建占位与 `.github/workflows/ci.yml`**：放置最小 `apps/web/src/app/layout.tsx` 与 `page.tsx` 占位使 `pnpm verify` 在 Phase 0a 全绿通过（Phase 0b 由 Carbon 替换为正式契约终审与三路由组壳层）。

---

### 【P1】平台 50 表底座、FTS5、首字节门禁、双模三桶与三层加密灾备

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-core`（`feat/core` 分支，与 UI 端 Carbon 完全同时并行）。
- **必读规格**：`01-platform.md`（全文）、`00-master.md`（§4.2, §5, §6），以及 `03`–`09` 各篇的 `§5 数据`（核对全部 50 张表字段与外键策略）。
- **实现清单**：
  1. **`packages/db` 全量 50 张表（44 业务 + 5 底座 + 1 FTS5）Schema 与迁移**：
     - 完整落盘全部 50 张表：`site_settings`、`legacy_redirects`、`auth_rate_limits`、`action_rate_limits`、`upload_jobs`、`media_assets`、`search_documents`、`search_documents_fts`（FTS5 `unicode61` 虚拟表）、`bulletins`、`users`、`sessions`、`invite_codes`、`authors`、`pen_name_claims`、`notifications`、`works`（含 `version`、`needs_search_reindex`、`lore_universe_id`）、`work_authors`（含 `role`、`is_revealed`、`stage_alias_code`）、`work_chapters`、`work_drafts`、`work_revisions`（`chapter_id NULLABLE ON DELETE SET NULL`）、`work_relations`、`work_marks`、`comments`（`user_id NULLABLE ON DELETE SET NULL`）、`events`（含 `parent_event_id`、`version`、`blind_release_mode`、`accent_key`、`emblem_asset_key`、`cron_notified_flags`、`errata_log_json`）、`event_tracks`（`track_variant`、`is_tea_room`）、`event_judges`（`user_id NULLABLE ON DELETE SET NULL` + 部分唯一索引 `uniq_event_judge WHERE user_id IS NOT NULL`）、`event_submissions`（`ON DELETE RESTRICT`）、`event_participations`（`user_id NULLABLE`）、`rule_snapshots`（`ON DELETE RESTRICT`）、`event_match_groups`、`event_match_votes`、`reviews`（`version`、`deleted_at`）、`review_seconds`、`review_citations`（`to_review_id NULLABLE ON DELETE SET NULL`）、`review_postscripts`（`user_id NULLABLE ON DELETE SET NULL`）、`askbox_items`（**严禁含 `muted_for_author_ids_json`**）、`askbox_mutes`、`margin_bubbles`（`target_type`: `'work' | 'work_chapter' | 'book_chapter'`）、`margin_bubble_replies`（含 `user_id`）、`margin_bubble_reactions`、`reading_books`（含 `copyright_basis`、`status` 含 `'taken_down'`）、`reading_chapters`、`reading_enrollments`、`reading_essays`、`salon_posts`（含 `source_work_id NULLABLE ON DELETE SET NULL`）、`salon_replies`、`lore_universes`、`lore_entries`（含 `version`）、`lore_revisions`、`work_lore_links`。
     - 连接工厂：本地默认连接 `file:<repo>/.local-data/local.db` 并强制开启 `PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;`；远程连接 Turso `libSQL`；实装 `scripts/db-fk-check.ts` 接入 `pnpm verify`。
     - 编写 `scripts/seed-local.ts`（幂等本地开发种子库：预置 `admin`/`curator`/`member` 演示账号、测试作品、活动与世界观状态，供后续阶段直连调试）。
  2. **双列保序 FTS5 分词基础设施与 `/api/health`**：
     - `apps/web/src/lib/server/search-segmenter.ts`：`buildSearchTokens(text)` 输出 `Intl.Segmenter('zh-CN', { granularity: 'word' })` 词元列与**不去重保序 CJK Bigram 列（跨句/标点插入保留词元 `_s_`）**，同步维护 `search_documents.plain_excerpt_text`；编写混排查询解析器（`≥ 2` 连续汉字转 Bigram 短语 `"帕尔 尔克"`，拉丁数字与孤立单汉字转 `seg_tokens` `AND` 组合，纯单字走转义 `% _ \` 的参数化索引查询）。
     - `GET /api/health`：实查数据库连接、`PRAGMA foreign_keys` 开启状态、`Intl.Segmenter` 多字中文切词能力，任一异常返 `503`。
  3. **双模三桶对象存储（本地 `.local-storage/` + Cloudflare R2）与 `upload_jobs` 状态机**：
     - 统一存储接口 `StorageProvider`：无云密钥时自动挂载本地 `.local-storage/{staging,media,backups}` 并通过本地签名路由 `/api/internal/local-r2/[bucket]/[...key]` 100% 模拟预签名 `PUT`（校验精确 `ContentLength`）与 `120s` 预签名 `GET 307`（校验 `response-cache-control=private, no-store`）。
     - `upload_jobs` 幂等状态机：禁传 `image/svg+xml`；魔数校验 + ZIP 膨胀比防炸弹；`sharp` 并发上限 `2`、强制剥离全部 EXIF/GPS 并计算平均亮度/白底比写入 `media_assets.is_bright`；`processing_started_at` **`330s` 租约回收** + `fencing_token` 单调递增防旧 Worker 覆盖；正式文件名强制 `<crypto.randomUUID()>.<ext>`。
     - 实装 `GET /api/desk/uploads/[jobId]`、`/api/media/works/[workRef]/[file]`（仅接受不可变 `works.slug`）、`/api/media/lore/[universeId]/[file]`、`/api/private/media/books/[bookId]/[file]` 实时 O(1) 权威验权签发 `120s` `307`。
  4. **`src/proxy.ts` 首字节门禁、HMAC 签名头与缓存补偿**：
     - 精确实现 `00 §4.2` 与 `01 §R6`：个人工作台（`/desk/*`、`/inbox`）未登录 `307 → /login?next=...`（防 `//evil.com` 开放重定向回退 `/home`），角色不足首字节 `rewrite('/_forbidden', { status: 403 })`；受限内容（`members_only`/`submitted_sealed`/`draft` 作品及分章、未报名或 `taken_down` 共读章节、非白名单深层 `/lore/*`）无权一律首字节返真 `403`；灰测 `/lore` 入口页返 `200`（rewrite `/_lore-teaser`）。
     - 内部头 `x-ps-internal-rewrite` 与 `x-ps-internal-user` 附时间戳（`5s` 有效期防重放）与 `INTERNAL_REWRITE_SECRET` HMAC-SHA256 签名；公网无有效签名直访 `/_forbidden` 或 `/_lore-teaser` 返 `404`。
     - 过期或 `suspended`/`deactivated` 会话立即双清 `ps_session` 与 `ps_logged_in`（`Max-Age=0`）降级 `guest`；有效 `ps_session` 访问任何页面均注入 `Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0` + `Vary: Cookie`；Turso 异常时私有路径 Fail-Closed 返 `503`。
     - 实装 `POST /api/internal/revalidate` 与 `site_settings['cache.pending_tags']` 补偿排空器。
  5. **三层加密灾备、分权清理与冷备脚本**：
     - `backup-disaster.ts`（只读连接导出 50 表镜像 + `cas/<hmac_sha256>.age` 增量密文媒体 + `manifest-YYYYMMDD.json` → `zstd` → `age` 公钥加密）、`backup-sovereign.ts`（脱敏文化归档，严剔密码/会话/`claimed_by_user_id`/`voter_user_id`/私密抽屉）、`restore-verify.ts`（空库空桶完整解密还原并核验 50 表计数、FK 与全部媒体 SHA-256）、`POST /api/internal/cleanup-expired`（独立核验当日备份清单存在且非零后才按 `LIMIT 500` 分批清理过期会话/限流/通知与 `>7d` `staged` 孤儿媒体）、`deploy/chengdu-cold-backup/` 与 `.github/workflows/disaster-backup.yml`。
- **Step 1 红队必测向量清单（不少于 50 条）**：
  - 外键违规插入断言（验证 `RESTRICT` 阻断删除有投稿作品、部分唯一索引允许多个 `user_id IS NULL` 历史匿名评委但拦截同 `user_id` 重复报名、`SET NULL` 正确生效）；
  - `proxy.ts` 30+ 路由×角色×状态矩阵断言（含伪造 HMAC 头返 `404`、超时 `6s` 签名返 `404`、`?next=//evil.com` 拦截、登录态公开页 `Vary: Cookie` 且无误挂 `X-Robots-Tag: noindex`）；
  - FTS5 跨句伪短语拦截（如 `「……帕。尔克蒙……」` 因 `_s_` 哨兵绝不命中 `"帕尔 尔克 克蒙"`）、数汉混排 `第3届破晓`、单字 `%` 通配符注入转义测试；
  - 上传 SVG 拒绝、ZIP 炸弹阻断、EXIF GPS 归零、白底图 `is_bright=1` vs 暗图 `is_bright=0`、`330s` 租约过期回收与旧 `fencing_token` 拒绝写入；
  - 本地空库空桶跑通 `backup-disaster` → `restore-verify` 往返 100% 字节与哈希一致。

---

### 【P2】身份与 13 平面马甲隔离、PostCSS `ws-` 沙盒、长篇分章与下架收拢

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-core`（`feat/core`，执行前先 `git rebase main`；本阶段跑绿合入 `main` 后再由 Carbon 一步直连真库开发 UI）。
- **必读规格**：`03-identity-authors.md`（§3.1–3.2, §4 R1–R3, §5.1–5.5, §8）、`04-works-studio.md`（全文）。
- **实现清单**：
  1. **身份鉴权、双层防 DoS 与账号生命期（`src/server/{auth,actions/identity}`）**：
     - Node 原生 `crypto.scrypt` 密码哈希；`invite_codes` 单条条件更新 `WHERE used_count < max_uses` 并发零超发；管理员签发 `15` 分钟一次性重置口令（重置成功吊销全部历史会话）；自助改密保留当前会话、踢出其余设备。
     - `auth_rate_limits` 双层防 DoS：`user_ip:<username>:<ip_sha256>`（15m 5 次锁 15m）+ `ip:<ip_sha256>`（15m 20 次锁 15m），纯 `user:<username>` 仅记告警绝不跨 IP 锁死真实管理员；`action_rate_limits` 通用分布式限流中间件（覆盖保存作品、评论、认领等全部 UGC 写动作）。
     - 账号 `suspended`（封禁）与 `deactivated`（退社软注销，保留 `users` 行防破坏历史外键）：同短事务清空全部 `sessions`、`reset_token_hash`、RSS 令牌并自动 `rejected` 待审认领，同时响应双清 `ps_session` 与 `ps_logged_in=1`。
  2. **多笔名、`strictly_isolated` 13 平面零泄露与历史认领（`src/server/{queries,actions}/authors`）**：
     - 支持 `public_grouped` 与 `strictly_isolated` 切换（联动刷新同账号全部 `public_grouped` 书房缓存标签 `author:<slug>`）；**13 平面零泄露铁律**：主号书房 HTML、主号作品 RSS、账号级个人通知 RSS、作品详情 JSON、评论 `(作者)` 徽标、全文检索、OG 图、归档筛选等任何序列化出口严禁泄露 `strictly_isolated` 关联（隔离马甲可独立签发马甲专属通知 RSS 令牌）。
     - `GET /api/private/author-ownership/[slug]`（带 `withPrivateNoStore()`，仅当前登录用户拥有该笔名时返 `{ isOwner: true }`）；历史笔名认领并发部分唯一索引保护，核准一人后同 `author_id` 其余 `pending` 自动转 `rejected` 并写通知（`authors.is_claimable = 0` 佚名/官方稿拒收认领）。
  3. **PostCSS 自由 CSS 无感 `ws-` 沙盒编译器与 HTML 消毒器（`src/lib/server/{workskin-sandbox,html-sanitizer}.ts`）**：
     - HTML 消毒：将非 `ps-block-*` / 非 `ps-align-*` 作者自定义 class 与 id 双向自动重写为 `ws-*` 前缀（阻断 `<div class="fixed inset-0 z-50 bg-black">` 等 Tailwind 类名逃逸）；仅放行合法 `lang` 属性与白名单 `data-bright`、`data-dim`、`data-no-dim`、`data-paperize`（剥离一切 `data-evil` 与内联事件）；含 `/heimu` 自动标记。
     - PostCSS AST 沙盒：直接输出构建期 `.work-skin-canvas` 作用域化选择器（**严禁使用失效的 `@supports not (selector(:scope))`**）；`position: fixed` 自动降级为 `sticky`/`relative` 并记录告警；明文封禁剥离 `@import`、`@font-face`、`@property`、`@page`、`@media`、`@counter-style`、`@view-transition`、`@layer` 及 `html`、`body`、`:root`、`:has()`、`[data-theme]`、`[class*="ps-"]`、`.ps-system-ui` 选择器；`@keyframes` 自动加 `ws-<workId>-` 前缀；限制极端 `filter: blur(>24px)` 与 `>3` 层 `box-shadow`；`url(...)` 仅允许本篇 `/api/media/works/<thisWorkSlug>/*` 白名单（拦截外部 `cursor: url(...)` / 背景图探测）；检测 `follow_site` 下只写死 `color` 未设背景色的对比度风险并返回编辑器告警。
  4. **作品生命周期、`.docx` 导入、分章/草稿隔离与 D22 下架收拢（`src/server/{queries,actions}/works`）**：
     - `docx-importer.ts`：`mammoth` + OOXML 脚注提取，居中诗行转 `.ps-align-center`（零内联 style），脚注转 `sidenotes_json`，内嵌图片走 `media_assets`（剥 EXIF、标 `is_bright`、存 `<randomUuid>.<ext>`）。
     - 长篇 `work_chapters`（独立提交不重载全书，自动维护 `toc_json` 与汇总净字数 `countNetWords`；`work_revisions` 按 `(work_id, chapter_id)` 分组保留 30 条常规快照 + 里程碑版，支持单章 Diff 与回滚）。
     - 已发布作品在线修改写入独立 `work_drafts`（新传插图 `media_assets.scope = 'draft_only'`），「发布更新」强校验整型 `works.version` 乐观锁（过期返 `409`），合并时原子翻转插图 `scope = 'published'`、写完整快照并清草稿；作品一旦首次发布或交稿封存（`submitted_sealed`），**`works.slug` 永久锁定不可更改**。
     - 撤稿与 D22 下架：① 仅允许发布 `≤ 15` 分钟、零评议/零评论/零标记/零气泡且未绑定活动投稿的非活动公开稿一次性自助撤回至 `draft`；② 删除未发布 `draft` 时严禁直删 R2，仅将独占媒体置为 `status = 'staged'` 交 7 天清理任务回收；③ 管理员执行 D22 转 `members_only` 时，同一短事务级联更新 `work_chapters`、单条 SQL 翻转 `search_documents`（含 `related_work_id` 分章/评议/讨论摘句免重分词）、写入 `clock.excluded_work_ids`、登记 `site_settings['cache.pending_tags']` 并立即 `updateTag`。
     - 文末互动：`work_marks`（点赞与想读/在读/已读点格子）、单层扁平 `comments`（已有 `parent_comment_id` 再挂子回复返 `400`；`(作者)` 徽标仅在显式选用已揭面作者或隐名期勾选 `#阶段编号 (作者)` 时点亮，严禁按 `user_id` 自动推断；存在子回复时软删置空占位）及 `GET /api/private/work-state/[slug]`。
- **Step 1 红队必测向量清单（不少于 50 条）**：
  - 50+ 条恶意 CSS/HTML 逃逸夹具 `tests/fixtures/p2-workskin-vectors.json`（覆盖 `04 §8` 全部攻击面：Tailwind 类名注入、8 类禁令 At-Rule、`/heimu` `!important` 覆盖尝试、外部 `url()` 信标、`position: fixed; z-index: 99999`、伪类逃逸等）；
  - `strictly_isolated` 马甲跨全部输出接口零字节关联断言；邀请码 20 并发抢注仅 1 成功断言；`works.version` 并发 `409` 乐观锁断言；16 分钟或有 1 条互动作品拒撤 `draft` 断言；D22 下架 0 秒撤权与免重分词级联断言。

---

### 【P3】816 份历史作品离线迁移、全文检索、文学时钟、动态 OG 与发现接口

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-core`（`feat/core`）。
- **必读规格**：`10-legacy-migration.md`（全文，重点聚焦作品、WXR 与文学时钟部分）、`09-home-archive-discovery.md`（§3.0–3.4, §4 R1/R3/R4, §5, §8）。
- **实现清单**：
  1. **`tools/legacy-migration` 离线三阶段清洗管线与本地真库导入**：
     - 源路径：`E:\Tzimtzum\通向无地\破晓相关`（100% 只读访问！）。
     - **Stage 1（干跑盘点与 PII 深扫）**：扫描 816 份文件（跳过 `~$` 锁文件、跳过第 9 届 8 份词频统计表、跳过第 7 届加密 `.rar.hxd` 取同目录解密稿；使用纯 WASM `node-unrar-js` 按 `GB18030` 内存提取 `第四届破晓.rar` 内散落稿件）；扫描正文、脚注、批注与 OOXML `docProps` 中的 QQ 号/手机号/系统实名分级 PII 并剥离高危项；输出 `migration_manifest_preview.html` 核对报表与 `overrides.yaml` 人工修正钩子。
     - **Stage 2（标准化转换与打包）**：提取 `.docx`（含 OOXML `w:txbxContent` 文本框、OMML 公式与脚注转 `sidenotes_json`）、`.doc`/`.rtf`/`.txt`（编码自动识别防乱码）、PDF/组图；对去空白标点后纯外文段落自动补标对应 `lang="en"` 等属性（中英混排段不误标，D34）；解析 `网站残骸.xml` 生成归一化 `legacy_redirects`（无乱码、无尾斜杠、支持 `?p=<id>` 301）并将历史嵌套旧评拍平为单层（带 `@原评论者` 前缀，`comments.user_id = NULL`）；抽取带时间戳的公开作品句子生成 `literary-clock.json`（100% 携带有效 `workId`）；所有实体主键采用固定命名空间 + `legacy_source_id` SHA-256 截断映射的 **26 位 Crockford Base32 确定性类 ULID**；历史公开稿统一置 `visibility = 'published'`、`allow_robots_index = 0`、`work_authors.is_revealed = 1`，佚名/官方稿置 `authors.is_claimable = 0`。
     - **Stage 3（`import-bundle.ts` 幂等入库与 `verify-migration.ts`）**：支持防覆盖锁（不回退人工已认领、`bio_markdown`、新修订或已转 `members_only` 状态）与 `site_settings['migration.frozen_phases']` 护栏，记录 PITR UTC 基线锚点与 `migration-r2-delta-*.jsonl` 差量清单；**在本阶段直接在本地 `.local-data/local.db` 与 `.local-storage/` 连续跑两轮完整作品/WXR/时钟导入，并运行 `verify-migration.ts` 全绿通过**（使后续 Carbon 开发直接拥有真实的十年文学馆藏数据！）。
  2. **发现、检索、协议流与动态 OG 接口（`src/server/queries/discovery` & `src/app/api/*`）**：
     - 门廊与首页缓存查询：`getPrologueCachedData()`（`'use cache'` + `cacheTag('prologue')`）、`getHomePageData()`（`'use cache'` + `cacheTag('home')`）、`getWanderPoolData()`（`'use cache'` + `cacheTag('wander')`）、`getArchiveWorks(filters)`（支持 `include_*` / `exclude_*` 互斥 `Exclude` 优先，旧 `?track=` 301 重定向；按作者筛选强制 `wa.is_revealed = 1`，`exclude_author` 用 `NOT EXISTS (... AND wa.is_revealed = 1)` 防差值泄露隐名稿归属）。
     - `GET /api/search`：按 **`作品`、`作者书房（authors）`、`评议`、`书评`、`词条`、`讨论`、`共读章节`** 7 个公开/受控分组 + 登录成员专属 **`我的气泡与笔记`** 私有分组返回，带 `plain_excerpt_text` 自然高亮定位区间与 `is_spoiler_zone` 标记，严格过滤 `is_revealed = 0` 真名与 `strictly_isolated` 关联。
     - `GET /api/literary-clock`：按传入时区匹配 `HH:MM` 或十二时辰句，实时剔除 `clock.excluded_work_ids` 与 `members_only` 作品，空语料返内置兜底句，带 `public, s-maxage=60, stale-while-revalidate=300`。
     - `GET /api/og`（强制 `export const runtime = 'nodejs'`）：基于 Satori 渲染 `1200×630` 昼间和纸 `#FAF8F4`「迷你排印封面」（顶 `4px` 主墨或 `--ev-accent` 栏头线、`64px` 边距、左上 `30px` 眉题含 `<TrackGlyph />`、中部 `72–88px` 源流明体标题最多 2 行 + `32px` 笔名或隐名代号、右下 `48px` 朱砂飞鸟圆印）；实现 `og-display-subset.ttf` + 冷僻字分片动态注入二级防豆腐块兜底；私有/封存/灰测目标仅返通用素笺「破晓内部馆藏 · 需受邀登录阅览」并附 `withPrivateNoStore()`。
     - RSS 与 Sitemap：`GET /api/feed/{works,salon,authors/[slug]}`（隐去未揭面真名、禁输出 `members_only` 与隔离关联）及 `getSitemapEntries()`（仅含 5 个白名单公开索引页与显式 `allow_robots_index = 1` 的公开作品/书房）；管理员保存 `site.copy_overrides`（白名单键名与长度校验，按命名空间精准 `updateTag`）与 `prologue.epigraph_pool` 的 Server Actions。
- **Step 1 红队必测向量清单**：
  - 历史导入两轮幂等一致性断言、高危 PII（QQ/手机号）扫描命中数 `=== 0` 断言、`exclude_author` 不误杀未揭面稿且不泄露差值断言、冷僻字标题 `/api/og` 无缺字渲染与私有作品 `/api/og` 零标题泄露断言、`/sitemap.xml` 零私有 URL 泄露断言。

---

### 【P4】正赛状态机、盲审封堵、双轨 ExcelJS 评议互导、提问箱与历史评议导入

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-core`（`feat/core`）。
- **必读规格**：`05-events.md`（§3.1, §4 R1–R3/R6 盲审部分, §5.1–5.4, §8）、`06-reviews-askbox.md`（全文）、`10-legacy-migration.md`（评议 `.xlsx` 与第 3 届 `.txt` 部分）。
- **实现清单**：
  1. **赛事生命周期状态机与盲审 5 类侧信道封堵（`src/server/{queries,actions}/events`）**：
     - 状态机有向图（`prep → writing → review → talk → archived`）：人工主控 + 服务端 UTC 时间守卫（`<= writing_deadline_at` 精确到毫秒归正赛，`> 1ms` 自动归入外场赛道且 `initial_submitted_at` 首次锁定永不可改）；`events.version` 乐观锁；无投稿才允许 `writing → prep`；延长截稿时间后受控审计窗口内可 `review → writing`；揭面进入 `talk`/`archived` 后永久不可逆（仅非参赛 `admin` 可追加只读审计日志 `errata_log_json`）。
     - `GET /api/internal/cron/events-tick`（`GET` 方法 + `CRON_SECRET`）：执行到点软提醒（幂等记录 `events.cron_notified_flags`）、`blind_release_mode = 'at_deadline'` 到点批量将 `submitted_sealed` 原子翻转为 `published`、以及扫描 `works.needs_search_reindex = 1` 兜底重试回写 FTS5。
     - **盲审零侧信道与利益冲突锁**：未揭面期隐藏 `created_at` 与秒级 `initial_submitted_at`、强制不可变随机 `slug`、随机 4 位码 `#W26-7K3M`、按 `SHA256(event_id + work_id)` 确定性伪随机排序；参赛/在名册/任教练的 `curator` 与 **`admin`** 自动降级为盲态只读且阻断访问他人 `submitted_sealed` 稿件与揭面按钮；`prep → writing` 校验至少 1 名非参赛托管结算人；揭面事务批量置 `is_revealed = 1`、翻转 `askbox_items` 的 `'answered_held' → 'answered_public'`、置 `works.needs_search_reindex = 1` 并在 `after()` 分批回写 FTS5、写入 `cache.pending_tags` 刷新缓存。
  2. **活动评议、引述重定位与双轨 ExcelJS 互导（`src/server/{queries,actions}/reviews` & `src/lib/server/xlsx-bridge.ts`）**：
     - 主评 CRUD（整型 `reviews.version` 乐观锁，净字数 `≥ 600` 自动标 `is_long_review = 1`；软删保留历史折叠归档，点阵盘与 `.xlsx` 仅映射 `deleted_at IS NULL` 当前有效主评防自然键冲突）；三态通过票 `pass | fail | abstain`（服务端防给本人及名下 `strictly_isolated` 马甲投票且错误提示不掉马；全票亦不自动标入围，须策划人手动确认 `advancement_status`）；独立表 `review_seconds` 并发附议零锁冲突；严格单层扁平 `review_postscripts`（禁嵌套）。
     - `review_citations` 解析与维护：提取跨篇引述 `> 引自 @<马甲>《<篇名>》：<片段>` 写入 `quote_prefix`/`quote_suffix`，编辑保存自动清理已删引文防幽灵计数，原评改稿时复用 `rebindTextAnchor` 重定位或降级展示 `(原文已修订)`，原评删除置 `to_review_id = NULL` 显示 `[原评议已移除]`。
     - **`xlsx-bridge.ts` 双轨互导**：① 前台公开阅览版（无 `_ps_meta` 隐藏表、剥离 `members_only` 作品评议）；② 编务互导工作簿（`_ps_meta` 存实体确定性键但**严禁存 `user_id`**；主评与附言/附议以 `\n─── [破晓附栏] ───\n` 分隔防正文 `---` 截断；导出对 `= + - @ \t \r` 及前导空白公式前缀强制加防注入单引号，导入时无损剥离零累加；茶水间自由帖凭 `import_dedup_hash` 幂等防重；产出结构化 Diff 预览供确认入库）。
  3. **和纸提问箱与实时 Shadowban（`src/server/{queries,actions}/askbox`）**：
     - 仅限登录 `member` 投递（`≤ 1000` 字，单用户对同一目标单日限 `3` 条，第 `4` 条返 `429`）；被 `askbox_mutes` 拉黑者投递一律返 HTTP `200`，发信通知、作者抽屉、`/inbox`、RSS 全链路用 `NOT EXISTS (SELECT 1 FROM askbox_mutes ...)` 实时过滤（兼容合写作品单作者屏蔽与事后拉黑/解封即时生效）；合写回答校验 `expectedVersion` 防静默覆盖；支持一键暂停收问与批量归档。
  4. **历史 84 份评议 `.xlsx` 与第 3 届 `.txt` 迁移入库**：在本地 `local.db` 导入历届正赛评议表（适配行列转置表、剔除 QQ 列、支持 1–3 届 `user_id = NULL` 匿名评委槽）。
- **Step 1 红队必测向量清单**：
  - 盲审抓包 DTO 零 `user_id` / 零 ULID / 零精确时间戳 / 参赛 `admin` 访问 `submitted_sealed` 返 `403` 渗透测试；
  - ExcelJS 含 `---`、`=SUM(1,2)`、`+cmd`、`@HYPERLINK`、`\t=1`、跨篇引述、软删重写主评、茶水间帖的**三轮连续导出→导入往返字节级无损断言**；
  - 评委自投隔离马甲拦截且不泄密断言、提问箱第 4 条 `429` 与合写单方 Shadowban 精确可见性断言。

---

### 【P5】流式 EPUB 拆章、四入口双分支防剧透、共读气泡与站内信箱

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-core`（`feat/core`）。
- **必读规格**：`07-reading.md`（全文）、`03-identity-authors.md`（§3.3–3.4, §4 R4, §5.6, §8）。
- **实现清单**：
  1. **`epub-splitter.ts` 流式拆章与版权紧急下架（`src/lib/server/epub-splitter.ts` & `src/server/actions/reading`）**：
     - 基于 `fflate` 流式解析 `.epub`（检测 `META-INF/encryption.xml` 立即拦截 DRM 加密书；支持单文件 `#fragment` TOC 切章与 URL 编码图片路径解码）及 `GB18030`/UTF-8 `.txt` 智能分章。
     - 提取章节插图经 `sharp` 剥 EXIF、**强制读取并向章节 HTML `<img>` 标签写入固有 `width` 与 `height` 属性防阅读端 CLS**，落盘 `private-media/books/<bookId>/<randomUuid>.<ext>` 并写入 `media_assets.chapter_index`；重拆章时按章节序号稳定复用既有 `reading_chapters.id` 保护既有气泡不丢失。
     - 后台发书强制登记 `copyright_basis`；触发 `status = 'taken_down'` 时章节页、插图、FTS5 检索与关联书评 0 秒全阻断。
  2. **报名、单调离线进度合并与四入口双分支防剧透铁律（`src/server/queries/reading`）**：
     - 离线/切后台 `sendBeacon` 进度上报采用**服务端单调递增合并**（`MAX(existing.last_chapter_index, incoming.chapter_index)`，除非用户显式点击「重置阅读进度」），防止旧标签页乱序回放导致防剧透锁倒退。
     - 章节页面、`GET /api/private/media/books/[bookId]/[file]`、气泡列表、`GET /api/search` 四大入口严格共用双分支 SQL 门禁（确保 `concluded_members_readonly` 结营后未报名成员可只读，但**已报名且开启 `spoiler_lock_enabled = 1` 的慢读成员仍被严密锁定在本人 `last_chapter_index` 之内，绝不短路泄密**）；公开 `/reading/[slug]` 缓存查询严禁携带报名用户名单或进度矩阵。
  3. **双轨共读气泡与长篇书评（`src/server/actions/bubbles`）**：
     - `margin_bubbles` 支持 `target_type: 'work' | 'work_chapter' | 'book_chapter'`；作品/章节修订时调用 `rebindTextAnchor` 自动重绑偏移或安全降级为文末历史留批；回应与轻表态分别写入独立关系表 `margin_bubble_replies` 与 `margin_bubble_reactions`（并发零覆盖）；`reading_essays` 公开发表时服务端硬校验引用原书原文总字数 `≤ 1000` 字，支持 `max_spoiler_chapter_index` 按读者进度折遮。
  4. **本人私密抽屉、站内信箱与个人/马甲通知 RSS（`03`）**：
     - 私密抽屉（本人未公开草稿、私密划线笔记、收藏摘句，100% `withPrivateNoStore()`）；`notifications` 统一触发器（被评议、被引述、新附言、新提问、气泡回应；入库 `excerpt ≤ 100` 字，脱敏隔离马甲与隐名状态）；签发账号级个人通知 RSS 与 `strictly_isolated` 马甲独立通知 RSS（剥离 `members_only` 与已删摘要，带 `noindex`）。
- **Step 1 红队必测向量清单**：
  - DRM EPUB 拦截、单文件 `#fragment` 拆章、`<img>` 固有宽高注入断言；结营态 `concluded_members_readonly` 下已报名读到第 3 章开锁成员访问第 4 章正文/插图/气泡/检索 4 入口全阻断断言；多端旧进度乱序上报不倒退断言；长评引用 `1001` 字阻断断言；并发 20 气泡回应零丢失断言。

---

### 【P6a】五维特活原子引擎、BP 词池与双阵营对决底座、历史特活导入

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-core`（`feat/core`）。
- **必读规格**：`05-events.md`（§3.2–3.3, §4 R4–R6, §5.5–5.8, §8）、`10-legacy-migration.md`（历年特活表格部分）。
- **实现清单**：
  1. **五维正交原子能力校验与 `rule_snapshots` 服务端独立复算**：
     - 保存 `capabilities_config_json` 时强制执行 `05 §R4` 合法组合矩阵校验（如开 `faction_bp_battle` 未配 `bp_tag_pool + stage_anonymous + match_approval_vote` 直接返 `400`）；子轮次未配 `accent_key` / `emblem_asset_key` 自动继承 `parent_event_id`，根特活未配 `emblem_asset_key` 按 UTC 月份回退（`10–3` 月 `'owl'` / `4–9` 月 `'compass'`），非法枚举或旧撞色对返 `400`。
     - `rule_snapshots` 支持 `crisis_traits` 与 `bp_tag_pool` 双模式克隆不可变快照；交稿 API 忽略客户端上传字数或分数，**服务端独立复算 `mutexGroup`、`requiresIds`、`countNetWords` 与 `evaluateScoringExpr`**（辅助比值探针仅作提示不阻断；硬违例返 `400`）。
     - 实装 `keyword_pool` 抽词、`derangement_blind_draw` 无自环盲抽、`cowrite_pairing` 与 `cowrite_glossary` 同队共享词表、`two_stage_prompt_vote` 提案投票，并完整保留二期画板数据库 JSON 字段。
  2. **双阵营 Tag BP 对决与动静分离无记名投票（D30、D54）**：
     - `bp_tag_pool` 动态消耗派生：每组锁定的 3 个成组必写 Tag 自动标为已消耗，BP 中被 Ban 掉的 2 个 Tag 留在可用池并支持跨父子轮次继承与人工覆写；主教练暗牌选组突袭交稿服务端校验突袭次数上限。
     - 无记名按篇赞成票 `event_match_votes`：显式幂等 `action: 'add' | 'remove'`（`INSERT OR IGNORE` / `DELETE`），同组可投多篇、允许自投、接入 `action_rate_limits` 限流、**不触发全页 `updateTag`**，且任何序列化器严禁输出 `voter_user_id`；实装动静分离票数接口 `GET /api/events/[slug]/vote-counts`（`s-maxage=3, stale-while-revalidate=10`，对未登录访客将 D22 下架作品替换为脱敏占位行）。
     - 揭面结算：系统预填建议阵营加分 → 非参赛组长/策划人复核可改分 → 幂等翻牌入账（防双击重复加分）。
  3. **历史特活表格迁移导入**：将历年特活数据导入本地 `local.db`。
- **Step 1 红队必测向量清单**：
  - 非法五维组合 `400` 拦截、伪造客户端算分交稿阻断、`process.exit()` 算分表达式拦截、Ban 词回池跨轮继承、教练超限突袭拦截、未揭面零 `faction_key`/`is_coach_ambush`/`voter_user_id` 泄露、并发双击结算不重记账断言。

---

### 【P6b】公共讨论室 `/salon`、世界观共创馆 `/lore` 与合订本后端支撑

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-core`（`feat/core`）。
- **必读规格**：`08-salon-lore.md`（全文）、`09-home-archive-discovery.md`（§4 R2 合订本部分）。
- **实现清单**：
  1. **公共讨论室 `/salon`（`src/server/{queries,actions}/salon`）**：
     - 支持 `[漫谈] / [摘句] / [手账] / [提案]` 四签与单层 `salon_replies`（二级嵌套返 `400`）；默认置顶优先 + `last_activity_at` 排序（支持切发帖时间）；`[提案]` 流转 `open → adopted / archived`；发帖后 `30` 分钟内可编辑（超时返 `403`）。
     - 摘句安全联动：从作品摘句写 `source_work_id`（D22 下架时 O(1) 级联转 `members_only`），未揭面作品摘句强制隐去真实笔名，**严禁将 `/reading` 共读章节内容摘入 `public` 公开讨论流**（仅允许存私密抽屉或 `members_only`）。
  2. **世界观共创馆 `/lore`（`src/server/{queries,actions}/lore`）**：
     - 联动 `proxy.ts` 与 `/api/media/lore/[universeId]/[file]` 严格执行三态门禁（`teaser_gray_test` 下非白名单访问 `/lore` 返 `200 + noindex`，访问深层词条与配图返真 `403`；`archived_readonly` 下普通成员写接口返 `403`）。
     - 词条编修：`curators_only` 正典词条拒普通 `member` 写入（返 `403`）；`apocrypha` 演绎词条开放成员编修；校验整型 `lore_entries.version` 乐观锁（并发冲突返 `409`），每次修改生成含完整元数据的 `lore_revisions` 快照并自动裁剪保留最近 30 条，支持管理员无损回滚；提供单层 `[[词名]]` 解析查询（防互指死循环，关联未揭面或剧透作品自动脱敏折叠）及二期反链字段预留。
  3. **合订本数据拉取与竖排归一化转换器（`src/lib/server/anthology-normalizer.ts`）**：
     - 提供公开合订本批量取稿接口（自动剥离作者自由 CSS、将 `quiet_poetry` 竖排诗 HTML 安全归一化为居中横排诗行、校验仅输出 `visibility = 'published'` 公开稿并转换插图为只读 CORS 安全源）。
- **Step 1 红队必测向量清单**：
  - 灰测非白名单穿透词条/配图真 `403` 断言、31 分钟编辑讨论帖阻断断言、共读摘句发公开流阻断断言、词条并发编辑 `409` 与第 31 条快照裁剪及回滚无损断言、循环双链 `A ↔ B` 不死锁断言。

---

### 【P7】云端真环境切换与四项破坏性终审演练

- **工作目录与分支**：`e:\Tzimtzum\powlshaw-core`（`feat/core`）。
- **必读规格**：`00-master.md`（§7 P1 & P7 门禁）、`01-platform.md`（§4 R2/R8, §8）、`10-legacy-migration.md`（§8.2 PITR 回滚演练）。
- **实现清单**：
  1. 在人类注入真实 Turso Cloud（`hkg1`/`sin1`）、Cloudflare R2 三私有桶与成都轻量节点凭证后，跑通真实云端五闭环与全量 816 份历史档案上云导入，并演练一次「断网续跑 + Turso PITR 回滚 + `migration-r2-delta-*.jsonl` 孤儿对象清理」。
  2. 编写并执行自动化破坏性压测套件 `tests/p7-destructive-drills.test.ts`：
     - **演练 ①**：过期/封禁 Cookie 降级 `guest`、登录态公开页 `private, no-store + Vary: Cookie` 零跨用户缓存污染、D22 热缓存下架 0 秒撤权；
     - **演练 ②**：`25 MB`（及 `50 MB`）大体积 EPUB 上传中途强杀 Worker，验证 `330s` 租约回收、`fencing_token` 拦截旧进程延迟写回与 `staged_media_keys_json` 清理；
     - **演练 ③**：全链路盲审渗透扫描（HTML、API、RSS、OG、FTS5、媒体 URL、参赛 `admin`/`curator` 后台只读锁零泄露）；
     - **演练 ④**：从 `powlshaw-backups` 拉取真实 `disaster-YYYYMMDD.tar.zst.age` 与 `cas/*.age` 在全新隔离空库与空桶执行 `restore-verify.ts`，断言 **50 张表记录数、`PRAGMA foreign_key_check`、全文检索与全部正式媒体 SHA-256 100% 一致**。
