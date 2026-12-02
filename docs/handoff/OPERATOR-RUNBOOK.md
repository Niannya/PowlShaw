# 破晓（PowlShaw）V5.10.1 三模型协同总控实操手册（人类指挥官专用 · P1 起步版）

> **本手册只给你本人看，不需要发给模型。**
> 当前进度：**Phase 0（清基、锁依赖、冻结契约、切出双工作树 `v5.10.1-phase0`）已完成**。本手册直接从 **P1** 衔接至 **P7 上线**，采用 **「单工作树交替（`ds4.1flash` 80% 强约束堆量初建 → `GPT-6.2 Sol` 20% 破防点穴收束）× `Gemini 4 Carbon` 独立 UI 树」** 架构，在零文件冲突、零质量折损前提下节省约 **75%–80% 的 6.2 Sol 额度**。

## 一、四份核心文件与双工作树布局速览

### 1. 你手头的四份文件各司其职

| 文件路径 | 给谁用 | 作用 |
| --- | --- | --- |
| `docs/handoff/OPERATOR-RUNBOOK.md` | **仅你本人阅读** | 你的总控台剧本：P1–P7 每一步开什么模型、挂载什么文件、粘贴哪段 Prompt 与 PowerShell 合流命令 |
| `docs/handoff/DS41FLASH-EXECUTION-SPEC.md` | **发给 DSH（`ds4.1flash`）** | 第一棒主力契约：用充裕额度执行微任务全量初建、80–120 条穷举测试、十二铁律二轮自检与 `relay-flash-to-sol.md` 索引 |
| `docs/handoff/SOL62-EXECUTION-SPEC.md` | **发给 DSH（`GPT-6.2 Sol`）** | 第二棒精悍收束契约：跳过机械代码，专做 10–20 条破防红队、高危模块点穴修补、机械返工退回与 `state-core.md` 封板 |
| `docs/handoff/CARBON-EXECUTION-SPEC.md` | **发给 Antigravity（`Gemini 4 Carbon`）** | 前端设计系统、排印装帧、动效、内置 `flash` 子代理分流与四断点浏览器验收契约（保持原版不变） |

### 2. 本地磁盘三目录布局（保持现有双工作树零改动）

| 本地绝对路径 | Git 分支 | 绑定的软件与模型 | 你的操作准则 |
| --- | --- | --- | --- |
| `e:\Tzimtzum\powlshaw` | `main` | **无常驻模型（主仓合并枢纽）** | 保持干净，只在这里执行 `git merge` 与打阶段 Tag |
| `e:\Tzimtzum\powlshaw-core` | `feat/core` | **DSH 桌面端（`ds4.1flash` 第一棒 → `GPT-6.2 Sol` 第二棒交替）** | DSH 永远只打开这个目录；每阶段先切 `ds4.1flash` 新会话跑完，再切 `GPT-6.2 Sol` 新会话收束 |
| `e:\Tzimtzum\powlshaw-ui` | `feat/ui` | **Antigravity × `Gemini 4 Carbon`** | Antigravity 永远只打开这个目录；P1 与后端全并行，P2–P6b 在后端合流后一步直连真库 |

## 二、开工前软件配置速查（DSH 双模型切换 + Antigravity）

### 2.1 DSH 桌面端（`e:\Tzimtzum\powlshaw-core`）

1. **第一棒（主力初建）**：模型切为 **`ds4.1flash`**，开启工作区文件读写与本地终端执行权限（允许自主循环跑 `pnpm test`、`pnpm typecheck`、`pnpm verify` 与 `git commit`）。
2. **第二棒（破防收束）**：**务必先点 New Session 新建干净会话**，再把模型切为 **`GPT-6.2 Sol`（High；P2 沙盒 / P4 盲审 / P5 防剧透可开 xHigh）**，绝不沿用 Flash 的超长上下文！
3. **必开 Skills**：`ff-develop`、`ff-debug`、`ff-perf`、`ff-review`、`ff-update`、`ff66ccff`。

### 2.2 Google Antigravity（`e:\Tzimtzum\powlshaw-ui`）

1. **模型档位**：顶部固定选 **`Gemini 4 Carbon (High)`**（Tier-B 机械后台表单仍由 Carbon 自动派发内置 `flash` 子代理）。
2. **必开插件**：`modern-web-guidance-plugin`、`agentic-bundle-web-app`、`vercel-plugin`、`superpowers`、`context-mode`、`context7`、`chrome-devtools-plugin`、`antigravity-sidecar-studio`、`agy-powertools`（无关插件如 `figma`/`firebase`/`gdocs` 等可继续保持关闭省 Token）。
3. **换新对话原则**：每进入下一阶段，务必新建干净会话（`+ New Conversation`）。

### 2.3 P1 开工前 10 秒准备（把新版三份文档入库同步到双工作树）

将本次生成的三份新版 Markdown 文件覆盖放入 `e:\Tzimtzum\powlshaw\docs\handoff\` 后，在 PowerShell 跑一次同步，让两个工作树立刻看到最新契约：

```powershell
Set-Location "e:\Tzimtzum\powlshaw"
git add docs/handoff/OPERATOR-RUNBOOK.md docs/handoff/DS41FLASH-EXECUTION-SPEC.md docs/handoff/SOL62-EXECUTION-SPEC.md
git commit -m "chore(handoff): adopt 3-model workflow with ds4.1flash 80% build and sol 20% convergence"

Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

## 三、P1 → P7 逐阶段傻瓜式实操流程（照单复制粘贴）

### 阶段 P1：双窗口并行阶段（`powlshaw-core` Flash→Sol 接力 × `powlshaw-ui` Carbon D29 样张）

> **P1 推进方式**：`powlshaw-ui` 的 **P1-Carbon** 与 `powlshaw-core` 的 **P1-Flash** 互不依赖，你可以**立刻同时按下发送**！等 P1-Flash 跑完后，在 DSH 里新建会话切 **P1-Sol** 收束，两端都绿灯后统一合流。

