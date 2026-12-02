# PowlShaw（破晓）仓库工程契约与多代理协同规则

> 规格真相源：`docs/superpowers/specs/v5/00-master.md` 至 `10-legacy-migration.md`（**V5.10.1**）及 `docs/superpowers/specs/2026-12-02-powlshaw-v5.10.1-audit-and-tri-model-plan.md`。任何实现不得违背总纲红线与模块规格。

---

## 1. 仓库状态与技术栈版本锁

- **旧仓废弃红线（`D03`）**：当前分支中既有的 `v0.3.0`（`apps/web` 内 Hono 代理、`@vercel/blob` 与 `next@16.3.4`）在 Phase 0 / P1 清空重建，**不做旧代码或旧库迁移**；唯一历史数据来源是本地 `E:\Tzimtzum\通向无地\破晓相关`。
- **生产唯一架构（`D06`）**：`Vercel Functions`（Node 24 LTS / Fluid Compute）+ `Turso Cloud (libSQL)` 单主区 + `Cloudflare R2` 三私有桶（`staging` / `media` / `backups`）+ 成都只读冷备节点。
- **Phase 0 锁定版本与特性**：
  - `node`: **24 LTS**（`D25`）
  - `next`: **`16.4.5+`**（启用 `cacheComponents: true` / `'use cache'`；**严禁使用已弃用的 `experimental.authInterrupts`**，无权拦截统一由 `src/proxy.ts` 首字节重写至 `/_forbidden` 返真 `403`）
  - `react` / `react-dom`: **`19.3+`**（优先使用官方 `<ViewTransition>` 与 `<Link transitionTypes>`，降级桥接须用 `Promise + useLayoutEffect(pathname)` 且严禁隐藏 DOM 持有同名 `view-transition-name`）
  - `tailwindcss`: **v4**（必须使用 **`@theme inline`** + `--spacing-*` 命名空间，严禁普通 `@theme` 在 `:root` 静态冻结暗色令牌或内书局部 `em`）
  - `drizzle-orm` + `@libsql/client` + `zod` + `postcss` + `sharp` + `exceljs` + `fflate`
- **Next.js 16 内部文档校验**：继承 `apps/web/AGENTS.md` 规范，编写 App Router、`cacheComponents`、`proxy.ts` 或 `<ViewTransition>` 代码前必须查阅 `apps/web/node_modules/next/dist/docs/`（存在时）。

---

## 2. 双 `git worktree` 物理目录写权红线

严禁两个 Agent（DSH 与 Antigravity）在同一工作树接力修改。主仓保持干净 `main` 分支，并行开发必须拆分为两棵独立 `git worktree`：

### 2.1 共享冻结契约（主控修改 · 双端只读）

| 路径 | 职责 | 修改规则 |
| --- | --- | --- |
| `packages/contracts/**` | Drizzle 导出类型、Zod Schema、API 响应 DTO、`cacheTag` 枚举、`CopyOverrideKey` 白名单联合类型 | **仅在 Phase 0 或契约冻结窗口于 `main` 修改并提交**；常规业务开发期双端 worktree 只读消费；`main` 契约更新后双端立即 `git rebase main` |
| `AGENTS.md`、`docs/superpowers/specs/**`、`docs/handoff/**` | 架构规则、V5.10.1 规格、阶段工单（`pX-dsh.md` / `pX-ag.md`） | 由主控或上游规格审计统一维护，禁止业务编码分支擅自修改规格条款 |

### 2.2 Core Worktree（`../powlshaw-core` · DSH / GPT-6.2 Sol 独占）

仅可在 `../powlshaw-core` 写入以下路径，**禁止触碰 UI 路由组、组件、样式与词典**：

- `packages/db/**`（50 张表 Drizzle Schema、Turso/`libSQL` 客户端、迁移与 FTS5 辅助）
- `apps/web/src/server/**`（`storage/`、`auth/`、`queries/`、`actions/`、`cache/`）
- `apps/web/src/lib/server/**`（`workskin-sandbox`、`search-segmenter`、`xlsx-bridge` 等纯服务端逻辑）
- `apps/web/src/app/api/**`（含 `GET /api/internal/cron/events-tick`、`POST /api/internal/cleanup-expired`、`POST /api/internal/revalidate`、`/api/media/**`、`/api/private/**` 等全部 Route Handlers）
- `apps/web/src/proxy.ts`（及内部安全重写路由逻辑校验）
- `apps/web/scripts/backup-disaster.ts`、`apps/web/scripts/backup-sovereign.ts`、`apps/web/scripts/restore-verify.ts`、`apps/web/scripts/cleanup-expired.ts`、`apps/web/scripts/import-bundle.ts`
- `tools/legacy-migration/**`
- `tests/**`（Vitest 单测、红队安全测试、Schema/迁移验证）
- `deploy/**`、`.github/**`

### 2.3 UI Worktree（`../powlshaw-ui` · Antigravity 独占）

仅可在 `../powlshaw-ui` 写入以下路径，**禁止修改后端契约、Schema、`proxy.ts` 与服务端动作**：

