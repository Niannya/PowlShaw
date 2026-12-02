# 破晓（PowlShaw）规格修订日志：V5.10 → V5.10.1

> 修订日期：2026-12-02 ｜ 范围：`00-master.md` 至 `10-legacy-migration.md` 全套 11 份设计文档
> 性质：Phase 0 冻结前跨文档安全、Schema、缓存与迁移硬阻塞收口版（清零 14 项 P0、14 项 P1 与 7 项 P2）

## 一、14 项 P0 阻塞级修复

1. **P0-01 框架安全升级**：全套文档由 `next@16.3.4` / `react@19.2.8` 升级至 `next@16.4.5+` / `react@19.3+`，并移除已弃用的 `experimental.authInterrupts`（`00`、`01`、`02`）。
2. **P0-02 Vercel Cron HTTP 方法修正**：`events-tick` 由 `POST` 修正为 `GET /api/internal/cron/events-tick`；`cleanup-notifications` 统一合并进 `01` `POST /api/internal/cleanup-expired` 并受当日备份门闩保护（`03`、`05`）。
3. **P0-03 `proxy.ts` 防御纵深与 `cacheComponents` 边界**：限定 `x-ps-internal-user` 仅在 `<Suspense>` 动态边界只读路径复用；所有 Server Actions 与写 Route Handlers 强制直调 `getSession()` 验库（`01`）。
4. **P0-04 门廊 `/` 随机短句与 `'use cache'` 解耦**：`'use cache'` 仅缓存 `prologue.epigraph_pool` 数组与馆藏总数，随机抽句移至轻量客户端组件（外层预留 `min-height: 2 --lh` 防 CLS）或独立 `<Suspense>` + `connection()` 边界（`00`、`01`）。
5. **P0-05 「飞鸟归位」View Transition 异步时序修复**：优先采用 Next.js 16.4 / React 19.3 官方 `<ViewTransition>` + `<Link transitionTypes={['bird-return']}>`，降级路径明确 `Promise + useLayoutEffect(pathname)` 桥接与同名 DOM 排重（`00`、`02`）。
6. **P0-06 盲审期 ULID 毫秒时间戳侧信道封堵**：隐名作品对外媒体路由 `/api/media/works/[workRef]/[file]` 与 `/api/private/work-state/[slug]` 改用随机 `slug`/令牌，媒体文件名改用纯随机 UUIDv4/nanoid 替代 ULID（`01`、`04`）。
7. **P0-07 提问箱匿名权限三处统一**：明确全站提问箱仅限登录 `member` 投递（支持勾选对作者匿名、对管理员可溯源与静默拉黑），统一 `01` 限流说明与 `03` `askbox_allow_anonymous` 字段语义（`01`、`03`、`06`）。
8. **P0-08 `submitted_sealed` 参赛管理员利益冲突锁补齐**：在 `00`、`01` `proxy.ts` 与 `/api/media/works/*` 同步补入非参赛/非名册/非教练托管人校验（`00`、`01`）。
9. **P0-09 `01` 共读防剧透 SQL 与列名修正**：修复 `01` 四处旧版 `concluded_members_readonly` 短路防剧透锁 SQL，并将不存在的列 `reading_books.taken_down` 统一修正为 `status <> 'taken_down'`（`00`、`01`）。
10. **P0-10 `lore.mode` 枚举与 `/lore` 灰测状态码统一**：`01` 注册表统一为 `'hidden' | 'teaser_gray_test' | 'public_open'`，灰测态 `/lore` 入口页返 HTTP `200` + `noindex`，深层词条页返真 `403`（`01`）。
11. **P0-11 历史迁移与 `NOT NULL FK` / `UNIQUE` 冲突解除**：将 `event_judges.user_id`、`comments.user_id`、`review_postscripts.user_id` 统一改为 `NULLABLE FK ... ON DELETE SET NULL`（在线写接口由应用层强校验非空），`uniq_event_judge` 改为部分唯一索引 `WHERE user_id IS NOT NULL`（`01`、`04`、`05`、`06`、`10`）。
12. **P0-12 跨文档外键矩阵与 `authors.is_claimable` 收口**：将误插正文的 `is_claimable` 归位至 `03` `authors` 表；统一 `work_revisions.chapter_id`（`SET NULL`）、`work_marks`（多态）、`event_submissions`（`RESTRICT`）、`rule_snapshots`（`RESTRICT`）、`reviews`（`RESTRICT`/`SET NULL`）与 `margin_bubble_replies`（补 `user_id`）（`01`、`03`、`04`、`05`、`06`、`07`）。
13. **P0-13 `margin_bubbles` 补齐多章原创作品**：`target_type` 扩展为 `'work' | 'work_chapter' | 'book_chapter'`，消除多章作品段落索引碰撞（`07`）。
14. **P0-14 揭面检索更新队列落盘机制明确**：以 `works.needs_search_reindex = 1` + Next.js `after()` 分批回写 `search_documents_fts` + `GET /api/internal/cron/events-tick` 兜底重试替代悬空的队列表引用（`01`、`05`）。

