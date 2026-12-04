# 01 平台底座与云端基础设施（V6.0.0）

> 阶段：P1 ｜ 依赖：无 ｜ 关联决策：D03、D05、D06、D10、D13、D16、D17、D22、D25–D28、D46、D51–D56、D58、D61、D66、D67
> 状态：draft (2026-12-04) ｜ 取代：`v5/01-platform.md` ｜ **V6 仅两处实质改动**：CSP `media-src` 放行 R2 媒体域以支持扉页音频；`color-mix()` 强制 `in oklab`。其余平台设计（三桶隔离、幂等上传、租约回收、限流、FTS5 保序、灾备）整体继承。

## 1. 目标与范围

本规格定义破晓（PowlShaw）全站共享的工程底座：仓库结构、**Vercel + Turso Cloud (`libSQL`) + Cloudflare R2** 唯一生产架构（及本地零云依赖开发适配）、数据库事务与外键契约、R2 三桶物理隔离与 `upload_jobs` 幂等上传状态机、会话与双层防 DoS 登录限流、`src/proxy.ts` 首字节权威门禁与真 HTTP `403` 控制、伴生表 + CJK Bigram 中文全文检索基础设施，以及三层异地加密灾备与分权清理。

**不在本模块范围**：业务领域表与业务逻辑归 `03`–`09`；离线历史档案清洗管线归 `10`；视觉设计与组件归 `02`。

## 2. 使用场景

1. 作为独立开发者，我要在同一套代码下使用本地 `file:local.db` 与本地目录模拟适配器零云依赖启动开发与快速单测，并在真实独立 Preview Turso + R2 环境执行预生产门禁验收。
2. 作为站点运维者，我要将生产环境唯一运行在 Vercel + Turso (`libSQL`) + R2 三私有桶上（Vercel 函数与 Turso 主库同区），不再维护境外 Docker Compose 双生产栈。
3. 作为管理员，我要通过「Turso PITR + 每日海外 `age` 加密完整灾备包（媒体按 SHA-256 去重增量、独立 `manifest`）+ 成都轻量服务器只读 `rclone` 拉取验校 + 低频脱敏主权归档」获得可验证的时间点灾备，能在空库空桶中完整还原全站账号、马甲与私密资产。
4. 作为平台架构师，我要把作品下架与私密访问做成「首字节权威可见性门禁」而非依赖缓存刷新，统一共读私有媒体路由为 `GET /api/private/media/books/[bookId]/[file]` 与默认 `≤ 25 MB`（Pro `50 MB`）EPUB 解析上限，确保私有稿件、草稿媒体、共读章节、私密抽屉与隔离马甲关联永不进入共享缓存或他人的搜索结果。

## 3. 界面与系统级端点

本模块不提供独立业务前台视图（仅提供内部 `/_forbidden` 外刊纸墨 403 渲染路由与 `/_lore-teaser` 弦月预告扉页路由供 `proxy.ts` 首字节重写；**二者均严格禁止公网直接访问——公网请求缺少有效内部 HMAC 签名头时直接返回 `404`，D52**），并暴露以下系统级端点与离线脚本能力：

- `GET /api/health`：健康检查，校验数据库连接、外键开启状态、ICU 中文分词能力与存储连通性，返回脱敏 JSON 状态。
- `GET /robots.txt`：动态生成爬虫协议。
- `GET /api/media/works/[workRef]/[file]`：作品媒体逻辑端点，以**不可变 `works.slug` 作为唯一对外 `[workRef]`**（未揭面或 `submitted_sealed` 封存期拒绝按 `workId` 查询，`<file>` 为纯随机 UUIDv4/nanoid），经 `media_assets` O(1) 实时查权威可见性（含草稿/待审作者与非参赛管理员细粒度鉴权）后签发 `120s` R2 Presigned GET `307`（或未授权返回 `401/403`）。
- `GET /api/media/lore/[universeId]/[file]`：世界观词条媒体逻辑端点（D51），经 `media_assets` O(1) 实时校验 `site_settings['lore.mode']`、`lore_universes.visibility_state` 及灰测白名单权限后签发 `120s` R2 Presigned GET `307`（灰测/私有态附 `withPrivateNoStore()`，无权返回 `401/403`）。
- `GET /api/private/media/books/[bookId]/[file]`：共读书籍插图鉴权端点（跨文档统一路由），经 `media_assets` O(1) 实时校验 `reading_books.status <> 'taken_down'`、07 双分支防剧透门禁（不短路已报名慢读成员）及 `media_assets.chapter_index` 章节级进度锁后，签发附带 `response-cache-control=private, no-store` 的 `120s` R2 Presigned GET `307`（响应附 `withPrivateNoStore()`）；纯私有抽屉附件走同域 `GET /api/private/media/drawer/[userId]/[file]`（仅本人放行）。
- `POST /api/desk/uploads/presign`、`POST /api/desk/uploads/commit` 与 `GET /api/desk/uploads/[jobId]`：基于 `upload_jobs` 的临时桶预签名直传、事务外幂等校验提交及上传/解析进度轮询端点（返回 `status`、`progress_json`、`result_json` 或失败原因，D53）。
- `POST /api/internal/revalidate`：进程外缓存刷新端点，校验 `Authorization: Bearer ${REVALIDATE_SECRET}`，接收 `{ tags: string[] }` 在服务端循环执行 `revalidateTag(tag, { expire: 0 })` 并顺带排空 `site_settings['cache.pending_tags']`。
- `POST /api/internal/cleanup-expired`：独立鉴权的受控过期数据清理端点（D52），校验 `Authorization: Bearer ${CLEANUP_SECRET}` 并由**服务端独立查验 R2 `powlshaw-backups` 当日备份对象存在性与校验和**后，更新 `site_settings['backup.last_verified_at']` 并在应用服务端持写凭证按批执行过期会话/限流/通知与孤儿对象清理，实现与备份只读凭证的物理分离。

### 3.1 全局安全响应头规范（V5.7 新增）

所有页面与 API 响应由 `next.config.ts` `headers()` 与 `src/proxy.ts` 统一注入以下最小权限安全响应头（不因路由类型遗漏）：

| 响应头 | 规范值 | 说明 |
| --- | --- | --- |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://<r2-media-endpoint>; font-src 'self'; connect-src 'self' https://<r2-staging-endpoint> https://<r2-media-endpoint>; worker-src 'self' blob:; media-src 'self' https://<r2-media-endpoint>; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` | 兼容自托管 WOFF2 字体、单篇装帧消毒后内联 `<style>`、R2 预签名直传（`staging`）与合订本前端拉图（`media` 只读 CORS）；若保持 `cacheComponents` 公开静态壳预渲染，应采用构建期脚本哈希（SHA-256 hash）替代 `script-src 'unsafe-inline'`（避免 per-request `nonce` 破坏静态壳复用）；`frame-ancestors 'none'` 彻底防点击劫持，`object-src 'none'` 禁插件执行 |
| `X-Content-Type-Options` | `nosniff` | 禁止浏览器 MIME 嗅探，配合魔数校验与禁传 SVG 阻断上传 XSS |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | 站内完整传递、跨站仅传 Origin，防止私密路径或查询参数外泄 |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), interest-cohort=()` | 关闭站点无需使用的敏感浏览器传感器与追踪能力 |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains`（仅生产 HTTPS） | 强制全站 HTTPS 传输 |

### 3.2 Phase 0 冻结环境变量与密钥总表（V5.7 新增）

Phase 0 规格冻结时必须完成以下全部环境变量与密钥的命名、权限边界及部署作用域登记，严禁运行期混用跨职责凭据：

| 变量名 | 权限边界 / 用途 | 部署作用域 | 备注 |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 站点规范公网 Origin（用于绝对 URL、RSS、OG、CORS 与 Origin 白名单校验） | Vercel Prod / Preview / Local | 非密钥 |
| `TURSO_DATABASE_URL` | Turso Cloud (`libSQL`) 主库连接串（本地开发为 `file:local.db`） | Vercel / GH Actions / Local | 须与 Vercel 函数同区（`hkg1`/`sin1`） |
| `TURSO_AUTH_TOKEN` | Turso 主库读写令牌（仅应用运行时与 `/api/internal/cleanup-expired` 使用） | Vercel Prod / Preview | 严禁注入每日只读备份作业 |
| `TURSO_READONLY_AUTH_TOKEN` | Turso 主库**只读令牌**（仅用于每日只读逻辑导出与验校） | GH Actions (`disaster-backup.yml`) | 物理隔离写权限 |
| `TURSO_PITR_OPS_TOKEN` | （可选）独立受限 Turso Platform API 凭据，仅限指定库 PITR 临时分支创建/销毁 | 独立运维密钥库 / 可选 GH Actions Environment | 仅启用 PITR 分叉导出时配置，与业务读写令牌分离 |
| `R2_ACCOUNT_ID` / `R2_ENDPOINT` | Cloudflare R2 账户与 S3 兼容端点 | Vercel / GH Actions / 成都节点 | 非密钥 |
| `R2_STAGING_BUCKET`、`R2_STAGING_ACCESS_KEY_ID`、`R2_STAGING_SECRET_ACCESS_KEY` | `powlshaw-staging` 临时桶专用读写与预签名 `PUT` 凭据 | Vercel Prod / Preview | 对 `media`/`backups` 零权限 |
| `R2_MEDIA_BUCKET`、`R2_MEDIA_ACCESS_KEY_ID`、`R2_MEDIA_SECRET_ACCESS_KEY` | `powlshaw-media` 正式私有媒体桶读写与预签名 `GET` 凭据 | Vercel Prod / Preview | 对 `backups` 零权限；灾备仅需只读副本令牌（`R2_MEDIA_RO_*`） |
| `R2_BACKUPS_BUCKET`、`R2_BACKUPS_WRITE_ACCESS_KEY_ID`、`R2_BACKUPS_WRITE_SECRET_ACCESS_KEY` | `powlshaw-backups` 锁定备份桶写入与清单核验凭据 | GH Actions (`disaster-backup.yml`) | Web 运行时仅持只读查验凭据（`R2_BACKUPS_READONLY_*`）供 `/cleanup-expired` 独立核验 |
| `R2_BACKUPS_READONLY_ACCESS_KEY_ID`、`R2_BACKUPS_READONLY_SECRET_ACCESS_KEY` | `powlshaw-backups` 桶 `Object Read Only` 只读凭据 | 成都轻量节点 + Vercel `/cleanup-expired` 独立查验 | 严禁具删除/覆盖权限 |
| `INTERNAL_REWRITE_SECRET` | `proxy.ts` 内部重写头 `x-ps-internal-rewrite` 与验活上下文头 `x-ps-internal-user` 的 HMAC-SHA256 签名密钥（≥ 32 字节高熵） | Vercel Prod / Preview | 防公网伪造内部头与重放 |
| `REVALIDATE_SECRET` | `POST /api/internal/revalidate` Bearer 鉴权密钥 | Vercel / 离线迁移 CLI | 进程外触发即时缓存失效 |
| `CLEANUP_SECRET` | `POST /api/internal/cleanup-expired` Bearer 鉴权密钥 | Vercel / GH Actions | 仅触发受控分批清理 |
| `CRON_SECRET` | Vercel Cron 软提醒与定时调度校验密钥（`Authorization: Bearer ${CRON_SECRET}`） | Vercel Prod | 防止外部伪造 Cron 触发 |
| `BACKUP_CAS_HMAC_KEY` | 灾备 `cas/<hmac_sha256>.age` 对象键加盐 HMAC 密钥 | GH Actions + **离线冷存** | 成都节点不持有 |
| `AGE_PUBLIC_KEY` | 每日全密文灾备包与增量 `cas/*.age` 的 `age` 加密公钥 | GH Actions | 对应 `AGE_SECRET_KEY` 仅离线冷存（绝不上云、不入成都节点） |
| `OPS_ALERT_WEBHOOK_URL` | 运维告警 Webhook（GitHub Actions 失败或成都节点校验异常推送，不违背 §1.3 排除短信/微信/QQ 推送） | GH Actions / 成都节点 | 仅用于故障运维通知 |

## 4. 交互与业务规则

### R1 单仓目录与构建边界