#### P1-Flash（第一棒）：在 DSH（`e:\Tzimtzum\powlshaw-core`）切 `ds4.1flash` 新建会话发送

- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/DS41FLASH-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/01-platform.md`、`@docs/superpowers/specs/v5/00-master.md`
- **复制粘贴 Prompt**：

```text
当前位于 powlshaw-core 工作树（feat/core 分支），你是第一棒主力施工官 ds4.1flash。请启用 ff-develop 技能，严格按照 @docs/handoff/DS41FLASH-EXECUTION-SPEC.md 的 §0 状态机、§2 十二铁律防歪模板与【P1】微任务详单执行：
1. 先研读 01-platform.md 及 03–09 各篇 §5 数据表结构，将 P1 拆解为 6–10 个微任务写入 docs/handoff/tasks-flash-p1.md，每完成 1 个微任务立即跑对应 vitest 与 pnpm typecheck 转绿再推进。
2. 全量实现：packages/db 全部 50 张表 Drizzle Schema（严守 I-06 禁列、I-08 列名、I-10 可空外键与部分唯一索引 uniq_event_judge、I-11 三目标类型、I-12 needs_search_reindex）、连接工厂（PRAGMA foreign_keys=ON; WAL）、db-fk-check.ts、seed-local.ts；双列保序 FTS5 分词器（_s_ 哨兵）与 /api/health；本地 .local-storage/ 双模三桶与 upload_jobs 330s 租约 + Fencing Token 状态机及 4 个验权媒体路由；src/proxy.ts 首字节真 403 门禁与 HMAC 签名头；以及 backup-disaster / backup-sovereign / restore-verify / cleanup-expired 与冷备/CI 配置。
3. 同步构建不少于 90 条用例的堆量测试网（tests/fixtures/flash-p1-*.json 与 tests/flash-p1-*.test.ts），覆盖 50 表外键正反测、30+ 路由权限矩阵、FTS5 跨句与转义、上传防炸弹与本地空库还原演练。
4. 跑通 pnpm verify 100% 全绿后，强制执行一轮十二铁律自检，干净提交并输出精简精确索引交接单 docs/handoff/relay-flash-to-sol.md（严禁更新 state-core.md）。
```

#### P1-Carbon（同步并行）：在 Antigravity（`e:\Tzimtzum\powlshaw-ui`）用 `Gemini 4 Carbon (High)` 新建会话发送

- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/02-design-system.md`
- **复制粘贴 Prompt**：

```text
/goal 当前位于 powlshaw-ui 工作树（feat/ui 分支）。请先调用 modern-web-guidance 与 frontend-design 技能，严格遵循 @docs/handoff/CARBON-EXECUTION-SPEC.md 的 §0 状态机、§2 十二条视觉红线与【P1】施工详单完成全站设计系统与 D29 视觉定调样张：
1. 实现 tokens.css（Tailwind v4 @theme inline + --spacing-*、暖昼/暖墨夜、6 组特活双令牌色库、canglv_jiangzi 互补对）并编写 verify-tokens-contrast.mjs 确保 culori 对比度与色弱模拟 OKLab ΔE 零违规。
2. 基于 apps/web/assets/brand/apple-touch-icon.png 重绘单路径阴刻飞鸟圆印 brand-mark.svg 与 Favicon 套件；准备 5 款 OFL 开源字体源与 16 枚公版博物题饰源（含东亚题材 AST-06/08/10 及至少 3 枚储备题饰，严禁 AI 图，完整填写 CREDITS.md 与 etchings.manifest.json），编写并运行薄封装脚本产出带指纹 WOFF2/PS-CJK-Punct、<=20KB 题饰 SVG 与 <=6KB 无缝纸纹 AVIF。
3. 实现全套共享排印原子组件与标准排印表单套件（供后续阶段 flash 子代理复用），以及 (prologue)/(editorial)/(book) 三路由组响应式零 CLS 报头壳层（含移动端 48px 单栏沉浸报头与底边 [标准纸本] 常驻逃生角标）。
4. 构建 D29 视觉定调样张页，启动本地服务并派发内置 browser 子代理执行 360px/768px/1280px([A+ 21px])/1440px 四断点昼夜截屏与零水平溢出断言，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### P1-Sol（第二棒收束）：等 P1-Flash 绿灯后，在 DSH（`e:\Tzimtzum\powlshaw-core`）新建会话切 `GPT-6.2 Sol` 发送

- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/handoff/relay-flash-to-sol.md`、`@docs/superpowers/specs/v5/01-platform.md`
- **复制粘贴 Prompt**：

```text
当前位于 powlshaw-core 工作树（feat/core 分支），第一棒 ds4.1flash 已完成 P1 全量初建与基础绿灯。请启用 ff-review 与 ff-update 技能，严格按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的 §0 省流收束状态机与【P1】破防红队靶点执行：
1. 先读 @docs/handoff/relay-flash-to-sol.md 与 git diff --stat main...HEAD，仅精读高危索引文件（50 表外键/索引、src/proxy.ts、search-segmenter.ts、upload_jobs 租约与 Fencing Token、backup-disaster/restore-verify/cleanup-expired），跳过机械种子与 YAML。
2. 在修改任何业务代码前，独立编写 12–16 条破防红队测试存入 tests/sol-redteam/p1.redteam.test.ts（HMAC 伪造与 >5s 重放、//evil.com 开放重定向、过期会话双清 Cookie、Fail-Closed 503、FTS5 _s_ 跨句与 % 转义、330s 租约与旧 fencing_token 拦截、缺失备份清单阻断 cleanup-expired、空库空桶加密还原全校验）并独立 commit 锁死 <SOL_REDTEAM_SHA>。
3. 若击穿高危模块（<= 3 核心文件）则亲自点穴修补至全绿；若发现大面积机械缺陷（> 3 常规文件）则输出 docs/handoff/sol-rework-ticket.md 暂停退回 Flash 执行。
4. 核验红队夹具零篡改，跑通 pnpm verify 全绿与 ff-review 终审后提交封板，并更新 docs/handoff/state-core.md 供 Carbon 联调。
```