## 二、关键 P1 工程风险与 P2 同步项修复

- **样式与布局**：Tailwind v4 修正为 `@theme inline` + `--spacing-*`；`tokens.css` 补全 `--shell-total-h`；`WorkIndexRow` 虚点线改为跨浏览器一致的半透明实线/SVG 细线；移动端 `< 400px` 报头补齐简写规则；`07` 拆章期写入 `<img>` 固有宽高防 CLS（`02`、`07`）。
- **检索、漫游与进度**：`01` FTS5 Bigram 跨句哨兵改为保留词元 `_s_` 并补齐 `authors` 分组查询策略；`09` `/wander` 明确客户端 Fisher-Yates 洗牌袋 + `sessionStorage` 去重；`07` 离线进度补传增加服务端单调合并防剧透锁倒退（`01`、`07`、`09`）。
- **运维、限流与异常流**：`upload_jobs` 租约提至 `330s`（含 `sharp` 并发 2 与续租）；CSP 补充 `worker-src 'self' blob:`；`cacheTag` 表补齐 `cacheLife` 推荐档位与按命名空间拆分 `site-copy`；补齐 `ps_logged_in=1` 同步清除、`/works/:slug/:chapterSlug` 门禁、6 项漏列 `action_rate_limits` 动作、`events.cron_notified_flags`、`work_authors.role`、`askbox_mutes` 实时过滤、逾期审稿直发与揭面 `cache.pending_tags` 补偿队列（`01`、`03`、`04`、`05`、`06`、`10`）。
- **文档基线与残留清理**：全套 11 份文档统一升级至 `V5.10.1`；修正 `01` 3 处 `/` 残留与「4 个白名单」旧口径；修正 `02` `AST-05`/`BrandMark`/四仪式表述；补顺 `08`/`10` 章节编号；修正 `09` `816` 公开篇数口径（`00`–`10`）。

## 三、二次交叉复核与协同架构收口（对齐 `v5_10.html`）

1. **提问箱 Shadowban 彻底实时化（`03`、`06`）**：从 `06` `askbox_items` 表定义与全部规则/验收/变更条目彻底移除废弃列 `muted_for_author_ids_json`，统一在投递通知与抽屉、`/inbox`、个人 RSS 查询中按 `askbox_mutes` 执行实时 `NOT EXISTS` 联查过滤（兼顾事后拉黑/解封即时生效与合写作品屏蔽提醒）。
2. **盲审媒体路由 `[workRef]` 与 UUIDv4/nanoid 全站统一（`00`、`01`、`04`、`05`、`07`、`08`）**：明确作品对外媒体路由 `/api/media/works/[workRef]/[file]` 与 `/api/private/work-state/[slug]` 统一以**不可变 `works.slug`** 作为唯一 `[workRef]`（首次发布或交稿封存后 `slug` 不可变更，未揭面/封存态拒绝按 `workId` 查询，移除未建列的 `public_media_token` 表述），并将 `01` `media_assets.file_name` 及 `04`/`07`/`08` 媒体对象键统一为纯随机 `<randomUuid>.<ext>`（UUIDv4/nanoid）。
3. **视图过渡、细线制、租约与表字段残留清零（`00`、`02`、`04`、`05`、`07`、`09`）**：
   - `00`、`02`、`09` 将日常 `180ms` 淡入与门廊「飞鸟归位」统一收敛为 Next.js 16.4 / React 19.3 `<ViewTransition>`（`Promise + useLayoutEffect` 降级仅作兜底），并齐修 `00` `D41` 与 `02` 仪式计数口径（3 项事件单次仪式 + 1 项门廊过渡仪式 = 四项仪式）；
   - `04` `works` 表补齐 `needs_search_reindex` 标记列，同步消除 `05` 历史章节遗留的「检索更新队列」旧表述；
   - `00`、`02`、`09` 全面统一 `WorkIndexRow` 行间细线为 `1px solid color-mix(...)` / SVG `stroke-dasharray="1 2"` 细线，清除 `00` P7 `300s` 与 `04` 删草稿直删 R2 的旧表述。
4. **单仓契约拆包与三端协同架构落盘（`00`、`01`、`AGENTS.md`）**：
   - `01` §4 R1 与 `00` §5/§7 纳入 `AGENTS.md`、`packages/contracts/`、`packages/db/`、`docs/handoff/`、`apps/web/src/config/site-copy.ts` 及 `src/lib/server/` 与 `src/lib/ui/` 职责拆分；
   - `01` `cleanup-expired` 通知清理条件与 `03` 对齐（`LIMIT 500` 分批、已读 `> 180` 天、单用户 `> 1000` 条、未读 `> 365` 天）；
   - 配套落地仓库根目录 `AGENTS.md` 与 `docs/superpowers/specs/2026-12-02-powlshaw-v5.10.1-audit-and-tri-model-plan.md` 固化双 `git worktree` 写权矩阵与三端流水线。