```text
powlshaw/
├── AGENTS.md                       # 根目录双 worktree 写权红线、契约铁律与门禁命令
├── .github/
│   └── workflows/
│       ├── ci.yml                  # pnpm verify（typecheck + lint + Vitest + Playwright + 对比度校验）
│       └── disaster-backup.yml     # 每日一致时点加密灾备、增量媒体归档与受限过期清理
├── packages/
│   ├── contracts/                  # 冻结共享契约：Drizzle 类型、Zod Schema、API DTO、cacheTag 与 CopyOverrideKey（冻结期修订后双端 rebase）
│   └── db/                         # Drizzle 50 表 Schema、libSQL 客户端工厂、迁移与 FTS5 辅助
├── apps/
│   └── web/
│       ├── assets/                 # fonts-source/、etchings-raw/、etchings.manifest.json、CREDITS.md
│       ├── public/                 # 带内容指纹的构建产物：fonts/、etchings/、textures/、brand/
│       ├── scripts/                # 资产构建（build-fonts/etching-process/build-paper-grain，UI 侧）与运维脚本（backup-*/restore-verify/cleanup-expired/import-bundle，Core 侧）
│       └── src/
│           ├── app/
│           │   ├── (prologue)/     # / 门廊扉页路由组（UI 侧）
│           │   ├── (editorial)/    # /home 及外刊路由组（UI 侧）
│           │   ├── (book)/         # 内书沉浸路由组（UI 侧）
│           │   ├── api/            # Route Handlers（Core 侧）
│           │   └── _forbidden/ _lore-teaser/
│           ├── config/
│           │   └── site-copy.ts    # D67 全站集中文案词典与默认短句池（UI 侧维护）
│           ├── components/         # editorial/、book/、studio/、bricks/（UI 侧）
│           ├── styles/             # tokens.css、@theme inline 与双态样式（UI 侧）
│           ├── lib/
│           │   ├── server/         # 纯服务端逻辑：workskin-sandbox、search-segmenter、xlsx-bridge（Core 侧）
│           │   └── ui/             # 纯客户端逻辑：bookbuilder、view-transition 降级桥接（UI 侧）
│           ├── server/             # storage/、auth/、queries/、actions/、cache/（Core 侧）
│           └── proxy.ts            # Next.js 16 首字节门禁、权威可见性预检与私有头注入（Core 侧）
├── deploy/
│   └── chengdu-cold-backup/        # 成都轻量节点 systemd timer + 只读 rclone 拉取与哈希核验脚本（Core 侧）
├── tools/
│   └── legacy-migration/           # 本地离线迁移 CLI，复用 @powlshaw/db 与 @powlshaw/contracts（Core 侧，不进入线上部署包）
└── docs/
    ├── handoff/                    # 阶段交接工单：pX-dsh.md 与 pX-ag.md
    └── superpowers/specs/v5/
```

- 废弃旧仓 `apps/web` 中 Hono 代理、`@vercel/blob` 与既有表结构，不迁移旧库（D03）；移除 Docker Compose、`Dockerfile` 与 `Caddyfile` 生产编排（D06）。
- **双 `git worktree` 目录写权硬隔离（详见根目录 `AGENTS.md`）**：主仓库 `main` 冻结 `packages/contracts/**`；Core worktree（`../powlshaw-core`）独占 `packages/db/**`、`apps/web/src/server/**`、`apps/web/src/lib/server/**`、`apps/web/src/app/api/**`、`apps/web/src/proxy.ts`、`apps/web/scripts/{backup-*,restore-verify.ts,cleanup-expired.ts,import-bundle.ts}`、`tools/legacy-migration/**`、`tests/**`、`deploy/**` 与 `.github/**`；UI worktree（`../powlshaw-ui`）独占 `apps/web/src/app/(prologue|editorial|book)/**`、`apps/web/src/components/**`、`apps/web/src/styles/**`、`apps/web/src/lib/ui/**`、`apps/web/src/config/site-copy.ts`、`apps/web/assets/**`、`apps/web/public/**` 与 `apps/web/scripts/{build-fonts.mjs,etching-process.mjs,build-paper-grain.mjs}`。
- 全链路（本地开发、GitHub Actions、Vercel Fluid Compute 函数）统一锁定 **Node 24 LTS**（D25）。
- 静态不可变缓存头：对带构建内容哈希/指纹的 `/fonts/*`、`/etchings/*`、`/textures/*`，统一在 `next.config.ts` `headers()`（或 `vercel.ts`）注入 `Cache-Control: public, max-age=31536000, immutable`；未带内容指纹的资源严禁设置一年 `immutable`。

### R2 云端单一生产架构与区域选型（D06）

| 职责层 | 生产唯一组件 | 本地开发 / 快速单测模拟 | 架构硬约束 |
| --- | --- | --- | --- |
| 应用与鉴权计算 | **Vercel Functions**（Node 24 LTS / Fluid Compute） | `next dev` / Vitest | 函数默认与重型全库备份、无界转换解耦；请求体/非流式响应体严格受限于 **4.5 MB** |
| 权威关系与全文库 | **Turso Cloud (`libSQL`)** 单主区 | 本地 `file:local.db` | 明确锁定 `libSQL` 引擎（不混用重写版新引擎）；开启 PITR（推荐 Developer 10 天及以上窗口） |
| 对象存储 | **Cloudflare R2** 三私有桶（`staging` / `media` / `backups`） | 本地 `.local-storage/` 模拟同一 `/presign` + `/commit` 契约 | 三个桶均 **100% 关闭公网直连与 R2.dev 域名** |
| 异地冷备节点 | **成都轻量服务器**（纯出站运维节点） | 本地恢复演练目录 | 仅持 `backups` 桶只读令牌单向拉取密文并验校；零公网入站监听端口，不承载反代或数据库副本 |

- **同区贴靠与 P1 实测拍板**：Vercel 新项目默认区域为 `iad1`，实施 P1 时必须在真实账号下以 **香港 `hkg1` 与新加坡 `sin1`** 作为候选，确认 Turso Cloud (`libSQL`) 主库所建区域后将 Vercel 函数区域固定在同区（保障 `proxy.ts` 单点预检 RTT 在个位数毫秒级），并分别在至少两个大陆实际成员网络及成都机房实测「公开首屏、登录写操作、R2 浏览器直传成功率、夜间拉取吞吐」四项指标后定死区域。

### R3 数据库连接、短事务与外键级联契约

- 统一使用 Drizzle ORM（`drizzle-orm/libsql`）与 `@libsql/client`。
- 所有业务表主键使用 26 位 ULID 文本（`search_documents` 采用对齐 FTS5 的整型 `rowid`）；时间字段存储服务端生成的 UTC ISO 8601 字符串（`YYYY-MM-DDTHH:mm:ss.sssZ`）；JSON 字段写入前必须通过对应的 Zod Schema 校验。
- 本地 `file:local.db` 初始化按顺序执行 `PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON; PRAGMA temp_store = MEMORY;`。**远程 Turso Cloud (`libSQL`) 走无状态 HTTP/Hrana 协议时不保证单次客户端工厂钩子 `PRAGMA` 跨请求持久生效，必须依赖服务端默认开启外键并通过 `/api/health` 实查 `PRAGMA foreign_keys;` 返回 `1` 与 P1 实库违规写入测试双向验证**，并在 P1 实库测试验证外键约束拦截、FTS5 查询、事务回滚与写后立即读。
- **短写事务铁律**：严禁将文件解压解析（`.docx` / `.epub` / `.xlsx`）、R2 网络上传下载或外部重试等待放入数据库写事务内部；所有重计算与正式媒体落盘必须在写事务外完成，写事务仅承载毫秒级元数据原子变更与幂等状态流转。
- **全库 50 张表显式 `ON DELETE` 外键级联矩阵（V5.7 补全）**：
  - **草稿物理删除与媒体孤儿降级铁律**：全站仅 `works.visibility = 'draft'` 允许作者本人物理删除，其余状态（`pending_review` / `submitted_sealed` / `published` / `members_only`）严禁物理 `DELETE`；作者物理删除 `draft` 作品时，**必须在同一短事务内原子执行 `UPDATE media_assets SET status = 'staged', updated_at = :now WHERE owner_type = 'work' AND owner_id = :workId AND status = 'active'`**，将关联正式媒体降级交由 7 天孤儿回收队列安全清理（同步清理对应 `search_documents` 记录），杜绝 R2 永久泄露孤儿文件。
  - **`upload_jobs.uploader_user_id` 策略修订**：改为 `NULLABLE FK → users.id ON DELETE SET NULL`（保留上传审计与残留对象回收上下文，不因用户清理误删任务记录）。