- `apps/web/src/app/(prologue)/**`
- `apps/web/src/app/(editorial)/**`
- `apps/web/src/app/(book)/**`
- `apps/web/src/app/_forbidden/**`、`apps/web/src/app/_lore-teaser/**`（UI 渲染壳层）
- `apps/web/src/components/**`
- `apps/web/src/styles/**`（含 `tokens.css` 与 `@theme inline` 映射）
- `apps/web/src/lib/ui/**`（`bookbuilder`、`<ViewTransition>` 降级桥接等纯客户端逻辑）
- `apps/web/src/config/site-copy.ts`（D67 全站集中文案词典与默认短句池）
- `apps/web/assets/**`、`apps/web/public/**`
- `apps/web/scripts/build-fonts.mjs`、`apps/web/scripts/etching-process.mjs`、`apps/web/scripts/build-paper-grain.mjs`

---

## 3. 绝对不可违背的工程红线

1. **`proxy.ts` 与 `cacheComponents` 边界**：`x-ps-internal-user` 仅允许在 `<Suspense>` 动态边界内的只读渲染路径复用（禁止在顶层 Layout 直接读取 `headers()` 破坏全站静态壳预渲染）；**所有 Server Actions 与写 Route Handlers 必须直接调用 `getSession()` 验库**。登录与注销/过期/封禁清除 `ps_session` 时必须同步维护 `ps_logged_in=1` 存在标志 Cookie。
2. **门廊 `/` 与 `'use cache'` 解耦（`D66`）**：`'use cache'` 仅缓存 `prologue.epigraph_pool` 短句池数组与馆藏总数，随机抽句下沉至轻量客户端组件（预留 `min-height: 2 --lh` 防 CLS）或独立 `<Suspense>` + `connection()` 边界。
3. **盲审侧信道零泄露（`P0-06`、`P0-08`、`D54`）**：
   - 作品首次发布或交稿封存（`submitted_sealed`）后 **`works.slug` 不可变更**；
   - 对外媒体路由 `/api/media/works/[workRef]/[file]` 与 `/api/private/work-state/[slug]` 统一使用不可变 `works.slug`，未揭面与 `submitted_sealed` 状态严禁暴露或允许按 `workId` 查询；
   - 全站正式媒体文件名统一采用纯随机 UUIDv4 / nanoid（`<randomUuid>.<ext>`），严禁使用含毫秒时间戳的 ULID；
   - `submitted_sealed` 封存稿在截稿前对参赛/在名册/任教练的 `admin` 同等返回 `403`。
4. **共读防剧透与命名校验（`P0-09`、`P0-10`、`P0-13`）**：
   - 共读门禁统一使用 `reading_books.status <> 'taken_down'` 及 `07` 双分支防剧透 SQL（绝不用 `concluded_members_readonly` 短路已报名慢读成员）；
   - `margin_bubbles.target_type` 必须覆盖 `'work' | 'work_chapter' | 'book_chapter'`；
   - `site_settings['lore.mode']` 枚举固定 `'hidden' | 'teaser_gray_test' | 'public_open'`，灰测态 `/lore` 入口页返 HTTP `200` + `noindex`，深层词条返真 `403`。
5. **Cron、缓存标签与检索一致性（`P0-02`、`P0-14`）**：
   - `GET /api/internal/cron/events-tick` 使用 `GET`（Vercel Cron 契约）+ `CRON_SECRET`；过期通知清理并入 `POST /api/internal/cleanup-expired`（受当日备份门闩保护）；
   - 揭面检索回写使用 `works.needs_search_reindex = 1` + `after()` 分批回写 `search_documents_fts` + Cron 兜底；
   - FTS5 Bigram 跨句哨兵使用 `unicode61` 保留词元 `_s_`；`cacheTag` 严格对齐 `01` 注册表；UI 文案禁止散落硬编码于 JSX，统一收口于 `apps/web/src/config/site-copy.ts`。
6. **反目标视觉红线**：全站 `0px` 直角、列表零封面图/缩略图/圆角卡片阴影；外刊层零图标、零纸纹、`3+9` 非对称骨架与三级线制；`CLS <= 0.01`。

---

## 4. 统一验证命令

- **Phase 0 起全仓门禁命令**：`pnpm verify`
  - 串联执行：`pnpm format:check`、`pnpm lint`、`pnpm typecheck`、`pnpm test`、`PRAGMA foreign_key_check` 断言及对应阶段的 Playwright / `culori` 对比度门禁。
  - *注：当前待废弃旧仓 `v0.3.0` 根 `package.json` 暴露的是 `pnpm check`，Phase 0 清空脚手架初始化时统一建立并锁定 `pnpm verify`。*
- **DSH Headless TDD 闭环铁律**：每次向 DSH 派发 `docs/handoff/pX-dsh.md` 任务，必须要求「先写失败测试 → 编写实现 → 跑通 `pnpm verify`（含边界/红队回归用例）全绿后提交」。