#### P1 合流与双树共享库初始化（等 P1-Sol 与 P1-Carbon 都绿灯且你验收过 D29 样张后，在 PowerShell 执行）

```powershell
# 1. 合入后端 P1 底座
Set-Location "e:\Tzimtzum\powlshaw"
git merge --no-ff feat/core -m "feat(core): complete P1 50-table schema, proxy gate, R2 state machine and disaster backup"

# 2. UI 树变基同步并跑联合门禁
Set-Location "e:\Tzimtzum\powlshaw-ui"
git rebase main
pnpm verify

# 3. 合入 UI 设计系统并打 P1 标签，同步回 powlshaw-core
Set-Location "e:\Tzimtzum\powlshaw"
git merge --no-ff feat/ui -m "feat(ui): complete P1 design system, fonts, etchings and D29 specimen"
git tag v5.10.1-p1

Set-Location "e:\Tzimtzum\powlshaw-core"
git rebase main

# 4. 一次性建立本地 SQLite 与模拟 R2 双工作树共享 Junction 联接（无需管理员权限）
New-Item -ItemType Directory -Force -Path "e:\Tzimtzum\powlshaw\.shared-local-data", "e:\Tzimtzum\powlshaw\.shared-local-storage" | Out-Null
foreach ($wt in @("e:\Tzimtzum\powlshaw-core", "e:\Tzimtzum\powlshaw-ui")) {
  if (Test-Path "$wt\.local-data") { Remove-Item "$wt\.local-data" -Recurse -Force }
  if (Test-Path "$wt\.local-storage") { Remove-Item "$wt\.local-storage" -Recurse -Force }
  New-Item -ItemType Junction -Path "$wt\.local-data" -Target "e:\Tzimtzum\powlshaw\.shared-local-data" | Out-Null
  New-Item -ItemType Junction -Path "$wt\.local-storage" -Target "e:\Tzimtzum\powlshaw\.shared-local-storage" | Out-Null
}

# 5. 生成本地开发种子库（具体命令以 state-core.md 汇报为准）
Set-Location "e:\Tzimtzum\powlshaw-core"
pnpm db:seed
```

### 阶段 P2 → P6b 统一五步黄金节拍

从 **P2 到 P6b**，每阶段按固定 5 拍走：
1. **第一棒（DSH · `ds4.1flash` 新会话）**：全量初建 + 80–120 条堆量测试 + 二轮自检 → 写 `relay-flash-to-sol.md`。
2. **第二棒（DSH · `GPT-6.2 Sol` 新会话）**：定向精读高危索引 → 10–20 条破防红队 → 点穴收束与终审 → 更新 `state-core.md`。（*若 Sol 输出了 `sol-rework-ticket.md`，用文末【机械返工退回 Prompt】切回 Flash 1 分钟修完再回 Sol 封板。*）
3. **中场合流（PowerShell 10 秒）**：`feat/core` 合入 `main`，`powlshaw-ui` 执行 `git rebase main`。
4. **第三棒（Antigravity · `Gemini 4 Carbon` 新会话）**：直连真实后端与本地共享真库画 UI + 四断点浏览器验收。
5. **阶段封板（PowerShell 10 秒）**：`feat/ui` 合入 `main` 打阶段 Tag，`powlshaw-core` 执行 `git rebase main`。

### 阶段 P2：身份与 13 平面马甲隔离、PostCSS `ws-` 沙盒与装帧工作台

#### 第 1 步（P2-Flash）：DSH（`powlshaw-core`）切 `ds4.1flash` 新会话
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/DS41FLASH-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/03-identity-authors.md`、`@docs/superpowers/specs/v5/04-works-studio.md`
- **Prompt**：
```text
当前位于 powlshaw-core（feat/core），请启用 ff-develop，严格按 @docs/handoff/DS41FLASH-EXECUTION-SPEC.md 的 §0 状态机、§2 十二铁律与【P2】微任务详单执行：
1. 拆解 tasks-flash-p2.md 逐模块实现并即时跑绿：03 身份鉴权（scrypt、并发邀请码、15m 重置口令、双层防 DoS auth_rate_limits、通用 action_rate_limits、账号封禁/退社双清 Cookie、strictly_isolated 13 平面零泄露、author-ownership 接口与历史认领）；04 PostCSS ws- 沙盒与 HTML 消毒器、mammoth .docx 导入、work_chapters/work_revisions/work_drafts 乐观锁发布、15 分钟撤稿与 D22 0 秒全链路收拢、work_marks 与单层扁平 comments，并更新 seed-local.ts。
2. 构建不少于 100 条用例的堆量测试网（含 >= 80 条 tests/fixtures/flash-p2-workskin-vectors.json 消毒样本、并发邀请码、409 乐观锁、15m 撤稿、隔离马甲与 D22 级联测试）。
3. 跑通 pnpm verify 全绿并完成十二铁律二轮自检，提交并更新 docs/handoff/relay-flash-to-sol.md（严禁更新 state-core.md）。
```

#### 第 2 步（P2-Sol）：DSH（`powlshaw-core`）新建会话切 `GPT-6.2 Sol`
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/handoff/relay-flash-to-sol.md`、`@docs/superpowers/specs/v5/03-identity-authors.md`、`@docs/superpowers/specs/v5/04-works-studio.md`
- **Prompt**：
```text
请启用 ff-review 与 ff-update，按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的 §0 省流状态机与【P2】破防红队靶点收束第一棒产出：
1. 读 @docs/handoff/relay-flash-to-sol.md，仅精读高危索引（workskin-sandbox.ts、html-sanitizer.ts、auth_rate_limits、strictly_isolated 序列化出口、D22 收拢与乐观锁事务）。
2. 先在 tests/sol-redteam/p2.redteam.test.ts 独立编写 12–16 条破防红队断言（CSS 注释拆分/大小写绕过/:has()/外部 url() 探针/!important 覆盖 /heimu/Tailwind 类逃逸、strictly_isolated 13 平面渗透、跨 IP 撞库不锁管理员、20 并发抢注、409 乐观锁、16m 拒撤与 D22 0 秒收拢）并独立 commit 锁死。
3. 核心高危缺陷点穴修补（大面积机械问题写 sol-rework-ticket.md 退回 Flash），核验红队零篡改、pnpm verify 全绿与 ff-review 后提交封板并更新 docs/handoff/state-core.md。
```