| 所属模块 | 表名（共 50 张） | 外键列与显式 `ON DELETE` 策略 | 说明 |
| --- | --- | --- | --- |
| 01 平台（8） | `site_settings` | `updated_by_id → users.id` (`SET NULL`) | 保留系统配置 |
| 01 平台 | `legacy_redirects` | 无外键 | 独立旧站重定向字典表 |
| 01 平台 | `auth_rate_limits` | 无外键 | 独立双层登录限流表 |
| 01 平台 | `action_rate_limits` | 无外键 | 独立全站 UGC 写接口限流表 |
| 01 平台 | `upload_jobs` | `uploader_user_id → users.id` (`SET NULL`) | V5.7 改为 `SET NULL`，便于孤儿对象回收追溯 |
| 01 平台 | `media_assets` | `uploaded_by_user_id → users.id` (`SET NULL`) | `owner_id` 为多态逻辑关联；删 `draft` 作品时应用事务原子降级为 `staged` |
| 01 平台 | `search_documents` | 无外键 | 逻辑关联 `entity_id` / `related_work_id`，由应用事务同步维护 |
| 01 平台 | `search_documents_fts` | 无外键 | FTS5 虚拟表，以整型 `rowid` 与 `search_documents` 一一对齐 |
| 03 身份（6） | `users` | 无外键 | 账号根表；封禁/退社走 `status`（`suspended`/`deactivated`），严禁物理删库 |
| 03 身份 | `sessions` | `user_id → users.id` (`CASCADE`) | 随账号级联清除 |
| 03 身份 | `invite_codes` | `created_by_id → users.id` (`RESTRICT`) | 保留签发审计链 |
| 03 身份 | `authors` | `claimed_by_user_id → users.id` (`SET NULL`) | 笔名档案独立保留，防误删 |
| 03 身份 | `pen_name_claims` | `user_id → users.id` (`CASCADE`)；`author_id → authors.id` (`CASCADE`)；`reviewed_by_id → users.id` (`SET NULL`) | 认领申请从属用户与笔名 |
| 03 身份 | `notifications` | `recipient_user_id → users.id` (`CASCADE`)；`recipient_author_id → authors.id` (`SET NULL`) | 信箱通知从属接收账号 |
| 04 作品（8） | `works` | `lore_universe_id → lore_universes.id` (`SET NULL`) | 仅 `draft` 可物理删且同事务降级关联 `media_assets` 为 `staged` |
| 04 作品 | `work_authors` | `work_id → works.id` (`CASCADE`)；`author_id → authors.id` (`RESTRICT`) | 防止误删仍有署名作品的笔名 |
| 04 作品 | `work_chapters` | `work_id → works.id` (`CASCADE`) | V5.6 新增，随作品级联 |
| 04 作品 | `work_drafts` | `work_id → works.id` (`CASCADE`)；`chapter_id → work_chapters.id` (`CASCADE`)；`editor_user_id → users.id` (`CASCADE`) | V5.6 新增，自动保存暂存草稿 |
| 04 作品 | `work_revisions` | `work_id → works.id` (`CASCADE`)；`chapter_id → work_chapters.id` (`SET NULL`)；`editor_user_id → users.id` (`RESTRICT`) | V5.7 同步 `chapter_id` 支撑分章修订快照 |
| 04 作品 | `work_relations` | `event_id → events.id` (`SET NULL`)；`source_work_id → works.id` (`CASCADE`)；`derived_work_id → works.id` (`CASCADE`) | 双稿对照关联 |
| 04 作品 | `work_marks` | `user_id → users.id` (`CASCADE`)；`author_id → authors.id` (`SET NULL`)；（`target_type` / `target_id` 为多态逻辑引用，删 `draft` 作品或书籍事务内显式清理） | 文末标记与书房点格子（支持 `work` 与 `reading_book`） |
| 04 作品 | `comments` | `work_id → works.id` (`CASCADE`)；`user_id → users.id` (`NULLABLE SET NULL`，在线写接口强校验非空，兼容 `10` WXR 历史旧评)；`author_id → authors.id` (`SET NULL`)；`parent_comment_id → comments.id` (`SET NULL`) | 有回复主体走 `deleted_at` 软删 |
| 05 活动（8） | `events` | `parent_event_id → events.id` (`RESTRICT`)；`active_rule_snapshot_id → rule_snapshots.id`（弱引用 / `SET NULL`） | 弱引用规避与 `rule_snapshots` 循环外键死锁 |
| 05 活动 | `event_tracks` | `event_id → events.id` (`CASCADE`) | 赛道从属活动 |
| 05 活动 | `event_judges` | `event_id → events.id` (`CASCADE`)；`user_id → users.id` (`NULLABLE SET NULL`，兼容 `10` 未认领历史评委与 1–3 届匿名评委，配合部分唯一索引 `WHERE user_id IS NOT NULL`)；`author_id → authors.id` (`SET NULL`) | 评委记录保护历史评议引用 |
| 05 活动 | `event_submissions` | `event_id → events.id` (`RESTRICT`)；`track_id → event_tracks.id` (`RESTRICT`)；`match_group_id → event_match_groups.id` (`SET NULL`)；`work_id → works.id` (`RESTRICT`)；`decided_by_id → users.id` (`SET NULL`)；`pinned_rule_snapshot_id → rule_snapshots.id` (`RESTRICT`) | 严禁误删已投稿的活动/赛道/作品/锁定快照 |
| 05 活动 | `event_participations` | `event_id → events.id` (`CASCADE`)；`user_id → users.id` (`SET NULL`)；`author_id → authors.id` (`SET NULL`) | 特活互动记录 |
| 05 活动 | `rule_snapshots` | `event_id → events.id` (`RESTRICT`)；`base_cloned_from_id → rule_snapshots.id` (`SET NULL`) | 保护历史赛制规则快照不可破坏 |
| 05 活动 | `event_match_groups` | `event_id → events.id` (`CASCADE`) | 对决小对战组从属轮次活动 |
| 05 活动 | `event_match_votes` | `event_id → events.id` (`CASCADE`)；`match_group_id → event_match_groups.id` (`CASCADE`)；`submission_id → event_submissions.id` (`CASCADE`)；`voter_user_id → users.id` (`CASCADE`) | 无记名赞成票 |
| 06 评议（6） | `reviews` | `event_id → events.id` (`RESTRICT`)；`track_id → event_tracks.id` (`RESTRICT`)；`submission_id → event_submissions.id` (`SET NULL`)；`judge_id → event_judges.id` (`RESTRICT`) | 保护历史评议完整性，删评优先走 `deleted_at` 软删 |
| 06 评议 | `review_seconds` | `review_id → reviews.id` (`CASCADE`)；`judge_id → event_judges.id` (`CASCADE`) | V5.6 新增，具名附议独立表 |
| 06 评议 | `review_citations` | `from_review_id → reviews.id` (`CASCADE`)；`to_review_id → reviews.id` (`SET NULL`) | 原评删除置空并降级展示 `[原评议已移除]` |
| 06 评议 | `review_postscripts` | `review_id → reviews.id` (`CASCADE`)；`user_id → users.id` (`NULLABLE SET NULL`，在线写接口强校验非空，兼容 `10` 历史评议附言)；`author_id → authors.id` (`SET NULL`) | 严格单层附言 |
| 06 评议 | `askbox_items` | `target_event_id → events.id` (`SET NULL`)；`target_author_id → authors.id` (`SET NULL`)；`target_work_id → works.id` (`SET NULL`)；`sender_user_id → users.id` (`RESTRICT`)；`answered_by_id → users.id` (`SET NULL`) | 提问箱记录 |
| 06 评议 | `askbox_mutes` | `author_id → authors.id` (`CASCADE`)；`muted_user_id → users.id` (`CASCADE`) | V5.6 新增，匿名静默拉黑表 |
| 07 共读（7） | `margin_bubbles` | `user_id → users.id` (`RESTRICT`)；`author_id → authors.id` (`SET NULL`) | 关联作品/章节为多态逻辑引用 |
| 07 共读 | `margin_bubble_replies` | `bubble_id → margin_bubbles.id` (`CASCADE`)；`user_id → users.id` (`RESTRICT`)；`author_id → authors.id` (`SET NULL`) | V5.7/V5.10.1 独立气泡回复表，补齐 `user_id` 与隔离笔名外键 |
| 07 共读 | `margin_bubble_reactions` | `bubble_id → margin_bubbles.id` (`CASCADE`)；`user_id → users.id` (`CASCADE`) | V5.7 独立气泡表态表，支持幂等复合唯一键 |
| 07 共读 | `reading_books` | `uploaded_by_id → users.id` (`RESTRICT`) | 共读书籍主表（版权下架走 `status = 'taken_down'` 与 `taken_down_at`，不物理删） |
| 07 共读 | `reading_chapters` | `book_id → reading_books.id` (`CASCADE`) | 章节从属书籍 |
| 07 共读 | `reading_enrollments` | `book_id → reading_books.id` (`CASCADE`)；`user_id → users.id` (`CASCADE`)；`author_id → authors.id` (`SET NULL`) | 报名与章节进度锁记录 |
| 07 共读 | `reading_essays` | `book_id → reading_books.id` (`CASCADE`)；`author_id → authors.id` (`RESTRICT`) | 长篇书评 |
| 08 客厅（6） | `salon_posts` | `user_id → users.id` (`RESTRICT`)；`author_id → authors.id` (`SET NULL`)；`source_work_id → works.id` (`SET NULL`) | V5.7 同步 `source_work_id` 支撑 D22 摘句联动 |
| 08 客厅 | `salon_replies` | `post_id → salon_posts.id` (`CASCADE`)；`user_id → users.id` (`RESTRICT`)；`author_id → authors.id` (`SET NULL`) | 讨论室单层回复 |
| 08 客厅 | `lore_universes` | 无外键 | 架空宇宙根表（`lead_user_ids_json` 为受控 JSON 数组） |
| 08 客厅 | `lore_entries` | `universe_id → lore_universes.id` (`RESTRICT`)；`parent_id → lore_entries.id` (`RESTRICT`) | 防止误删非空目录父节点 |
| 08 客厅 | `lore_revisions` | `entry_id → lore_entries.id` (`CASCADE`)；`editor_user_id → users.id` (`RESTRICT`) | 词条修订历史 |
| 08 客厅 | `work_lore_links` | `entry_id → lore_entries.id` (`CASCADE`)；`work_id → works.id` (`CASCADE`) | 词条与作品双向关联 |
| 09 发现（1） | `bulletins` | `author_user_id → users.id` (`RESTRICT`) | 首页编辑室简讯 |

### R4 R2 三桶物理隔离、`upload_jobs` 幂等上传与短签名媒体鉴权（D46）

- **三桶物理分离与最小权限凭证**：
  1. **`powlshaw-staging`（临时上传桶）**：仅签发短效（`15min`）单键 `Presigned PUT` URL（限定 `Content-Length` 与类型），配置 R2 原生 24 小时生命周期规则自动清理过期对象与未完成分片；上传令牌对正式桶与备份桶零权限。
  2. **`powlshaw-media`（正式私有媒体桶）**：存储经服务端校验后的不可变键对象（`work-media/<workId>/<randomUuid>.<ext>`、`lore-media/<universeId>/<randomUuid>.<ext>`、`private-media/<randomUuid>.<ext>`，文件名统一采用纯随机 UUIDv4/nanoid 彻底消除时间侧信道），仅应用服务端凭证可读写，严禁覆盖已有键；同时为 `powlshaw-media` 明确配置**只读来源 CORS 白名单**（仅允许本站生产与预览 Origin 发起 `GET` / `HEAD` 请求并放行 `Content-Type`/`Content-Length` 响应头），供前端合订本打包工坊（`bookbuilder` EPUB 3.0 与 `Paged.js` 打印）通过 `307` 跳转安全拉取已授权插图。
  3. **`powlshaw-backups`（独立锁定备份桶）**：开启 R2 固定 **`90 天` Bucket Lock 保留策略**（防止凭据泄露后清空或覆盖历史备份），仅海外灾备作业持写入令牌、成都节点持 `Object Read Only` 只读令牌；Web 业务路径零访问凭证，仅 `/api/internal/cleanup-expired` 持独立 `Object Read Only` 凭据核验当日备份对象。
- **全文件预签名直传与 `upload_jobs` 异步状态机 + Fencing Token 防踩踏**（规避 Vercel `4.5 MB` 函数体上限，D46、D51、D53、V5.7）：
  - 全站所有文件上传（`.docx`、`.md`、`.pdf`、`.xlsx`、`.epub`、正文/词条配图）统一走两阶段状态机：
    1. 客户端请求 `POST /api/desk/uploads/presign`：**强制前端提交精确 `fileSize`**，服务端校验登录角色与业务配额（单图 `≤ 15 MB`、文档/工作簿 `≤ 20 MB`、共读 `.epub` **默认 `≤ 25 MB`**，部署于 Vercel Pro + `maxDuration = 300` 时可按配置放宽至 **`50 MB`**）且**严禁上传 `image/svg+xml`**，将精确字节数落库 `upload_jobs.declared_bytes` 并签入 R2 Presigned PUT 的精确 **`ContentLength`**（阻止绕过配额上传超大负载），创建 `upload_jobs` 记录（`status = 'pending_upload'`）并返回临时上传 URL。
       - **大陆晚高峰弱网直传重试与分片预案（V5.7）**：前端直传 `staging` 桶遇到网络瞬断或超时，自动执行指数退避重试（最多 3 次，间隔 `1s / 2s / 4s`，支持在 `15min` 有效期内续试或刷新短效 PUT URL）；对 **`> 5 MB`** 的大文件（尤其是 `10–25 MB` / `50 MB` `.epub` 与大体积 PDF），预留并启用 R2 **Multipart Upload 分片直传**（按 `5 MB` 切分、单片独立重试、全部完成后由服务端执行 `CompleteMultipartUpload` 并仍校验总字节数等于 `declared_bytes`），降低大陆晚高峰整包重传失败率。
    2. 客户端直传 `staging` 桶成功后调用 `POST /api/desk/uploads/commit`：**明确采用异步后台任务执行**（通过 Next.js `after()` 异步调度或独立后台队列，Route Handler 显式配置 Vercel `maxDuration = 300`，提交受理后快速返回 `202 Accepted` 及 `jobId`，由客户端轮询 `GET /api/desk/uploads/[jobId]` 读取 `status` 与 `progress_json`）：
       - **原子抢占、`330s` 租约阈值（`maxDuration + 30s` 安全缓冲）与 Fencing Token 路径隔离**：抢占条件支持首次提交与崩溃租约接管——`WHERE id = ? AND (status = 'pending_upload' OR (status = 'processing' AND processing_started_at < now - 330s AND attempt_count < 3))`（解析大体积 EPUB/多图时 `sharp` 并发度上限锁为 `2` 并每解析 3 章刷新一次 `processing_started_at` 续租），抢占成功后原子递增 `attempt_count = attempt_count + 1`、置 `status = 'processing'`、`processing_started_at = now`，并记下本轮租约号 `:mine = attempt_count` 作为 **Fencing Token**。本轮所有阶段性写入正式 `media` 桶的对象键均嵌入该 Fencing Token（如 `work-media/<workId>/<jobId>-a<attempt_count>-<randomUuid>.<ext>`（使用纯随机 UUIDv4 / nanoid 替代 ULID，彻底阻断盲审期毫秒时间戳侧信道）），确保即使旧 Worker 未立即死亡，新旧 Worker 写入路径物理隔离，绝不互相覆盖或误删对方正在写入的对象；新接管者仅清理前序已失活 `attempt_count < :mine` 登记在 `staged_media_keys_json` 中的残留键；达到 `attempt_count >= 3` 仍未完成则置为 `'failed'` 并清理残余对象。
       - **事务外安全校验与 Fencing Token 终态提交**：在数据库写事务之外从 `staging` 流式拉取对象，核验实际字节大小与 `declared_bytes` 一致、校验文件魔数（Magic Bytes，拒绝伪装扩展名与任何 SVG XML 载荷）、校验 ZIP 条目数与最大解压膨胀比（阻断 ZIP 炸弹）；**所有上传图片统一经 `sharp` 重编码、强制剥离 EXIF/GPS/XMP 等元数据，并同步调用 `stats()` 计算 Rec.709 平均亮度与四边 `4%` 边缘条带内高亮像素（`L > 0.92`）占比（满足平均亮度 `≥ 0.70` 或边缘白底占比 `≥ 0.60` 时派生 `is_bright = 1`，否则 `0`，支撑 `02/04` 夜间插图精准按需降亮，D61）**；将通过校验的衍生媒体写入带 Fencing Token 的正式 `media` 桶键并登记至 `staged_media_keys_json`；全部落盘核验通过后，开启**极短数据库写事务**，**强制带 Fencing Token 条件更新 `UPDATE upload_jobs SET status = 'committed', result_json = ?, updated_at = ? WHERE id = ? AND status = 'processing' AND attempt_count = :mine`**——仅当受影响行数 `= 1` 时才同事务提交 `media_assets` 映射与业务引用并异步删除 `staging` 原对象；若受影响行数 `= 0`（说明租约已被后续 Worker 接管），立即回滚事务并仅清理本轮 `:mine` 写入的 R2 对象，彻底杜绝 Worker 互删与覆盖。
- **统一 `media_assets` O(1) 鉴权、草稿/章节锁隔离、零缓存 `307` 分发与 7 天孤儿回收（D51、V5.7）**：
  - 正文 HTML、修订快照、词条与共读章节永久只存储稳定逻辑路由 `/api/media/works/[workRef]/[file]`（`[workRef]` 固定取不可变 `works.slug`）、`/api/media/lore/[universeId]/[file]`、`/api/private/media/books/[bookId]/[file]` 或 `/api/private/media/drawer/[userId]/[file]`，不持久化任何底层桶域名。
  - 所有媒体逻辑端点响应本身绝不进入公共 CDN 缓存（统一附 `Cache-Control: private, no-store` 与 `Vary: Cookie`），通过主键/唯一键 O(1) 查询 `media_assets`（§5.6）定位底层 `storage_key`、`scope`、`chapter_index` 与归属实体后，再按归属类型实时执行权威鉴权：
    1. **`/api/media/works/[workRef]/[file]`**（`[workRef]` 统一为不可变 `works.slug`；隐名未揭面或 `submitted_sealed` 封存期严禁按 `workId` 查询，`<file>` 统一使用纯随机 UUIDv4/nanoid）：先检 `media_assets.scope`——若为 **`'draft_only'`**，无论 `works.visibility` 为何，**仅放行该作品作者（查 `work_authors` 关联 `user_id`）与 `admin`**（草稿合并发布时同事务原子翻转为 `scope = 'published'`）；若 `scope = 'published'` 再查 `works.visibility`——`'published'` 放行；`'members_only'` 仅登录成员放行；`'draft'` / `'pending_review'` 仅该作品作者或 `admin` 放行；**`'submitted_sealed'`**（`blind_release_mode = 'at_deadline'` 截稿前封存态）**严格仅放行该作品作者与非参赛 `admin`（遵循 `05` 利益冲突锁，参赛/在名册/任教练的管理员同样返回 `403`）**；作品经 D22 转为 `members_only` 后，新媒体请求 **0 秒立即拦截**，此前已签发短链最多 `120s` 过期。
    2. **`/api/media/lore/[universeId]/[file]`**：查 `site_settings['lore.mode']` 与 `lore_universes.visibility_state`——公开开馆态放行；灰测态仅世界观白名单成员、主创、`curator` 或 `admin` 放行；私有草稿词条媒体仅编辑者/主创/`admin` 放行。
    3. **`/api/private/media/books/[bookId]/[file]`**（共读插图统一路由）与 **`/api/private/media/drawer/[userId]/[file]`**（私密抽屉附件）：共读插图先校验 `reading_books.status <> 'taken_down'`（版权下架 0 秒拦截），再严格执行 `07` 双分支防剧透门禁：`((enrollment IS NULL AND book.access_mode = 'concluded_members_readonly') OR (enrollment IS NOT NULL AND (enrollment.spoiler_lock_enabled = 0 OR media_assets.chapter_index IS NULL OR media_assets.chapter_index <= enrollment.last_chapter_index)))`（结营只读绝不短路已报名慢读成员）；私密抽屉仅校验本人权限，均附 `withPrivateNoStore()` 放行。
  - 鉴权通过后签发有效期 **`120s`** 的 R2 Presigned GET URL 并返回 `307 Temporary Redirect`（原生支持大体积 PDF `Range` 分片读取且零 Vercel 函数响应流量穿透）；**对所有非公开（`members_only` / `submitted_sealed` / 灰测世界观）、草稿（`draft` / `pending_review` / `scope = 'draft_only'`）及共读/抽屉私有媒体的 R2 Presigned GET URL，强制注入 `response-cache-control=private, no-store`（S3 `ResponseCacheControl` 签名参数）**，确保对象存储边缘节点与代理均不缓存私密二进制内容；未授权直接返回 `401` / `403`。
  - **7 天孤儿对象回收**：编辑器上传但最终未随正文/草稿/词条保存的媒体在 `media_assets` 中记为 `status = 'staged'`；超过 **7 天**仍处于 `'staged'` 且未被任何 `works`、`work_chapters`、`work_drafts`、`work_revisions`、`lore_entries`、`lore_revisions` 或 `reading_chapters` 引用的对象，由 `POST /api/internal/cleanup-expired` 在校验当日备份成功后按批回收 R2 对象并标记清理（已绑定 `'active'` 媒体的下架作品绝不回收）。

### R5 会话、鉴权与双层防 DoS 登录限流（D27）

- 会话采用自研服务端存储（`sessions` 表归 `03`）：Cookie `ps_session` 仅承载高熵随机令牌，服务端以 SHA-256 哈希匹配 `sessions` 记录（同步校验关联 `users.status = 'active'`）；属性固定为 `HttpOnly; SameSite=Lax; Path=/`（HTTPS 附加 `Secure`）；有效期 30 天（剩余不足 15 天滑动续期，**强制施加 `24 小时`续期节流**——仅当距上次续期 `≥ 24h` 时才写库延长 `expires_at`，防止页面并发拉取多个接口/图片触发 SQLite 写锁竞争）；登录、重置密码或角色变更时强制轮换令牌；密码哈希采用 Node 24 原生 `node:crypto` `scrypt`。
- **账号封禁、退社注销与作者误发撤稿异常生命期（V5.7）**：
  1. **账号封禁（`users.status = 'suspended'`）**：管理员封禁账号时，在同一短事务内**立即执行 `DELETE FROM sessions WHERE user_id = ?`** 并清空 `reset_token_hash` / `reset_expires_at`，配合 `proxy.ts` 验活校验 `users.status === 'active'` 实现 0 秒强制下线与全面写阻断。
  2. **成员退社注销（`users.status = 'deactivated'`）**：严禁物理删除 `users` 行（保障历史作品、评议、归档外键完整性）；退社注销在短事务内置 `users.status = 'deactivated'`、清空全部 `sessions` 与重置口令、驳回全部 `pending` 认领，公开/内部馆藏署名按文学档案保留（如需下架公开作品则按 D04/D22 线下协商转 `members_only`），个人私密抽屉与通知按成员意愿清理或封存。
  3. **作者误发短时撤稿边界**：遵循 D22 不物理删库原则，仅允许作者对**发布 `≤ 15 分钟`、零任何外部互动（零评议、零评论、零文末标记、零共读气泡）且未绑定任何活动投稿**的非活动公开作品执行一次性「误发撤回至 `draft`」（同事务清除公开 `search_documents` 索引并 `updateTag`）；超时、已有互动或已关联活动的作品不可自助撤回，须由管理员按 D22 转 `members_only`。
- **防 DoS 双层登录失败锁定（D27）**：依托平台表 `auth_rate_limits`（见 §5.3）持久化计数：
  1. **账号+IP 组合键 `user_ip:<username>:<ip_sha256>`**：15 分钟滑动窗口内连续失败达 **5 次**，锁定该 `(username, IP)` 组合 15 分钟并返回 HTTP `429`；
  2. **全局单 IP 键 `ip:<ip_sha256>`**：15 分钟滑动窗口内累计失败达 **20 次**，锁定该 IP 15 分钟并返回 HTTP `429`；
  3. 纯 `user:<username>` 维度仅记录异常爆破告警供后台审计，**不跨 IP 全局锁死账号**，防止攻击者用脚本轮询 `admin` 造成真实管理员无法登录。
  - **可信客户端 IP 提取**：生产环境仅从 Vercel 边缘可信注入头 `x-vercel-forwarded-for`（取首项）或 `x-real-ip` 提取（本地开发回退 `127.0.0.1`），严禁信任客户端可伪造的自定义代理头。
- **全站 UGC 写接口通用分布式限流（`action_rate_limits`，D55）**：依托平台表 `action_rate_limits`（见 §5.7）为全站所有写入动作提供统一跨实例滑动窗口限流，覆盖**提问箱投递/单目标防轰炸/答复、文末评论、评议与附言、共读气泡/回应、讨论室发帖与回复、作品/章节保存与暂存、媒体预签名、点格子、对决投票与举报**：
  - 按 `action_type` + 维度键（全站提问箱仅限登录 `member` 投递〔支持勾选对作者匿名〕，统一取 `user:<userId>` 或单目标复合键 `user:<userId>:target:<targetId>`）以固定时间窗原子递增计数（例如提问箱全局每账号 `≤ 10` 条/小时、单目标 `≤ 3` 条/天；评论/附言/气泡/讨论室每账号 1 分钟 10 次；对决投票每账号 `10 次 / 10 秒` 且每分钟上限 `30 次`），超限统一返回 HTTP `429` 与 `Retry-After`；
  - 过期窗口记录由 `POST /api/internal/cleanup-expired` 按批清理。
- **CSRF 与防御纵深守卫**：所有写操作优先走 Next.js Server Actions（内置 `Origin`/`Host` 校验），自定义写 Route Handler（含 `navigator.sendBeacon` 进度上报端点）显式校验同源 Cookie 与 `Origin` 白名单；服务端提供 `getSession()`、`requireMember()`、`requireCurator()`、`requireAdmin()`。**关键铁律**：`proxy.ts` 仅作入口分流，严禁作为写操作唯一鉴权层——所有 Server Actions 与写 Route Handlers 必须直接调用 `getSession()` 验库，禁止仅凭 `x-ps-internal-user` 放行任何写操作；登录成功同步签发非 `HttpOnly` 存在标志 Cookie `ps_logged_in=1`（登出、过期或封禁清除 `ps_session` 时必须同步以 `Max-Age=0` 清除 `ps_logged_in`）。

### R6 `src/proxy.ts` 首字节门禁、真 HTTP `403` 与缓存失效补偿（D05、D22、D26）

- **私有响应头注入契约（`withPrivateNoStore`）**：
  - `Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0`
  - `Pragma: no-cache`
  - `Vary: Cookie`
  - `X-Robots-Tag: noindex, nofollow, noarchive`