#### 第 3 步（P2 中场合流 · PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/core -m "feat(core): complete P2 identity isolation, ws- sandbox and works backend"
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

#### 第 4 步（P2-Carbon）：Antigravity（`powlshaw-ui`）新会话
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/handoff/state-core.md`、`@docs/superpowers/specs/v5/03-identity-authors.md`、`@docs/superpowers/specs/v5/04-works-studio.md`
- **Prompt**：
```text
/goal 请先读取 @docs/handoff/state-core.md 了解已就绪的 P2 真实后端接口，激活 modern-web-guidance、frontend-design 与 ui-states 技能，按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P2】章节执行：
1. 严格执行 Tier-B 分流：将 /login、/register、改密页、/desk 作品列表与认领表单、/desk/admin 邀请码与认领审批台、文末单层评论表单派发给 invoke_subagent(Model: "flash") 子代理复用 P1 原子控件拼装，主脑审查 git diff。
2. Tier-A 主脑亲自打造：Tiptap 书桌工作台（6 种斜杠实验块、双层自动保存、分章排序与修订 Diff 抽屉）、单篇错落扉页头与 8 套去拟物化装帧预设（含 ancient_sidenotes 画布外覆盖层、quiet_poetry 竖排稿纸、禁用脚本沙盒的 pdf_spread）、夜间 [标准纸本] 逃生阀、以及个人书房无状态五签与按需探测 ps_logged_in=1 的抽屉入口。
3. 派发内置 browser 子代理完成高危 z-index 装帧不遮挡眉栏、未登录书房零私有请求及四断点 CLS <= 0.01 截屏验收，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### 第 5 步（P2 阶段封板 · PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/ui -m "feat(ui): complete P2 Tiptap studio, 8 book presets and author study"; git tag v5.10.1-p2
Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
```

### 阶段 P3：816 份历史作品真迁移 × 门廊「飞鸟归位」、季刊首页与全局检索

#### 第 1 步（P3-Flash）：DSH（`powlshaw-core`）切 `ds4.1flash` 新会话
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/DS41FLASH-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/10-legacy-migration.md`、`@docs/superpowers/specs/v5/09-home-archive-discovery.md`
- **Prompt**：
```text
当前位于 powlshaw-core（feat/core），请启用 ff-develop 与 ff-perf，严格按 @docs/handoff/DS41FLASH-EXECUTION-SPEC.md 的【P3】微任务详单执行：
1. 拆解 tasks-flash-p3.md，完整开发 tools/legacy-migration 三阶段离线管线（100% 只读扫描 E:\Tzimtzum\通向无地\破晓相关，node-unrar-js GB18030 解包第四届 .rar、提取 OOXML 文本框/公式/脚注、自动补标纯外文段 lang、剔除第 9 届词频表与高危 PII、解析网站残骸.xml 重定向与拍平旧评、生成 literary-clock.json 与确定性 Base32 类 ULID），并在本地 .local-data/local.db 与 .local-storage/ 连跑两轮完整导入直至 verify-migration.ts 100% 全绿且高危 PII 命中数为 0。
2. 全量实现门廊/首页/漫游/归档查询（严守 I-04 与 exclude_author NOT EXISTS 防隐名差值）、GET /api/search（7 公开组 + 1 私有气泡组）、GET /api/literary-clock、GET /api/og（Node Satori 迷你封面 + 冷僻字分片兜底 + 私有素笺）、RSS /api/feed/*、getSitemapEntries() 与文案热覆写 Action。
3. 构建 >= 80 条堆量测试网，跑通 pnpm verify 与 verify-migration.ts 全绿，完成十二铁律二轮自检后提交并更新 docs/handoff/relay-flash-to-sol.md（附 verify-migration 摘要）。
```