- **对齐 `next@16.4.5+` 首字节真 `403`、安全加固与登录态缓存解耦**（移除 `export const instant = false` 误用，V5.7）：
  - **`config.matcher` 性能边界**：`src/proxy.ts` 显式配置 `export const config = { matcher: [...] }`，排除 `/_next/static`、`/_next/image`、`/fonts`、`/etchings`、`/textures`、`/brand`、`/favicon.ico`、`/robots.txt`、`/sitemap.xml` 等静态资产；对静态/公开资源的安全预取（`next-router-prefetch` / `purpose: prefetch`）避免无谓触发写操作或冗余查库，对受限前缀预取仍走门禁校验。
  - **入口剥离伪造内部头 + 防重放内部签名 + 验活上下文透传**：
    - `proxy.ts` **入口第一步无条件删除客户端传入的一切 `x-ps-internal-*` 请求头**，彻底阻断公网客户端伪造内部头绕过鉴权；
    - 内部重写头 `x-ps-internal-rewrite` 由 `INTERNAL_REWRITE_SECRET` 对 **`<targetPath>:<unixSeconds>`** 计算 HMAC-SHA256 签发，`/_forbidden` 与 `/_lore-teaser` 验签并强制校验目标路径一致且 **`|now - unixSeconds| ≤ 5 秒`**（5 秒防重放窗口），不合法或缺失一律直接返回 `404 Not Found`（D52）；
    - 会话验活通过后，`proxy.ts` 向同一次请求的下游 RSC / Route Handler 透传经 `INTERNAL_REWRITE_SECRET` 签名的已验活用户上下文头 **`x-ps-internal-user`**（含 `userId`、`role`、`status`、`sessionId` 与 `ts`，5 秒窗口），使下游仅在 `<Suspense>` 动态边界内的只读渲染路径复用，避免顶层 Layout 直接读取 `headers()` 破坏 `cacheComponents: true` 全站静态壳预渲染（写操作一律直调 `getSession()` 验库）。
  - **Turso 异常 Fail-Closed（HTTP `503`）**：当 Turso 连接超时或查询异常时，对所有私有/受限路径（`/desk/*`、`/inbox/*`、`/reading/*/*`、`/lore/*`、以及无法确认公开状态的 `/works/*`）严格执行 **Fail-Closed——直接返回 HTTP `503 Service Unavailable` + `withPrivateNoStore()`**，严禁 Fail-Open 放行。
  - 在开启 `cacheComponents: true` 时，动态页面若进入 `<Suspense>` 后再调用实验性 `forbidden()`，响应已作为 `200` 静态壳流出，无法改写状态码。因此，所有需要输出真实 HTTP `403` 的页面门禁统一前置至 **`src/proxy.ts`**（Node.js 运行时，严禁在模块全局变量缓存可变业务权限），无权时通过附加上述 `x-ps-internal-rewrite` 返回 **`NextResponse.rewrite(new URL('/_forbidden', request.url), { status: 403, headers: privateHeaders })`** 渲染统一外刊纸墨 403 页：
    0. **内部渲染路由防公网直访（D52）**：任何公网直接请求 `/_forbidden` 或 `/_lore-teaser` 且未携带由 `proxy.ts` 签发的有效、路径匹配且在 5 秒窗口内的 `x-ps-internal-rewrite` 头时，一律直接返回 `404 Not Found`。
    1. **会话先验活、过期/封禁即清并降级 `guest`（D52、V5.7）**：若请求携带 `ps_session` Cookie，`proxy.ts` 首先校验该会话在库中存在、未过期且关联 `users.status = 'active'`；若已过期、无效或账号处于 `suspended`/`deactivated`，立即在响应头同步注入 `Set-Cookie: ps_session=; Max-Age=0; HttpOnly; SameSite=Lax; Path=/` 与 `Set-Cookie: ps_logged_in=; Max-Age=0; SameSite=Lax; Path=/`（HTTPS 附 `Secure`）清除双 Cookie，**并将本次请求立即降级按 `guest` 分支处理**（防止无效 Cookie 绕过或污染登录态分支）；有效会话则按 24 小时节流执行滑动续期并签发 `x-ps-internal-user` 透传下游；有效会话访问 `/desk/admin*` 或 `/desk/curator*` 角色不符时直接首字节 `rewrite` 输出真 `403`。
    2. **登录态 HTTP 边缘缓存与 `'use cache'` 数据层彻底解耦（V5.7 核心修复）**：
       - **HTTP 边缘响应头层**：凡携带**有效 `ps_session`** 的任何页面响应（包括 `/home`、`/works/[slug]` 等含个人顶栏未读数与书桌入口的公开页；门廊 `/` 无全局报头但仍按会话安全策略处理），**一律强制注入 `Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0`、`Pragma: no-cache`、`Vary: Cookie`**，杜绝含个人状态的 SSR HTML 进入 CDN/边缘共享缓存造成跨用户泄露；
       - **Next.js `'use cache'` 数据层**：上述 HTTP 私有缓存头仅约束边缘/浏览器 HTTP 缓存，**不影响服务端组件内部调用带 `'use cache'` 的公开正文/列表数据函数**，底层正文与编译后 CSS 依然高命中复用服务端 `'use cache'`；
       - **SEO 响应头解耦**：对于 `visibility = 'published'` 且 `allow_robots_index = 1` 的公开可收录作品页（以及 5 个白名单公开索引页 `/`、`/home`、`/about`、`/powlshaw`、`/events` 与开启收录的公开书房），**仅剥离 `X-Robots-Tag: noindex`**（不附加 `X-Robots-Tag: noindex`，以免覆盖 `<meta name="robots" content="index, follow">`）；未登录 `guest` 访问这些公开页时同时不注入 `private, no-store`。
    3. **未持有效会话且命中固定受限前缀**：`/desk/:path*` 与 `/inbox/:path*` 注入私有头并返回 `307` 跳往 `/login?next=<encodedPath>`；`/login` 服务端与客户端登录回调强制使用正则 **`^\/(?!\/|\\)`** 校验 `next` 参数（拒绝 `//evil.com`、`/\evil.com` 与外部协议 URL，缺失或不合法一律回退至 `/home`，避免已登录成员重复经过门廊扉页），根治开放重定向漏洞（D52）；`/reading/:slug/:chapter+` 直接首字节 `rewrite` 输出真 `403` + 私有头。
    4. **命中 `/works/:slug`、`/works/:slug/:chapterSlug`、`/reading/:slug/:chapter+`（有效登录态）或 `/lore/:path*`**：执行无状态 Turso 单点权威查询（联查 `works.visibility` 与单章 `work_chapters.visibility`、共读书籍 `status <> 'taken_down'` + 07 双分支防剧透门禁，或 `site_settings['lore.mode']` + `lore_universes.visibility_state`）：
       - 无权读取 `members_only` / `draft` / `pending_review` / `submitted_sealed`（含 `05` 参赛 `admin` 利益冲突锁）作品或低于主表可见性的草稿分章，或未通过共读防剧透门禁 / 书籍已 `status = 'taken_down'` 的共读章节 → 首字节 `rewrite('/_forbidden', { status: 403, headers: privateHeaders })`；
       - 非白名单访问灰测态（`lore.mode = 'teaser_gray_test'`）时：访问 `/lore` 入口预告页 → 首字节 `rewrite('/_lore-teaser', { status: 200, headers: noindexHeaders })` 渲染弦月预告扉页（对齐 `08`）；访问任意深层词条页 `/lore/:universe/:entrySlug*` → 首字节 `rewrite('/_forbidden', { status: 403, headers: privateHeaders })`；
       - 公开作品放行进入页面复用服务端 `'use cache'` 正文数据缓存；登录态按第 2 条注入防共享缓存头，未登录 `guest` 可由边缘缓存复用；当 `allow_robots_index = 1` 时仅剥离 `X-Robots-Tag: noindex`。
    5. **`cacheComponents` 下 `/events/[slug]/reviews` 与 `/salon` 静态壳 + 等高 `<Suspense>` 私有区隔离**：两页在 `cacheComponents: true` 模式下采用「外刊静态壳（报头、活动眉题、公开导航与固定高度筛选栏进入静态壳）+ **等高 `<Suspense>` 私有动态数据区**」结构隔离；未登录 `guest` 命中公开 `'use cache'` 数据片段，有效登录 `member` 由 `proxy.ts` 注入 `private, no-store` 后在服务端流式直出含 `members_only` 条目的完整视图，等高骨架占位确保零布局跳动（`CLS ≤ 0.01`）。
- **即时失效与 D22 事务级补偿重试（D22、D26）**：
  - Server Actions 写操作提交后调用 `updateTag(tag)`；Route Handlers 调用 `revalidateTag(tag, { expire: 0 })`；进程外 CLI（如 `import-bundle.ts`）统一请求 `POST /api/internal/revalidate`。
  - **下架失效防漏网**：管理员执行 D22 将作品转为 `members_only` 时（单篇正文与媒体已由 `proxy.ts` 和 `/api/media/*` 实时权威查询实现 0 秒收口），在同一短事务内将待刷新的外围标签（`home`、`archive`、`wander`、`feed`、`reviews:<eventId>`、`salon`、`author:<slug>`）合并写入 `site_settings['cache.pending_tags']`；事务提交后立即执行 `updateTag` 并在全部成功后清空该列表，若偶发异常则由下一次写操作、`POST /api/internal/revalidate` 或每日维护任务自动重放清空。
- **全站默认 `noindex` 与 AI 爬虫限制（D05、D66）**：根布局默认导出 `robots: { index: false, follow: false }`，仅 `/`（门廊扉页）、`/home`（季刊首页）、`/about`、`/powlshaw`、`/events` 索引页及显式开启收录的公开作品/书房覆盖为 `index: true, follow: true`；`robots.txt` 对 `GPTBot`、`CCBot`、`ClaudeBot`、`Google-Extended`、`Bytespider`、`Amazonbot`、`Meta-ExternalAgent` 声明 `Disallow: /`。
- **全站权威 `cacheTag` 注册表（D56）**：所有 `'use cache'` 函数、`updateTag()`、`revalidateTag(tag, { expire: 0 })` 及 `site_settings['cache.pending_tags']` 必须严格使用以下规范化标签名，严禁各模块私自拼造未登记标签：

| `cacheTag` 键名模式 | `cacheLife` 推荐档位 | 作用域 | 典型失效触发源 |
| --- | --- | --- | --- |
| `'prologue'` | `'hours'` | `/` 门廊扉页短句池数组与馆藏总数（随机抽句在缓存外执行） | `site_settings['prologue.epigraph_pool']` 更新、作品公开总数变化（含发布/D22 下架）、`site.copy_overrides` 更新 |
| `'site-copy'`（及 `'site-copy:prologue' \| 'chrome' \| 'pages'`） | `'days'` | 全站可调文案词典覆写层（`getSiteCopy()`，D67） | 管理员在 `/desk/admin` 保存 `site_settings['site.copy_overrides']`（按命名空间精准失效） |
| `'home'` | `'minutes'` | `/home` 季刊首页排印封面、近期新作、封底引语 | 作品发布/D22 下架、揭面结算、首页主推活动切换、站务公告变更 |
| `'about'` | `'days'` | `/about` 导览页与《破晓旧制》 | `site_settings['about.charter_md']` 更新 |
| `'archive'` | `'minutes'` | `/archive` 总归档索引与筛选计数 | 作品发布/编辑/D22 下架、揭面翻牌 |
| `'wander'` | `'hours'` | `/wander` 轻量候选索引池与黄历（防重洗牌由前端执行） | 作品发布/D22 下架、**揭面结算（`is_revealed` 0→1）** |
| `'feed'` | `'minutes'` | 全站与分栏 RSS / Atom 输出 | 作品发布/D22 下架、公开书评发布 |
| `'events-index'` | `'hours'` | `/powlshaw` 与 `/events` 活动索引页 | 活动创建、状态切换、封面/色核修改 |
| `'salon'` | `'minutes'` | `/salon` 讨论室公开时间流 | 公开讨论帖发布/编辑/删除、关联作品 D22 下架 |
| `'legacy-redirects'` | `'days'` | 旧站 301 重定向缓存字典 | 历史迁移导入或管理员修改 `legacy_redirects` |
| `'work:' + slug` | `'hours'` | 单篇公开作品页正文与装帧 CSS | 作品编辑、章节更新、装帧变更、D22 下架 |
| `'author:' + slug` | `'hours'` | 个人书房公开面与作品聚合 | 笔名资料编辑、认领通过、作品发布/下架/揭面 |
| `'event:' + slug` | `'minutes'` | 正赛届次页 / 特活微站与作品索引 | 活动配置/规则快照更新、交稿、入围确认、揭面结算 |
| `'reviews:' + eventId` | `'minutes'` | 活动评议板块公开视图 | 评议提交/编辑/软删、附议、附言、关联作品 D22 下架 |
| `'reading:' + slug` | `'hours'` | 共读书目公开主页与长篇书评 | 书籍元数据编辑、公开书评发布/删除 |
| `'lore:' + universeSlug` | `'hours'` | 世界观公开开馆态目录与词条页 | 世界观状态切换、词条发布/修订/软删 |

### R7 关系伴生表 + CJK Bigram 中文全文检索基础设施（D28）

- **启动自检**：应用启动与 `/api/health` 对 `「破晓文学」` 执行 `Intl.Segmenter('zh-CN', { granularity: 'word' })` 自检，缺失完整 ICU 多字词元能力时报错阻断。
- **双表解耦架构与长篇分章索引（V5.7）**：增设带 B-tree 索引的关系伴生表 `search_documents`（见 §5.5），以显式整型主键 `rowid` 与虚拟表 `search_documents_fts` 一一对齐。全站全文索引收录 `work`、**`work_chapter`（长篇分章表 `work_chapters` 每章独立建索引行，并以 `related_work_id = work_chapters.work_id` 绑定所属作品）**、`review`、`essay`、`lore`、`salon`、`book_chapter` 正文，不索引任何共读气泡（登录成员独立查询本人 `margin_bubbles`）。
- **`buildSearchTokens(text)` 双列保序分词（根治生造专名漏检与跨章假阳性，D28、D55）**：
  1. **常规词元列（`body_seg_tokens` / `title_seg_tokens`）**：以 `Intl.Segmenter('zh-CN', { granularity: 'word' })` 提取中文词汇与西文词元，按原文顺序空格拼接；
  2. **保序双字元列（`body_bigram_tokens` / `title_bigram_tokens`）**：**取消 Bigram 去重**，对文本中每段长度 `≥ 2` 的连续 CJK 汉字串按原文位置顺序输出完整重叠双字元序列（如 `帕尔克蒙` → `帕尔 尔克 克蒙`，标点/换行处插入 **`unicode61` 保留非标点字母词元哨兵 `_s_`**，防止 `unicode61` 吞掉标点导致跨句首尾字拼成伪短语），独立写入保序双字元列。
  3. **自然中文高亮摘录源（`plain_excerpt_text`）**：`search_documents` 伴生表额外存储清洗后的自然纯文本摘录源 `plain_excerpt_text`（供命中后在应用层做精确高亮截取，避免把分词空格或 Bigram 碎片暴露给读者）。