#### 第 2 步（P3-Sol）：DSH（`powlshaw-core`）新建会话切 `GPT-6.2 Sol`
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/handoff/relay-flash-to-sol.md`、`@docs/superpowers/specs/v5/09-home-archive-discovery.md`
- **Prompt**：
```text
请启用 ff-review 与 ff-update，按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的【P3】破防红队靶点收束第一棒产出：
1. 读 @docs/handoff/relay-flash-to-sol.md，核验 verify-migration 报告与 PII 零残留，跳过 816 份文件格式解析细节，仅精读 getArchiveWorks(exclude_author)、/api/search、/api/og、/api/feed/* 与 sitemap。
2. 先在 tests/sol-redteam/p3.redteam.test.ts 编写 10–14 条破防红队断言（exclude_author 隐名差值侧信道渗透、/api/search 8 分组越权/剧透/隔离马甲渗透、/api/og 私有素笺零泄露与生僻字无缺字、RSS/Sitemap 零私有泄露）并独立 commit 锁死。
3. 点穴修补高危漏洞（大面积机械问题写 sol-rework-ticket.md 退回 Flash），确认 pnpm verify 全绿与 ff-review 终审后封板并更新 docs/handoff/state-core.md。
```

#### 第 3 步（P3 中场合流 · PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/core -m "feat(core): complete P3 816-archive migration pipeline, search, OG and feeds"
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

#### 第 4 步（P3-Carbon）：Antigravity（`powlshaw-ui`）新会话
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/handoff/state-core.md`、`@docs/superpowers/specs/v5/09-home-archive-discovery.md`
- **Prompt**：
```text
/goal 本地数据库已导入十年破晓真实历史馆藏数据（详见 @docs/handoff/state-core.md）。请激活 modern-web-guidance 与 frontend-design 技能，按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P3】章节执行：
1. Tier-B 派发 flash 子代理拼装 /desk/admin/copy 全站文案覆写与门廊短句库管理台、首页简讯与宪章编辑台。
2. Tier-A 主脑精雕：门廊扉页 /（清润和纸零报头纯净态、GateFrameButton 双线套框、防 CLS 随机抽句）与仪式 ④「飞鸟归位」<ViewTransition>（含降级桥接与同名 DOM 排重）；季刊首页 /home（黄金开本排印封面 + EditionNumeral + 右上大题饰 + 3+9 长卷 + 封底时钟）；/wander 索书卡洗牌漫游；/archive 总归档筛选；⌘K 全局检索弹窗（无 Spinner 纯排印加载 + 键盘展开剧透）；/about 案内图与 AST-14 彗星异常页，并实机复核 /api/og 输出图。
3. 驱动内置 browser 子代理对真实历史稿件验证门廊飞鸟归位过渡、prefers-reduced-motion 直切、640/768/1024px 封面零挤压重叠与 CLS <= 0.01，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### 第 5 步（P3 阶段封板 · PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/ui -m "feat(ui): complete P3 prologue bird-return transition, quarterly home, wander, archive and search"; git tag v5.10.1-p3
Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
```

### 阶段 P4：正赛状态机、盲审零侧信道、ExcelJS 双向互导与三视角评议长卷

#### 第 1 步（P4-Flash）：DSH（`powlshaw-core`）切 `ds4.1flash` 新会话
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/DS41FLASH-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/05-events.md`、`@docs/superpowers/specs/v5/06-reviews-askbox.md`、`@docs/superpowers/specs/v5/10-legacy-migration.md`
- **Prompt**：
```text
当前位于 powlshaw-core（feat/core），请启用 ff-develop，严格按 @docs/handoff/DS41FLASH-EXECUTION-SPEC.md 的【P4】微任务详单执行：
1. 拆解 tasks-flash-p4.md 逐模块实现并即时跑绿：05 赛事状态机（UTC 毫秒守卫、GET /api/internal/cron/events-tick、盲审 5 类侧信道封堵与参赛 admin/curator 利益冲突锁、揭面事务 + after() FTS5 回写）；06 评议 CRUD/三态通过票/独立表 review_seconds/单层 postscripts/跨篇引述重定位与双轨 xlsx-bridge.ts；和纸提问箱（严守 I-06 无废弃列 + 实时 NOT EXISTS）；并将历届 84 份评议 .xlsx 与第 3 届 .txt 迁移导入本地 local.db 跑通两轮幂等。
2. 构建 >= 90 条堆量测试网，跑通 pnpm verify 全绿并完成十二铁律二轮自检，提交并更新 docs/handoff/relay-flash-to-sol.md。
```

#### 第 2 步（P4-Sol）：DSH（`powlshaw-core`）新建会话切 `GPT-6.2 Sol`
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/handoff/relay-flash-to-sol.md`、`@docs/superpowers/specs/v5/05-events.md`、`@docs/superpowers/specs/v5/06-reviews-askbox.md`
- **Prompt**：
```text
请启用 ff-review 与 ff-update，按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的【P4】破防红队靶点收束第一棒产出：
1. 读 @docs/handoff/relay-flash-to-sol.md，跳过 84 份历史表格解析与常规 CRUD，精读盲审/利益冲突锁、events-tick、xlsx-bridge.ts、评议自投校验与 askbox_mutes 过滤。
2. 先在 tests/sol-redteam/p4.redteam.test.ts 编写 14–18 条破防红队断言（盲审零 user_id/ULID/时间戳、参赛 admin 强访 submitted_sealed 返 403、ExcelJS 含 --- 与 = + - @ \t 公式注入三轮往返零累加无损、自投隔离马甲拦截不掉马、合写单方 Shadowban 精确可见性与第 4 条 429）并独立 commit 锁死。
3. 点穴修补高危漏洞（大面积机械问题写 sol-rework-ticket.md 退回 Flash），确认 pnpm verify 全绿与 ff-review 终审后封板并更新 docs/handoff/state-core.md。
```

#### 第 3 步（P4 中场合流 · PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/core -m "feat(core): complete P4 event state machine, blind review lock, ExcelJS bridge, askbox and legacy reviews"
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

#### 第 4 步（P4-Carbon）：Antigravity（`powlshaw-ui`）新会话
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/handoff/state-core.md`、`@docs/superpowers/specs/v5/05-events.md`、`@docs/superpowers/specs/v5/06-reviews-askbox.md`
- **Prompt**：
```text
/goal 请先读取 @docs/handoff/state-core.md，激活 modern-web-guidance 与 frontend-design 技能，按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P4】章节执行：
1. Tier-B 派发 flash 子代理拼装 /desk/curator 基础赛事编务台、入围人工确认汇总台、编务 .xlsx 导入预览弹窗与提问箱作者管理抽屉。
2. Tier-A 主脑精雕：正赛馆 /powlshaw 与届次页；活动评议板块 /events/[slug]/reviews（静态壳 + 等高 <Suspense> 登录直出 SSR 零跳动、「按作品 / 按评委 / 冻结宽表点阵盘」三视角、基于 CSS Custom Highlight API 不破坏 /heimu DOM 的跨节点划词引述与回链预览、J/K 跳篇与 IndexedDB 断网草稿恢复）；和纸提问箱前端组件。
3. 基于本地已导入的历届真实评议大表，驱动内置 browser 子代理验证三视角流畅切换、登录态 SSR CLS <= 0.01 与黑幕划词无破坏，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### 第 5 步（P4 阶段封板 · PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/ui -m "feat(ui): complete P4 PowlShaw hall, 3-perspective review matrix, CSS Highlight citations and askbox"; git tag v5.10.1-p4
Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
```

### 阶段 P5：双轨共读研读台、防剧透双分支锁、私密抽屉与站内信箱

#### 第 1 步（P5-Flash）：DSH（`powlshaw-core`）切 `ds4.1flash` 新会话
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/DS41FLASH-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/07-reading.md`、`@docs/superpowers/specs/v5/03-identity-authors.md`
- **Prompt**：
```text
当前位于 powlshaw-core（feat/core），请启用 ff-develop 与 ff-perf，严格按 @docs/handoff/DS41FLASH-EXECUTION-SPEC.md 的【P5】微任务详单执行：
1. 拆解 tasks-flash-p5.md 逐模块实现并即时跑绿：epub-splitter.ts（fflate 流式拆章、DRM 拦截、#fragment、<img> 固有宽高、重拆章复用 chapter id、copyright_basis、taken_down 下架）；单调离线进度合并与四入口统一共用 I-08 双分支防剧透 SQL 构造器；margin_bubbles 三目标类型与回应/表态独立关系表、reading_essays 1000 字引文限制；03 私密抽屉、notifications 触发器与个人/隔离马甲通知 RSS；并在本地库导入一本公版测试 EPUB 样书。
2. 构建 >= 85 条堆量测试网，跑通 pnpm verify 全绿并完成十二铁律二轮自检，提交并更新 docs/handoff/relay-flash-to-sol.md。
```

#### 第 2 步（P5-Sol）：DSH（`powlshaw-core`）新建会话切 `GPT-6.2 Sol`
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/handoff/relay-flash-to-sol.md`、`@docs/superpowers/specs/v5/07-reading.md`
- **Prompt**：
```text
请启用 ff-review 与 ff-update，按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的【P5】破防红队靶点收束第一棒产出：
1. 读 @docs/handoff/relay-flash-to-sol.md，跳过常规信箱/抽屉 CRUD，精读 epub-splitter.ts、四入口防剧透 SQL 构造器、进度合并与并发气泡事务。
2. 先在 tests/sol-redteam/p5.redteam.test.ts 编写 12–15 条破防红队断言（DRM 阻断与 <img> 宽高、concluded_members_readonly 下已报名开锁慢读成员 4 入口穿透阻断、taken_down 0 秒阻断、乱序旧进度不倒退、1001 字引文阻断、20 并发气泡零覆盖）并独立 commit 锁死。
3. 点穴修补高危漏洞（大面积机械问题写 sol-rework-ticket.md 退回 Flash），确认 pnpm verify 全绿与 ff-review 终审后封板并更新 docs/handoff/state-core.md。
```

#### 第 3 步（P5 中场合流 · PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/core -m "feat(core): complete P5 streaming EPUB splitter, dual-branch spoiler lock, bubbles and inbox"
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

#### 第 4 步（P5-Carbon）：Antigravity（`powlshaw-ui`）新会话
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/handoff/state-core.md`、`@docs/superpowers/specs/v5/07-reading.md`、`@docs/superpowers/specs/v5/03-identity-authors.md`
- **Prompt**：
```text
/goal 请先读取 @docs/handoff/state-core.md，激活 modern-web-guidance 与 frontend-design 技能，按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P5】章节执行：
1. Tier-B 派发 flash 子代理拼装 /inbox 站内信箱与顶栏未读小印、/desk/drawer 私密抽屉、/desk/admin/reading 共读上传与进度监控台。
2. Tier-A 主脑精雕：/reading 目录与书籍主页（剧透折遮书评流）；/reading/[slug]/[chapter] xl 三栏双态研读工作台（13.5rem + clamp(32em,40em,720px) + 15.5rem、平板两栏抽屉、移动端 48px 单栏壳层 + 防抖 selectionchange 划线浮条 + sendBeacon 进度上报）；单篇与共读共享的 CSS Anchor Positioning 页边便笺（配跨浏览器防卡 (0,0) 降级）；长篇书评一键插入本人划线编辑器。
3. 驱动内置 browser 子代理严苛验证 360px 触控划线、1280px 连点 [A+ 21px] scrollWidth <= clientWidth 零水平溢出、未登录单篇页零气泡开关渲染，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### 第 5 步（P5 阶段封板 · PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/ui -m "feat(ui): complete P5 3-column reading workbench, CSS Anchor marginalia, inbox and drawer"; git tag v5.10.1-p5
Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
```

### 阶段 P6a：五维特活引擎、双阵营 Tag BP 对决与三项事件仪式动效

#### 第 1 步（P6a-Flash）：DSH（`powlshaw-core`）切 `ds4.1flash` 新会话
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/DS41FLASH-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/05-events.md`、`@docs/superpowers/specs/v5/10-legacy-migration.md`
- **Prompt**：
```text
当前位于 powlshaw-core（feat/core），请启用 ff-develop，严格按 @docs/handoff/DS41FLASH-EXECUTION-SPEC.md 的【P6a】微任务详单执行：
1. 拆解 tasks-flash-p6a.md 逐模块实现并即时跑绿：五维正交能力校验矩阵与色板/题饰继承回退、rule_snapshots 双模式克隆与交稿服务端独立复算、keyword_pool/derangement_blind_draw/cowrite_pairing/cowrite_glossary/two_stage_prompt_vote、bp_tag_pool Ban 词回池跨轮继承与主教练突袭校验、动静分离无记名投票与 GET /api/events/[slug]/vote-counts（含 D22 占位）、幂等翻牌结算，并将历年特活表格导入本地 local.db。
2. 构建 >= 80 条堆量测试网，跑通 pnpm verify 全绿并完成十二铁律二轮自检，提交并更新 docs/handoff/relay-flash-to-sol.md。
```

#### 第 2 步（P6a-Sol）：DSH（`powlshaw-core`）新建会话切 `GPT-6.2 Sol`
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/handoff/relay-flash-to-sol.md`、`@docs/superpowers/specs/v5/05-events.md`
- **Prompt**：
```text
请启用 ff-review 与 ff-update，按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的【P6a】破防红队靶点收束第一棒产出：
1. 读 @docs/handoff/relay-flash-to-sol.md，跳过历年特活导入与常规 CRUD，精读五维校验、服务端算分复算、BP 跨轮继承、无记名投票与结算事务。
2. 先在 tests/sol-redteam/p6a.redteam.test.ts 编写 10–14 条破防红队断言（非法五维组合 400、伪造算分/表达式注入拦截、Ban 词跨轮继承、教练超限突袭、未揭面零阵营/投票人泄露、并发双击结算幂等与 /vote-counts D22 占位）并独立 commit 锁死。
3. 点穴修补高危漏洞（大面积机械问题写 sol-rework-ticket.md 退回 Flash），确认 pnpm verify 全绿与 ff-review 终审后封板并更新 docs/handoff/state-core.md。
```

#### 第 3 步（P6a 中场合流 · PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/core -m "feat(core): complete P6a 5D event engine, BP tag pool battle, anonymous voting and legacy special events"
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

#### 第 4 步（P6a-Carbon）：Antigravity（`powlshaw-ui`）新会话
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/handoff/state-core.md`、`@docs/superpowers/specs/v5/05-events.md`、`@docs/superpowers/specs/v5/02-design-system.md`
- **Prompt**：
```text
/goal 请先读取 @docs/handoff/state-core.md，激活 modern-web-guidance 与 frontend-design 技能，按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P6a】章节执行：
1. Tier-B 派发 flash 子代理拼装 /desk/curator/[slug] 五维配置台、规则快照/BP 词池录入台与积分复核结算台。
2. Tier-A 主脑精雕：特活索引 /events 与微站 /events/[slug]（6 组传统色双令牌注入、canglv_jiangzi ▲/▼ 双阵营 BP 对决展板、乐观更新投撤票）；规则构筑台与 2000ms 超时强杀熔断的 Web Worker 探针；零写请求单机试玩模拟器；aquinas_parallel 锁步双栏对照阅读器；以及入围盖印、揭面退墨、总分翻牌三项单次仪式动效（确保 archived 历史特活首次访问 100% 静默终态）。
3. 驱动内置 browser 子代理验证试玩模式网络 0 写请求、archived 活动页零自动动画与 prefers-reduced-motion 瞬时呈现，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### 第 5 步（P6a 阶段封板 · PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/ui -m "feat(ui): complete P6a special event microsites, faction BP board, simulator and ritual animations"; git tag v5.10.1-p6a
Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
```

### 阶段 P6b：公共讨论室 `/salon`、世界观共创馆 `/lore` 与合订本装订工坊

#### 第 1 步（P6b-Flash）：DSH（`powlshaw-core`）切 `ds4.1flash` 新会话
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/DS41FLASH-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/08-salon-lore.md`、`@docs/superpowers/specs/v5/09-home-archive-discovery.md`
- **Prompt**：
```text
当前位于 powlshaw-core（feat/core），请启用 ff-develop，严格按 @docs/handoff/DS41FLASH-EXECUTION-SPEC.md 的【P6b】微任务详单执行：
1. 拆解 tasks-flash-p6b.md 逐模块实现并即时跑绿：/salon 讨论室后端（四签、单层回复、排序、提案流转、30m 编辑窗口、source_work_id D22 O(1) 级联与共读摘句禁公流）；/lore 三态世界观后端（curators_only/apocrypha、version 409 乐观锁、30 版快照裁剪回滚与单层 [[词名]] 防死循环解析）；以及 anthology-normalizer.ts 公开合订本批量取稿与竖排诗横排归一化。
2. 构建 >= 80 条堆量测试网，跑通 pnpm verify 全绿并完成十二铁律二轮自检，提交并更新 docs/handoff/relay-flash-to-sol.md。
```

#### 第 2 步（P6b-Sol）：DSH（`powlshaw-core`）新建会话切 `GPT-6.2 Sol`
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/handoff/relay-flash-to-sol.md`、`@docs/superpowers/specs/v5/08-salon-lore.md`
- **Prompt**：
```text
请启用 ff-review 与 ff-update，按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的【P6b】破防红队靶点收束第一棒产出：
1. 读 @docs/handoff/relay-flash-to-sol.md，跳过常规 CRUD，精读共读摘句禁公流与 D22 级联、/lore 三态门禁与乐观锁、单层 [[词名]] 防循环及合订本可见性过滤。
2. 先在 tests/sol-redteam/p6b.redteam.test.ts 编写 10–12 条破防红队断言（灰测深层词条与配图真 403、31m 编辑拦截、共读摘句发公开流拦截、词条 409 冲突与第 31 版裁剪回滚、A↔B 循环双链不死锁、合订本拒非公开稿）并独立 commit 锁死。
3. 点穴修补高危漏洞（大面积机械问题写 sol-rework-ticket.md 退回 Flash），确认 pnpm verify 全绿与 ff-review 终审后封板并更新 docs/handoff/state-core.md。
```

#### 第 3 步（P6b 中场合流 · PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/core -m "feat(core): complete P6b salon, lore 3-mode backend and anthology normalizer"
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

#### 第 4 步（P6b-Carbon）：Antigravity（`powlshaw-ui`）新会话
- **`@` 挂载**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/handoff/state-core.md`、`@docs/superpowers/specs/v5/08-salon-lore.md`、`@docs/superpowers/specs/v5/09-home-archive-discovery.md`
- **Prompt**：
```text
/goal 请先读取 @docs/handoff/state-core.md，激活 modern-web-guidance 与 frontend-design 技能，按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P6b】章节执行：
1. Tier-B 派发 flash 子代理拼装 /salon 发帖摘句表单、/lore 词条编辑器与回滚抽屉、/desk/admin/lore 三态白名单面板。
2. Tier-A 主脑精雕：/salon 讨论室（3+9 骨架、去四方框杂志「拔句 Pull-quote」版式、等高 <Suspense> 登录直出 SSR）；/_lore-teaser 暗夜弦月灰测预告扉页、/lore 词条页与单层 [[词名]] 双链悬停预览卡；以及 /archive 合订本建书篮与装订工坊（纯前端 fflate EPUB 3.0 打包、/archive/print Paged.js @page A5 竖排诗横排归一化印刷页、pdf-lib 纯前端 A4 骑马钉 (8,1),(2,7),(6,3),(4,5) 重排下载）。
3. 验证导出 EPUB 结构合规与 8 页测试 PDF 骑马钉页序精确，驱动内置 browser 子代理完成四断点验收，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### 第 5 步（P6b 阶段封板 · PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/ui -m "feat(ui): complete P6b salon pull-quotes, lore hover links and EPUB/PDF anthology workshop"; git tag v5.10.1-p6b
Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
```

### 阶段 P7：云端真环境切换与四项破坏性终审演练

配置好真实 **Turso Cloud（`hkg1`/`sin1`）**、**Cloudflare R2 三私有桶**与**成都轻量节点**凭证后：

1. **P7-Flash（DSH 切 `ds4.1flash` 新会话）**：
```text
当前已配置真实 Preview 云端凭据。请按 @docs/handoff/DS41FLASH-EXECUTION-SPEC.md 的【P7】章节执行：编写 tests/p7-destructive-drills.test.ts 四项破坏性演练测试脚手架，执行全量 816 份历史档案上云导入与云端五闭环基础冒烟，完成后提交并更新 docs/handoff/relay-flash-to-sol.md。
```
2. **P7-Sol（DSH 新建会话切 `GPT-6.2 Sol`）**：
```text
请按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的【P7】章节读取 @docs/handoff/relay-flash-to-sol.md，主导跑通并核验四项破坏性真环境演练（过期会话/热缓存 0s 下架、25MB/50MB EPUB 强杀 330s 租约与 Fencing Token、全链路盲审渗透、空库空桶 cas/*.age 全密文解密还原 50 表与媒体 SHA-256 100% 对齐）以及断网续跑 + Turso PITR 回滚 + R2 差量清理，全部零缺陷全绿后提交封板并更新 state-core.md。
```
3. **P7-Carbon（`powlshaw-ui` `git rebase main` 后在 Antigravity 新会话发送）**：
```text
/goal 请按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P7】章节驱动内置 browser 子代理与 Playwright 全量扫描全站全部 16 组路由（四断点 × 昼/夜 × [A+ 21px] × prefers-reduced-motion），逐项清零任何残余 CLS、溢出或焦点可达性问题，确保 Lighthouse Accessibility >= 95 且 pnpm verify 全绿后提交封板。
```
4. 最后在主仓 `e:\Tzimtzum\powlshaw` 合并双分支并打上正式上线标签 `git tag v5.10.1-rc1`。

## 四、实用应急 Prompt 与常见问题 1 分钟速查

### 4.1 当 6.2 Sol 触发「机械返工退回」输出 `sol-rework-ticket.md` 时

在 DSH（`powlshaw-core`）新建会话切回 **`ds4.1flash`**，挂载 `@docs/handoff/DS41FLASH-EXECUTION-SPEC.md` 与 `@docs/handoff/sol-rework-ticket.md`，粘贴发送：

```text
请按 @docs/handoff/DS41FLASH-EXECUTION-SPEC.md 的 §5 返工协议，逐条执行 @docs/handoff/sol-rework-ticket.md 中的所有修改项：严禁修改 tests/sol-redteam/** 与 tests/fixtures/sol-redteam-*.json，仅修业务代码与 Flash 测试直至 pnpm verify 100% 全绿，提交后在 relay-flash-to-sol.md 顶部注明「返工单已全部清零」与最新 Commit SHA。
```
*(Flash 跑绿后，切回 `GPT-6.2 Sol` 对话发一句：`Flash 已按修改单清零并跑绿 pnpm verify，请复核最新 commit、删除 sol-rework-ticket.md 并更新 state-core.md 封板。`)*

### 4.2 常见问题速查

1. **问：`ds4.1flash` 在某个复杂模块连续修了 3 轮测试还在原地打转，怎么办？**
   - **答**：不要死磕也不要整阶段切 Sol，直接在当前 `ds4.1flash` 输入框发：`请暂停修改，立即加载 ff-debug 技能，用最小复现命令打印真实输入输出并列出根因，再做单点修复。` 若 2 轮后仍卡在高危逻辑（如 PostCSS AST 或复杂 SQL），让它先提交已绿部分并把卡点写进 `relay-flash-to-sol.md`，由第二棒 6.2 Sol 一刀切收口。
2. **问：Carbon 开发前端时发现 `packages/contracts/` 少了一个 DTO 字段怎么办？**
   - **答（严禁 `as any`）**：在主仓 `e:\Tzimtzum\powlshaw`（`main`）补齐字段并 `git commit -m "chore(contracts): add xxx field"`，然后在 `powlshaw-core` 和 `powlshaw-ui` 各自执行 `git rebase main` 即可。
3. **问：想在 P2（沙盒）或 P4（盲审）合并前免费多加一道双盲审计？**
   - **答**：在主仓执行 `git diff main...feat/core > "$env:TEMP\core-diff.patch"`，把 patch + 对应 `0X-*.md` + Carbon 截的 4 张图拖进 Gemini 网页端（Gemini 4 Neon），让它独立输出精确到文件行号的 P0/P1 修复清单。