- **查询、短词匹配、未揭面防泄密与权限过滤**：
  1. **中英/数汉混排查询拆解规则（V5.7）**：用户输入剥离/转义 FTS5 保留字（`*`、`"`、`NEAR`、`AND/OR/NOT`）后，按字符脚本边界拆分为连续片段——① 长度 **`≥ 2` 的连续 CJK 汉字段**转为 `title_bigram_tokens` / `body_bigram_tokens` 的**保序短语查询**（如 `帕尔克蒙` → `"帕尔 尔克 克蒙"`，彻底消除跨章假阳性）；② **拉丁字母/数字词元**（如 `SF`、`V5`、`2026`、`AI`）及混排中夹杂的**孤立单汉字**（如 `第3届破晓` 中的 `第`、`3`、`届` 与 `破晓`）转为 `title_seg_tokens` / `body_seg_tokens` 词元匹配；③ 各拆解段之间以逻辑 `AND` 组合后按 BM25 排序 `JOIN search_documents d ON d.rowid = search_documents_fts.rowid`，确保中英混排与数汉混排精确召回。
  2. 当净化后有效查询为单字（长度 `= 1`）或纯符号编码时，跳过 FTS 扫描，**对查询词强制转义 SQL 通配符 `%`、`_` 与 `\`（`LIKE ? ESCAPE '\'`）**后，直接对 `works.title`、`authors.display_name`（强制 `work_authors.is_revealed = 1`）、`lore_entries.title` / `aliases_json` 执行参数化查询，并与主检索共用完全相同的权限过滤层。
  3. **未揭面作品作者索引隔离（D54、D55）**：当 `work_authors.is_revealed = 0` 时，作品索引仅写入阶段编号 `stage_alias_code`，**严禁将真实笔名写入 `search_documents_fts` 或 `plain_excerpt_text`**；待活动揭面事务翻转 `is_revealed = 1` 时，同事务为关联作品置 `works.needs_search_reindex = 1`，提交后在 Next.js `after()` 中分批回写 `search_documents_fts` 并清零标志位（失败时由 `GET /api/internal/cron/events-tick` 兜底重试，无需额外队列表）。
  4. **D22 级联免重分词（覆盖分章与摘句）**：`search_documents` 新增 `related_work_id` 列并建索引（`work_chapter`、`review`、`salon` 摘句均写入对应 `related_work_id`）；作品转 `members_only` 时，仅需在短事务内单条 SQL `UPDATE search_documents SET visibility_scope = 'members_only' WHERE (doc_type = 'work' AND entity_id = ?) OR related_work_id = ?` 即可一次性级联收拢该 `work` 主记录、**全部 `work_chapter` 分章记录**、关联 `review` 及关联 `salon` 摘句（`salon_posts.source_work_id`），无需读取正文重新分词写 FTS。
  5. **防剧透与报名门禁**：在返回任何计数或摘要前，SQL 层强制校验 `visibility_scope`（共读章节 `JOIN reading_books` 与 `reading_chapters` 并 `LEFT JOIN reading_enrollments` 校验 `book.status <> 'taken_down'` 及 `07` 双分支防剧透门禁：`((enrollment.user_id IS NULL AND book.access_mode = 'concluded_members_readonly') OR (enrollment.user_id IS NOT NULL AND (enrollment.spoiler_lock_enabled = 0 OR chapter_index <= enrollment.last_chapter_index)))`；灰测世界观校验白名单；`⌘K`「作者书房（`authors`）」分组在单字与多字查询下统一对 `authors.display_name` / `slug` 执行独立索引列查询并过滤未揭面与隔离关联）；`is_spoiler_zone = 1` 命中默认折叠摘要为 `[含剧透讨论摘要 · 点击展开]`。

### R8 三层异地加密灾备、分权清理与恢复演练（D06、D25）

将快速回滚、完整灾难重建与长期文化保存严格拆分为三层，杜绝把脱敏文化归档误作整站灾备件：

1. **第一层 · Turso 原生 PITR（快速逻辑回滚）**：
   - 生产库启用 Turso PITR（保留窗口不低于 10 天，留出临时恢复库配额），应对误操作快速回滚（目标 **PITR RTO ≤ 4 小时**）；不将平台商 PITR 当作唯一备份。
2. **第二层 · 每日一致时点全密文灾备包 + 成都只读拉取（目标异地 RPO ≤ 24 小时，空环境重建 RTO ≤ 8 小时，D52、V5.7）**：
   - **云端定时产包与权限自洽（`.github/workflows/disaster-backup.yml`，每日北京时间 `03:00`）**：**常规每日备份流仅持 `TURSO_READONLY_AUTH_TOKEN` 只读令牌与 `powlshaw-backups` 写入令牌，物理隔离一切数据库写凭证**，通过**单只读连接逻辑导出**获取完整 SQLite/SQL 逻辑镜像（含全部 **50 张表**的账号密码哈希、`claimed_by_user_id`、修订历史、无记名选票及私密数据），**不在只读作业中尝试创建或销毁 PITR 临时库**；若未来启用基于 Turso PITR 时点分叉临时库导出，必须显式隔离独立的最小权限运维凭据 `TURSO_PITR_OPS_TOKEN`（仅限指定库 fork/destroy，与业务读写令牌及 `CLEANUP_SECRET` 物理隔离）。按同一时点数据库引用的正式媒体清单对比 `powlshaw-backups` 桶中的**全密文内容寻址对象池 `cas/<hmac_sha256>.age`**（对象键使用独立固定盐 `BACKUP_CAS_HMAC_KEY` 对明文 SHA-256 计算 HMAC 防止已知文件哈希探测，**上传前经同一 `age` 公钥流式加密**），**仅增量上传新增密文对象**，确保 `powlshaw-backups` 桶内数据库与全部媒体 100% 密文态落盘；将数据库镜像与包含 schema 版本、全量对象键、明文/密文双校验和的独立恢复清单 `manifest-YYYYMMDD.json` 用固定版本标准 **`zstd` CLI** 压缩，再经 **`age` 公钥**非对称加密为 `disaster-YYYYMMDD.tar.zst.age` 写入开启**固定 `90 天` Bucket Lock 保留策略**的 `powlshaw-backups` 桶（`age` 解密私钥与 `BACKUP_CAS_HMAC_KEY` 离线冷存，成都服务器无私钥）。
   - **成都轻量节点单向拉取与运维告警（`deploy/chengdu-cold-backup/`）**：每日北京时间 `04:00` 由 `systemd timer` 使用仅具 `powlshaw-backups` 桶 `Object Read Only` 权限的独立令牌执行 `rclone copy` 同步增量 `cas/*.age` 与当日 `.tar.zst.age` + 签名校验单，核对文件大小与 SHA-256 通过后才登记成功并按策略轮转旧包（永远保留最后一份已知验证通过的恢复点）。**故障告警统一走 GitHub Actions 失败通知与 `OPS_ALERT_WEBHOOK_URL` 运维 Webhook**（连续失败、超 24h 无新包、磁盘告警或哈希不符立即触发，不违背 `00 §1.3` 排除短信/微信/QQ 推送）。
3. **第三层 · 低频脱敏主权文化归档包（`backup-sovereign.ts`）**：
   - 按周/月度或活动结项里程碑运行，产出人类可读的开放格式归档（全量公开及内部馆藏作品 `.md`、评议 `.xlsx`/`.json`、活动规则快照与聚合赛果 `.json`、世界观词条 `.md`、讨论室 `.json`），**严格剔除 `users` 密码/令牌、`sessions`、隔离马甲 `claimed_by_user_id`、`event_match_votes.voter_user_id` 及个人私密抽屉**；保留 30 份周期快照 + 12 份月度快照，加密后同步备份桶。
4. **读写凭证物理分离与分权清理（禁止全库任意删除入口，D51、D52）**：
   - `staging` 临时对象与未完成 multipart：由 R2 24h 生命周期兜底。
   - 灾备作业完成当日 `disaster-YYYYMMDD.tar.zst.age` 与增量 `cas/*.age` 落盘后，仅携带 `Authorization: Bearer ${CLEANUP_SECRET}` 调用独立鉴权端点 **`POST /api/internal/cleanup-expired`**：**应用服务端不盲信请求体声明，而是使用独立只读凭据（`R2_BACKUPS_READONLY_*`）直接查验 R2 `powlshaw-backups` 中当日 `disaster-YYYYMMDD.tar.zst.age` 与 `manifest-YYYYMMDD.json` 对象的真实存在性、非零体积与校验和（ETag/SHA-256 核验）**；仅当服务端独立核验通过后，才更新 `site_settings['backup.last_verified_at']`，并在确认处于 24 小时新鲜窗口内后，由应用服务端使用数据库写凭证按固定条件按 `LIMIT 500` 分批有上限删除过期 `sessions`、过期邀请码与重置口令、`> 24h` 的 `auth_rate_limits` 与过期 `action_rate_limits`、过期 `notifications`（已读超 180 天、单用户超 1000 条最旧已读与未读超 365 天，对齐 `03`），以及 `media_assets` 中超 **7 天**未绑定的 `'staged'` 孤儿对象（服务端核验失败或 `backup.last_verified_at` 过期时立即拒绝执行清理并留存审计日志）。
   - 正式已绑定（`'active'`）媒体对象：严禁按年龄或前缀盲删（作品转内部馆藏绝不删除媒体）；仅在极端人工清理场景下复查正文、全量 `work_revisions`/`work_chapters`/`work_drafts`/`lore_revisions`、`upload_jobs` 及最近灾备覆盖后由管理员确认回收。
5. **恢复演练硬判据**：上线前（P1 首次演练 + P7 全量演练）及每次大版本前，必须在隔离空库与空桶中执行 `restore-verify.ts` 解密导入，同时满足 **「数据库可导入、`PRAGMA foreign_keys_check` 零违例、关键表计数与全文索引可用、全部引用媒体 SHA-256 核对一致」** 方可判定演练通过；灾难切换上线前须补重放下架/删除记录并清空旧会话与重置口令，防止复活已撤权内容。

## 5. 数据

本模块拥有 2 张站务基础表、4 张平台安全/限流/上传/媒体映射底座表、1 张检索关系伴生表与 1 张 FTS5 虚拟表（共 **8 张表对象**）：

### 5.1 `site_settings`（全站配置与失效补偿键值表，D56）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `key` | TEXT | PK | 配置键（须登记于下表全站键名注册表） |
| `value_json` | TEXT | NOT NULL | 经各对应 Zod Schema 校验的 JSON 值 |
| `updated_by_id` | TEXT | NULLABLE FK → `users.id ON DELETE SET NULL` | 最后修改的管理员 ID |
| `updated_at` | TEXT | NOT NULL | UTC ISO 时间 |

**全站权威 `site_settings` 键名注册表**：

| 键名 (`key`) | JSON 值结构 | 默认值 | 归属与用途 |
| --- | --- | --- | --- |
| `lore.mode` | `"hidden" \| "teaser_gray_test" \| "public_open"` | `"hidden"` | `08` 世界观共创馆三态全局开关（与 `lore_universes.visibility_state` 同构），由 `proxy.ts` 与 `/api/media/lore/*` 实时读取 |
| `home.featured_event_id` | `string \| null` | `null` | `09` 首页排印封面指定主推活动 ID（为 `null` 时按休赛期馆藏封面渲染） |
| `cache.pending_tags` | `string[]` | `[]` | `01` D22 下架等关键操作待补偿刷新的 `cacheTag` 队列，由 `updateTag` 或 `/api/internal/revalidate` 排空 |
| `clock.excluded_work_ids` | `string[]` | `[]` | `09` / `01` 从首页文学时钟语料中剔除的作品 ID（含下架作品联动写入） |
| `about.charter_md` | `string` | 预置《破晓旧制》 | `09` `/about` 页面可编辑的《破晓旧制》Markdown 正文 |
| `backup.last_verified_at` | `string \| null`（UTC ISO） | `null` | `01` 最近一次加密灾备包落盘验校通过时间戳，作为 `POST /api/internal/cleanup-expired` 清理前置门闩 |
| `migration.frozen_phases` | `Array<"works" \| "reviews" \| "events">` | `[]` | `10` 已冻结的历史迁移阶段列表，防止上线后误重跑历史导入脚本 |
| `wander.almanac_seed` | `string` | 固定种子串 | `09` 漫游页每日写作黄历确定性伪随机种子 |
| `prologue.epigraph_pool` | `string[]` | 预置门廊短句数组（源自 `site-copy.ts`） | `09` 门廊扉页 `/` 随机抽取短句库，管理员可在 `/desk/admin` 随时增删改（D66） |
| `site.copy_overrides` | `Record<string, string>` | `{}` | `01`/`09` 全站界面与运营文案运行时热覆写映射表，叠加在 `apps/web/src/config/site-copy.ts` 之上（D67） |

### 5.2 `legacy_redirects`（旧站 URL 301 重定向表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `old_path` | TEXT | PK | 标准化后的旧站路径（源自 `网站残骸.xml`） |
| `new_path` | TEXT | NOT NULL | 目标站内路径（如 `/works/ps-01-xxx`） |
| `status_code` | INTEGER | NOT NULL DEFAULT 301 | HTTP 状态码（301/308） |
| `created_at` | TEXT | NOT NULL | 创建时间 |

### 5.3 `auth_rate_limits`（双层防 DoS 登录与口令限流表，D27）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `scope_key` | TEXT | PK | 限流键：`user_ip:<username>:<ip_sha256>` 或 `ip:<ip_sha256>`（另可记 `alert_user:<username>` 仅告警不封锁） |
| `failure_count` | INTEGER | NOT NULL DEFAULT 0 | 当前滑动窗口内失败次数 |
| `window_started_at` | TEXT | NOT NULL | 当前 15 分钟窗口起点 UTC 时间 |
| `locked_until` | TEXT | NULLABLE | 锁定截止 UTC 时间（未锁定时为 `NULL`） |
| `updated_at` | TEXT | NOT NULL | 最近更新时间（供 `> 24h` 分批清理） |

索引：`idx_auth_rate_limits_updated (updated_at)`。

### 5.4 `upload_jobs`（R2 临时桶预签名上传与事务外解析状态表，D46）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID（兼作客户端 `/commit` 幂等键） |
| `uploader_user_id` | TEXT | NULLABLE FK → `users.id ON DELETE SET NULL` | 发起上传的用户（V5.7 改为 `SET NULL` 保留审计与残留清理追溯） |
| `purpose` | TEXT | NOT NULL | `'work_docx' \| 'work_media' \| 'work_pdf' \| 'lore_media' \| 'reading_book' \| 'reviews_xlsx'` |
| `target_entity_id` | TEXT | NULLABLE | 关联作品/书籍/活动 ID |
| `staging_key` | TEXT | UNIQUE NOT NULL | `powlshaw-staging` 桶内对象键 |
| `expected_mime` | TEXT | NOT NULL | 申请时声明 MIME（禁止 `image/svg+xml`） |
| `declared_bytes` | INTEGER | NOT NULL | 前端申请 `/presign` 时提交并签入 R2 `ContentLength` 的精确字节数（D53） |
| `max_bytes` | INTEGER | NOT NULL | 业务类型允许的授权字节上限 |
| `status` | TEXT | NOT NULL DEFAULT `'pending_upload'` | `'pending_upload' \| 'processing' \| 'committed' \| 'failed'` |
| `processing_started_at` | TEXT | NULLABLE | 本次抢占进入 `'processing'` 的 UTC 时间（用于 `330s` 租约超时回收，含 Fluid Compute `maxDuration + 30s` 缓冲与分章续租） |
| `attempt_count` | INTEGER | NOT NULL DEFAULT 0 | 已执行的处理尝试次数（上限 `3` 次）；每次抢占递增并作为 **Fencing Token** 嵌入阶段性 R2 对象路径与终态 CAS 校验（`WHERE id = ? AND status = 'processing' AND attempt_count = :mine`） |
| `progress_json` | TEXT | NULLABLE | 分段解析进度 JSON（如 `{ phase, processedChapters, totalChapters }`，供 `GET /api/desk/uploads/[jobId]` 轮询） |
| `staged_media_keys_json` | TEXT | NULLABLE | 处理中已写入 `powlshaw-media` 但尚未提交事务的临时键清单（租约回收或失败时清理，D53） |
| `result_json` | TEXT | NULLABLE | 提交成功后的正式媒体键或解析摘要 JSON（供重入幂等返回） |
| `error_message` | TEXT | NULLABLE | 校验或解析失败原因 |
| `expires_at` | TEXT | NOT NULL | 任务过期 UTC 时间 |
| `updated_at` | TEXT | NOT NULL | 状态更新时间 |
| `created_at` | TEXT | NOT NULL | 创建时间 |

索引：`idx_upload_jobs_user_status (uploader_user_id, status)`、`idx_upload_jobs_expires (expires_at)`。

### 5.5 `search_documents` 与 `search_documents_fts`（全文检索双表，D28、D55）

```sql
CREATE TABLE search_documents (
  rowid INTEGER PRIMARY KEY,
  doc_type TEXT NOT NULL,          -- 'work' | 'work_chapter' | 'review' | 'essay' | 'lore' | 'salon' | 'book_chapter'
  entity_id TEXT NOT NULL,         -- 对应业务表主键 ULID
  related_work_id TEXT,            -- 关联作品 ULID（review/salon 摘句等指向对应 work，支持 D22 单表级联）
  visibility_scope TEXT NOT NULL,  -- 'public' | 'members_only' | 'reading_chapter:<bookId>' | 'lore_gray:<universeId>'
  is_spoiler_zone INTEGER NOT NULL DEFAULT 0,
  plain_excerpt_text TEXT NOT NULL DEFAULT '', -- 清洗后的自然中文纯文本摘录源（供命中后高亮展示）
  updated_at TEXT NOT NULL,
  CONSTRAINT uniq_search_doc UNIQUE (doc_type, entity_id)
);

CREATE INDEX idx_search_vis ON search_documents (visibility_scope, doc_type);
CREATE INDEX idx_search_related_work ON search_documents (related_work_id);

CREATE VIRTUAL TABLE search_documents_fts USING fts5(
  title_seg_tokens,                -- Intl.Segmenter 标题词元（未揭面作品仅含 stage_alias_code）
  title_bigram_tokens,             -- 保序不去重标题 CJK Bigram 序列（支持短语匹配）
  body_seg_tokens,                 -- Intl.Segmenter 正文词元
  body_bigram_tokens,              -- 保序不去重正文 CJK Bigram 序列（消除跨章假阳性）
  tokenize = 'unicode61'
);
```

### 5.6 `media_assets`（统一媒体映射、O(1) 鉴权与孤儿回收表，D51）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `owner_type` | TEXT | NOT NULL | `'work' \| 'lore' \| 'reading_book' \| 'private_drawer'` |
| `owner_id` | TEXT | NOT NULL | 所属作品 / 世界观宇宙 / 共读书籍 / 用户 ID |
| `file_name` | TEXT | NOT NULL | 逻辑路由文件名（统一采用纯随机 UUIDv4 / nanoid，如 `<randomUuid>.webp` / `<randomUuid>.pdf`，阻断盲审时间戳侧信道） |
| `storage_key` | TEXT | UNIQUE NOT NULL | `powlshaw-media` 桶内不可变对象键 |
| `mime_type` | TEXT | NOT NULL | 经服务端魔数核验后的真实 MIME（严禁 `image/svg+xml`） |
| `byte_size` | INTEGER | NOT NULL | 处理落盘后的真实字节数 |
| `sha256` | TEXT | NOT NULL | 落盘对象 SHA-256（用于灾备增量比对与恢复校验） |
| `scope` | TEXT | NOT NULL DEFAULT `'published'` | `'published'` \| `'draft_only'`（草稿隔离：`/api/media/works/*` 对 `draft_only` 仅放行作者与 `admin`，草稿合并发布时原子翻转为 `'published'`，V5.7 新增） |
| `chapter_index` | INTEGER | NULLABLE | 仅 `owner_type = 'reading_book'` 使用，供 `/api/private/media/books/[bookId]/[file]` 执行章节级进度锁（V5.7 新增） |
| `is_bright` | INTEGER | NOT NULL DEFAULT 0 | 上传期由 `sharp` 自动计算的高亮度/白底标记（`1` = 平均亮度 `≥ 0.70` 或边缘白底占比 `≥ 0.60`，驱动 `02/04` 夜间插图精准柔化降亮；非位图恒为 `0`，D61） |
| `status` | TEXT | NOT NULL DEFAULT `'staged'` | `'staged'`（上传未绑定正文或已删 `draft` 作品降级，7 天后可回收）\| `'active'`（已绑定实体，受保护） |
| `uploaded_by_user_id` | TEXT | NULLABLE FK → `users.id ON DELETE SET NULL` | 上传者（历史迁移为 `NULL`） |
| `created_at` | TEXT | NOT NULL | 创建 UTC 时间 |
| `updated_at` | TEXT | NOT NULL | 更新 UTC 时间 |

索引：`UNIQUE idx_media_assets_route (owner_type, owner_id, file_name)`（支撑媒体逻辑端点 O(1) 路由查找）、`idx_media_assets_orphan (status, created_at)`（支撑 7 天孤儿对象扫描回收）。

### 5.7 `action_rate_limits`（全站 UGC 写接口通用分布式限流表，D55）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `scope_key` | TEXT | PK | 限流键：`<action_type>:user:<uid>` 或单目标复合键 `<action_type>:user:<uid>:target:<targetId>`（如 `askbox_submit_target:user:<uid>:target:<aid>`、`comment_create:user:<uid>`、`vote_cast:user:<uid>`） |
| `action_type` | TEXT | NOT NULL | `'askbox_submit' \| 'askbox_submit_target' \| 'askbox_reply' \| 'comment_create' \| 'review_write' \| 'postscript_create' \| 'bubble_write' \| 'salon_write' \| 'work_save' \| 'work_draft_save' \| 'upload_presign' \| 'work_mark' \| 'vote_cast' \| 'report_submit'` |
| `hit_count` | INTEGER | NOT NULL DEFAULT 0 | 当前窗口内请求次数 |
| `window_started_at` | TEXT | NOT NULL | 当前滑动窗口起点 UTC 时间 |
| `expires_at` | TEXT | NOT NULL | 窗口自然过期 UTC 时间（供 `POST /api/internal/cleanup-expired` 批量清理） |
| `updated_at` | TEXT | NOT NULL | 最近更新时间 |

索引：`idx_action_rate_limits_expires (expires_at)`。

## 6. 权限、缓存与 SEO

- **媒体路由实时权威鉴权**：`/api/media/works/[workRef]/[file]`（不可变 `works.slug`）、`/api/media/lore/[universeId]/[file]`、`/api/private/media/books/[bookId]/[file]` 与 `/api/private/media/drawer/[userId]/[file]` 均经 `media_assets` O(1) 实时查库验权（含 `scope = 'draft_only'` 与 `chapter_index` 章节进度锁），不进入边缘公共缓存，通过后返回 `120s` R2 Presigned GET `307`（非公开/草稿/共读私有媒体强制附 `response-cache-control=private, no-store`）。
- **检索权限硬规则（`visibility_scope`，D28、D55）**：
  - `guest`：仅匹配 `d.visibility_scope = 'public'`。
  - `member`：可匹配 `'public'`、`'members_only'`、已报名或结营只读的 `'reading_chapter:<bookId>'`（`JOIN reading_books book` 与 `reading_chapters` 并以 `LEFT JOIN reading_enrollments enrollment` 校验 `book.status <> 'taken_down'` 及 `07` 双分支防剧透锁：`((enrollment.user_id IS NULL AND book.access_mode = 'concluded_members_readonly') OR (enrollment.user_id IS NOT NULL AND (enrollment.spoiler_lock_enabled = 0 OR chapter_index <= enrollment.last_chapter_index)))`），以及个人白名单命中的 `'lore_gray:<universeId>'`；另可独立检索本人 `margin_bubbles`。
  - **隔离马甲原则**：检索双表不存储任何 `user_id`；`strictly_isolated` 笔名仅索引该马甲公开名。
- **旧站重定向（零常规请求远程 RTT）**：不在 `src/proxy.ts` 查询 `legacy_redirects`；仅在路由未命中落入 `not-found` 兜底时按缓存字典（`'use cache'` + `cacheTag('legacy-redirects')`）比对返回 301。

## 7. 边界情况

1. **客户端直传中断或重复点击 `/commit`**：中断文件由 `staging` 桶 24h 生命周期自动回收；重复请求 `/commit` 命中同一 `upload_jobs.id`，若已 `'committed'` 直接幂等返回 `result_json`，若 `'processing'` 返回处理中提示，绝不重复入库。
2. **攻击者恶意轮询管理员用户名爆破**：仅触发攻击源 IP 下的 `user_ip:admin:<attacker_ip>` 与 `ip:<attacker_ip>` 429 封禁，管理员从正常网络仍可顺利登录并在后台看到爆破告警。
3. **D22 下架瞬间边缘缓存尚未刷新**：由于 `src/proxy.ts` 与 `/api/media/works/*` 均在首字节实时单点查询 `works.visibility`，未登录访客点入作品页或拉取图片在 **0 秒内立即收到真 403**，外围列表缓存在 `updateTag` 或 `cache.pending_tags` 补偿后同步消失。
4. **FTS5 特殊字符或单字生造词查询**：保留字一律转义剥离；生造多字专名由 CJK Bigram 精确召回，单字查询自动切换至参数化标题/已揭面笔名/词条别名索引查询并套用同一权限过滤。

## 8. 验收标准

- [ ] P1 在真实独立 Preview 环境（Turso Cloud `libSQL` + R2 三私有桶 + 成都节点）跑通五条闭环：外键/FTS5/短事务核验、三桶直传与 ZIP 炸弹拦截、热缓存下 D22 撤权零延迟收口、海外 `age+zstd` 产包 + 成都只读拉取校验、从空库与空桶完整恢复演练；并完成至少两个大陆成员网络实测敲定 `hkg1`/`sin1` 同区。
- [ ] `GET /api/health` 在缺完整 ICU 分词或外键未开启时明确报错阻断。
- [ ] Playwright 断言未登录/无权访问 `/reading/[slug]/[chapter]`、私有作品、非白名单灰测 `/lore/*` 及越权访问 `/desk/admin` 均返回**真实 HTTP `403` 状态码**（非流式 200）及完整 `withPrivateNoStore()` 响应头；未登录访问 `/desk/*`、`/inbox` 返回 `307`。
- [ ] Playwright 断言全站默认 HTML `<meta name="robots">` 含 `noindex`，仅 5 个白名单索引页（`/`、`/home`、`/about`、`/powlshaw`、`/events`）与显式开启收录的公开作品/书房输出 `index` 且未被误挂 `X-Robots-Tag: noindex`。
- [ ] 模拟单一 IP 对 `admin` 连续错误登录 5 次返回 429，切换另一正常 IP 登录 `admin` 依然成功（防 DoS 误锁验证）。
- [ ] `restore-verify.ts` 在隔离空环境还原加密灾备包（含 `cas/<hmac_sha256>.age` 全密文对象）后，50 张表记录数、`PRAGMA foreign_keys_check`、作品正文与全部正式媒体 SHA-256 100% 一致。
- [ ] Playwright 与接口测试验证：公网直访或伪造 `x-ps-internal-*` 头访问 `/_forbidden` 与 `/_lore-teaser` 返回 `404`；重放超过 5 秒的内部签名头返回 `404`；携带有效 `ps_session` 访问公开可收录页返回 `Cache-Control: private, no-store...` + `Vary: Cookie` 且不含 `X-Robots-Tag: noindex`；携带过期或已封禁（`suspended`）账号 `ps_session` 立即返回 `Max-Age=0` 清 Cookie 并降级 `guest`；Turso 故障模拟下私有路径返回 Fail-Closed `503`；`/login?next=//evil.com` 被正则拦截回退 `/home`；上传 `image/svg+xml` 拒绝、含 EXIF 照片落盘后 EXIF 归零，且上传白底样图与夜景暗图后 `media_assets.is_bright` 分别准确记为 `1` 与 `0`（D61）；`/commit` 中途崩溃后 `330s` 租约回收并经 Fencing Token 阻止旧 Worker 覆盖；`media_assets` `draft_only` 与 `chapter_index` 章节锁及 `response-cache-control=private, no-store` 断言通过；全站安全响应头（CSP、`X-Content-Type-Options: nosniff`、`frame-ancestors 'none'`）验收全绿。

## 9. 相对 V4 / V5.5 的变更

1. **收敛为云端唯一生产架构（D06）**：移除境外 Docker Compose、Caddy 与 `VACUUM INTO` 生产编排，锁定 Vercel + Turso Cloud (`libSQL`) + R2 三桶，并在 P1 前移真实云端五闭环与大陆双网实测选区。
2. **R2 三桶物理隔离与 `upload_jobs` 幂等状态机（D46）**：拆分 `staging` / `media` / `backups` 三私有桶，解析落盘移出短写事务，媒体逻辑路由实时验权签发 `120s` 预签名 `307`。
3. **首字节真 HTTP `403` 与权限优先收口（D22、D26）**：清除 `instant = false` 与 CLI 直调 `revalidateTag` 误用，由 `proxy.ts` 首字节权威预检 + 内部 `rewrite` 输出真 `403`，登录态评议/讨论室直出完整 SSR，新增 `/api/internal/revalidate` 与 `cache.pending_tags` 补偿。
4. **防 DoS 双层限流与伴生表 + CJK Bigram 检索（D27、D28）**：限流升级为 `user_ip` + `ip` 双层防跨 IP 锁死管理员；增设 `search_documents` 伴生表与 CJK Bigram 双写根治生造专名漏检与远程重分词开销。
5. **三层加密灾备与分权清理（D06、D25）**：区分 Turso PITR、每日 `age` 加密 + 标准 `zstd` 完整灾备包（媒体 SHA-256 去重增量、成都只读拉取验校）与低频脱敏文化归档，清理任务按数据类型分权且仅在灾备校验成功后执行。
6. **V5.6 平台安全、检索、上传与全站注册表收口（D51–D56）**：
   - 新增 `media_assets`（§5.6）与 `action_rate_limits`（§5.7），新增 `GET /api/media/lore/[universeId]/[file]`、`GET /api/desk/uploads/[jobId]` 与 `POST /api/internal/cleanup-expired`；
   - 强化 `/presign` 精确 `ContentLength` 锁定、禁传 SVG、`sharp` 强剥 EXIF、`/commit` `120s` 租约回收与 `powlshaw-media` 只读 CORS 白名单；
   - `proxy.ts` 增加过期会话清除降级 `guest`、`/_forbidden` 与 `/_lore-teaser` 无内部 HMAC 直访返 `404`、`/login?next=` 防开放重定向及 `cacheComponents` 静态壳 + 等高 `<Suspense>` 隔离，并固化全站 `site_settings` 与 `cacheTag` 注册表；
   - FTS5 拆为 `body_seg_tokens` + 保序不去重 `body_bigram_tokens` 双列并增设 `related_work_id` 与 `plain_excerpt_text`，单字 `LIKE` 强制转义 `%`/`_`，未揭面作品仅索引 `stage_alias_code`，修正结营只读 SQL `NULL` 边界；
   - 灾备 `cas/` 升级为 `cas/<hmac_sha256>.age` 全密文，备份只读凭证与清理写凭证物理分离。

## 10. 相对 V5.6 的变更（V5.7 修订要点）

1. **登录态 HTTP 边缘缓存与 `'use cache'` 数据层解耦（§4 R6）**：修复携带有效 `ps_session` 访问公开页时的缓存头冲突——凡有效登录态一律注入 `Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0`、`Pragma: no-cache`、`Vary: Cookie` 防个人顶栏跨用户泄露，公开可收录页仅剥离 `X-Robots-Tag: noindex`，底层正文仍复用服务端 `'use cache'`。
2. **`proxy.ts` 安全加固与性能优化（§4 R5–R6）**：入口强制剥离客户端伪造的 `x-ps-internal-*` 头，`x-ps-internal-rewrite` 含目标路径 + Unix 秒级时间戳（5 秒防重放窗口）；补充 `config.matcher` 排除静态资产；透传 HMAC 签名后的已验活用户上下文头 `x-ps-internal-user` 避免 SSR 二次查 `sessions`；Turso 异常时对私有路径执行 Fail-Closed（HTTP `503`）；滑动续期加 `24 小时`节流防并发写锁竞争。
3. **`upload_jobs` 异步化、Fencing Token 防踩踏与弱网分片预案（§4 R4、§5.4）**：明确 `/commit` 走异步后台任务（或 Vercel `maxDuration = 300`），租约阈值提至 `300s`；递增 `attempt_count` 作为 Fencing Token 嵌入阶段性 R2 写入路径，终态短事务强制 `WHERE id = ? AND status = 'processing' AND attempt_count = :mine`；共读 `.epub` 上限统一为默认 `≤ 25 MB`（Pro `50 MB`），补充大陆晚高峰指数退避重试与 `> 5 MB` Multipart Upload 分片直传预案。
4. **`media_assets` 草稿隔离、章节锁与统一路由（§3、§4 R4、§5.6）**：新增 `scope`（`'published' | 'draft_only'`）与 `chapter_index` 两列；作品媒体路由（V5.10.1 统一为 `/api/media/works/[workRef]/[file]`，不可变 `works.slug`）对 `draft_only` 与 `submitted_sealed` 仅放行作者与非参赛 `admin`；统一共读私有媒体路由为 `GET /api/private/media/books/[bookId]/[file]`；对所有非公开/草稿/共读私有媒体的 R2 Presigned GET 强制注入 `response-cache-control=private, no-store`。
5. **全库 50 张表 `ON DELETE` 外键矩阵与草稿孤儿清理（§4 R3、§5.4）**：补齐覆盖全部 50 张表的显式 `ON DELETE` 级联矩阵（同步 `work_revisions.chapter_id`、`salon_posts.source_work_id`）；`upload_jobs.uploader_user_id` 改为 `ON DELETE SET NULL`；明确物理删除 `draft` 作品时同事务将关联 `active` `media_assets` 原子降级为 `staged`。
6. **全局安全响应头（CSP）、Phase 0 环境变量总表与灾备链路自洽（§3.1、§3.2、§4 R8）**：新增全局安全响应头规范与 Phase 0 冻结环境变量/密钥总表；修正灾备只读令牌与 PITR 临时库的权限矛盾，明确 `powlshaw-backups` 固定 `90 天` Bucket Lock、GitHub Actions / Webhook 运维告警，以及 `/api/internal/cleanup-expired` 服务端独立查验 R2 当日备份对象后再执行清理。
7. **FTS5 混排/分章检索与异常生命期（§4 R5、R7、§5.5）**：补齐中英/数汉混排查询拆解规则与 `work_chapters`（`doc_type = 'work_chapter'`）分章索引及 D22 级联；补齐账号封禁（`suspended` 立即清空活跃 `sessions`）、成员退社软注销（`deactivated`）与作者 `≤ 15 分钟`零互动误发撤稿边界。

## 11. 相对 V5.7 的变更（V5.8 修订要点）

1. **外键级联矩阵表头与列对齐修正（§4 R3）**：将外键矩阵表头总数修正为 `共 50 张`（`07 共读` 修正为 `7` 张），并补齐 `margin_bubble_replies` 与 `margin_bubble_reactions` 缺失的首列模块归属单元格，与 `00-master.md` §6 的 `44 + 5 + 1 = 50` 口径严格一致。

## 12. 相对 V5.8 的变更（V5.9 修订要点）

1. **上传期图片自动亮度检测与题饰清单归位（§4 R1/R4、§5.6，D58、D61）**：`media_assets` 新增 `is_bright INTEGER NOT NULL DEFAULT 0`，在 `sharp` 剥离 EXIF 重编码阶段同步利用 `stats()` 计算 Rec.709 平均亮度与四边 `4%` 边缘带白底占比，支撑 `02/04` 正文插图在夜间仅对亮图精准柔化而保持夜景/暗调画作原貌；`apps/web/assets/` 目录补列 `etchings.manifest.json` 局部特写裁切清单。

## 13. 相对 V5.9 的变更（V5.10 / V5.10.1 修订要点）

1. **补齐门廊与全站文案注册表（D66、D67）**：`cacheTag` 注册表新增 `'prologue'` 与 `'site-copy'`；`site_settings` 注册表新增 `prologue.epigraph_pool`（门廊随机短句抽取库）与 `site.copy_overrides`（全站文案运行时热覆写映射），叠加于代码层集中词典 `apps/web/src/config/site-copy.ts`；D05 可收录索引页白名单同步扩展为 `/`、`/home`、`/about`、`/powlshaw`、`/events`。
2. **V5.10.1 核验收口与单仓契约拆包（P0-01–P0-14、单仓 worktree 隔离）**：① 全栈锁定 `next@16.4.5+` / `react@19.3+`，`proxy.ts` `x-ps-internal-user` 限 `<Suspense>` 动态只读边界、写操作强制 `getSession()` 并同步清 `ps_logged_in`；② 作品对外媒体路由统一收敛为 `/api/media/works/[workRef]/[file]`（以不可变 `works.slug` 为唯一标识）及全站 `<randomUuid>.<ext>` 文件名，彻底封堵 ULID 侧信道；③ 对齐 `07` 双分支防剧透 SQL、`08` `lore.mode` 枚举、11 张表 `ON DELETE` 策略、`330s` 上传租约、FTS5 `_s_` 哨兵与 `works.needs_search_reindex` + `after()` 检索回写；④ §4 R1 单仓目录正式纳入 `AGENTS.md`、`packages/contracts/`、`packages/db/`、`docs/handoff/` 与 `lib/server` / `lib/ui` 职责拆分，对齐双 `git worktree` 硬隔离。
