# 破晓（PowlShaw）V5.10.1 双模型协同总控实操手册（人类指挥官专用）

> **本手册只给你本人看，不需要发给模型。**
> 你只需要按本手册从上往下打勾执行：复制粘贴对应的 PowerShell 命令、在对应软件里 `@` 挂载指定文件、粘贴现成写好的启动 Prompt，即可驱动 **DSH（GPT-6.2 Sol）** 与 **Antigravity（Gemini 4 Carbon）** 自动完成从零清基到全站上线的全部工作，且互不踩踏文件、最大化节省 Carbon 稀缺额度。

---

## 一、三份核心文件与三目录物理布局速览

### 1. 你手头的三份文件各司其职

| 文件路径 | 给谁用 | 作用 |
| --- | --- | --- |
| `docs/handoff/OPERATOR-RUNBOOK.md` | **仅你本人阅读** | 你的总控台剧本：教你配插件、开技能、建目录、每阶段发什么文件与粘贴什么 Prompt |
| `docs/handoff/SOL62-EXECUTION-SPEC.md` | **发给 DSH（GPT-6.2 Sol）** | 6.2 Sol 的纯机器施工总契约（含 50 表底座、安全沙盒、816 份历史迁移与红队双步 TDD 铁律） |
| `docs/handoff/CARBON-EXECUTION-SPEC.md` | **发给 Antigravity（Gemini 4 Carbon）** | Carbon 的纯机器施工总契约（含东亚季刊排印、动效、`flash` 子代理分流省流规则与四断点浏览器验收） |

### 2. 本地磁盘三目录隔离架构（Phase 0 完成后成型）

| 本地绝对路径 | Git 分支 | 绑定的软件与模型 | 你的操作准则 |
| --- | --- | --- | --- |
| `e:\Tzimtzum\powlshaw` | `main` | **无常驻模型（主仓合并枢纽）** | 仅在 Phase 0 初始化时用一次；P1 起保持干净，只在这里执行合并（`git merge`）与打 Tag |
| `e:\Tzimtzum\powlshaw-core` | `feat/core` | **DSH 桌面端 × GPT-6.2 Sol** | DSH 永远只打开这个文件夹（负责约 60% 工作量：数据库、后端、安全、算法、迁移、测试） |
| `e:\Tzimtzum\powlshaw-ui` | `feat/ui` | **Antigravity × Gemini 4 Carbon** | Antigravity 从 P1 起永远只打开这个文件夹（负责约 40% 工作量：设计系统、页面、动效、实机验收） |

---

## 二、开工前一次性软件配置清单（插件、Skills 与模型档位）

在正式跑阶段任务前，花 2 分钟核对两个软件的开关状态：

### 2.1 Google Antigravity（运行 Gemini 4 Carbon）配置

1. **模型档位**：顶部模型选择器固定选 **`Gemini 4 Carbon (High)`**。
   - *省额度说明*：不需要你手动来回切轻量模型！`CARBON-EXECUTION-SPEC.md` 已经写入硬指令——凡遇到 `/desk/admin`、`/desk/curator`、`/login`、`/inbox` 等机械后台表单，Carbon 会自动在内部调用 `invoke_subagent(Model: "flash")` 派发免费/轻量子代理去拼装，把你宝贵的 Carbon 主额度 100% 留给视觉样张、装帧与动效。
2. **必开插件（Plugins Manager 中确认处于 Enabled 状态）**：
   - ✅ **`modern-web-guidance-plugin`**：必开！确保 `<ViewTransition>`、CSS Anchor Positioning、`@theme inline`、CSS Custom Highlight API 用最新现代标准而非过时写法。
   - ✅ **`agentic-bundle-web-app`**：必开！提供 `frontend-design`、`build-ui`、`ui-a11y`、`ui-states`、`tailwind-patterns`、`nextjs-app-router-patterns`。
   - ✅ **`vercel-plugin`**：必开！提供 Next.js `'use cache'` / `cacheComponents` 缓存边界核验与部署指南。
   - ✅ **`superpowers`**：必开！提供子代理编排与完工前强验证纪律（`verification-before-completion`）。
   - ✅ **`context-mode`** 与 **`context7`**：必开！前者防止长构建日志撑爆上下文，后者供实时查 Next.js 16.4 / React 19.3 / Tiptap 最新 API。
   - ✅ **`chrome-devtools-plugin`**（配合 Antigravity 原生内置 `browser` 子代理）：必开！用于自动跑 `360px/768px/1280px/1440px` 四断点昼夜截屏与 `CLS <= 0.01` 实机验收。
   - ✅ **`antigravity-sidecar-studio`** 与 **`agy-powertools`**：保持开启，方便预览样张/PDF 与监控上下文占用。
3. **建议临时关闭的无关插件（省工具描述 Token 小窍门）**：
   - 可在 Plugins Manager 临时关闭与本项目无关的第三方连接插件：`figma`、`firebase`、`gdocs`、`gdrive`、`gsheets`、`gslides`、`sentry`。每关一个无关 MCP 插件，每轮对话都能省下数千个系统提示词 Token！
4. **会话与斜杠命令使用黄金法则**：
   - **每进入一个新阶段（如 P1 结束进 P2），强烈建议点击 `+ New Conversation` 新建干净对话**！切勿一个对话从 P1 聊到 P7（上下文越长越慢且费额度）。
   - 如果希望某个大阶段让 Carbon 一口气跑到底不停顿，可在该阶段启动 Prompt 最前面加上 **`/goal `**。

---

### 2.2 DSH 桌面端（运行 GPT-6.2 Sol）配置

1. **模型与推理强度**：模型选择 **`GPT-6.2 Sol`**，推理档位设为 **`High`**（遇到 P2 CSS 沙盒、P4 盲审状态机、P5 防剧透 SQL、P6a 五维引擎时可开 **`xHigh`**）。
2. **权限设置**：开启当前工作区的文件读写与本地终端执行权限（允许自动执行 `pnpm test`、`pnpm typecheck`、`pnpm verify` 与本地 `git commit`，使它能自主跑完“红灯→写代码→绿灯”闭环）。
3. **必开 Skills（你本机 `C:\Users\DZxya\.dsh\skills` 已安装齐全，确认开启即可）**：
   - ✅ **`ff-initial`**（Phase 0a 清空旧仓与搭 Monorepo 时自动使用）
   - ✅ **`ff-develop`**（P1–P6b 核心主力：自动拆解 `tasks-core-pX.md`、锁定独占文件白名单并派发干净子代理跑红绿 TDD）
   - ✅ **`ff-debug`**（单测报错卡壳时自动切入根因排查，防止盲改测试断言）
   - ✅ **`ff-perf`**（P1 双列分词、P3 816 份文件清洗、P5 大 EPUB 流式拆章性能基准校验）
   - ✅ **`ff-review`**（每阶段收尾自动对 `git diff` 做鉴权旁路、ULID 泄露、外键与缓存标签审查）
   - ✅ **`ff-update`** 与 **`ff66ccff`**（干净提交并生成 `docs/handoff/state-core.md` 交接指针）
4. **跨阶段换新窗口原则**：同样地，**每做完一个阶段合入 `main` 后，在 DSH 里新建一个全新会话（New Session）再开始下一阶段**，防止长上下文稀释 6.2 Sol 的注意力。

---

## 三、Step 0：开工前本地仓库准备（你在 PowerShell 执行一次，30 秒）

当前 `e:\Tzimtzum\powlshaw` 里还有一些旧 `v0.3.0` 的零碎未提交修改，以及同级空的中文括号目录 `powlshaw（dsh）`。请打开 **PowerShell**，整段复制粘贴运行以下命令完成干净封存：

```powershell
# 1. 删除同级空的中文全角括号目录（防止后续 Node/PostCSS 路径转义踩坑）
if (Test-Path "e:\Tzimtzum\powlshaw（dsh）") {
  Remove-Item -Path "e:\Tzimtzum\powlshaw（dsh）" -Force -Recurse
}

# 2. 进入主仓库，撤销旧 v0.3.0 追踪文件的临时改动（保留未追踪的新规格与飞鸟图标蓝本）
Set-Location "e:\Tzimtzum\powlshaw"
git checkout -- .

# 3. 将工程宪章 AGENTS.md、V5.10.1 全套规格与本次生成的三份交接手册正式提交到 main 基线
git add AGENTS.md docs/superpowers/ docs/handoff/
git commit -m "chore(spec): commit V5.10.1 frozen specs, AGENTS.md and dual-model playbooks"
git status
```

看到 `working tree clean` 后，准备工作全部完成！下面正式开始发指令给两个模型。

---

## 四、Phase 0 → P7 逐阶段傻瓜式实操流程（照单复制粘贴）

---

### 阶段 0：清基、锁全量依赖、冻结共享契约与建双工作树

> **为什么 Phase 0 要分 0a → 0b 串行在 `main` 做一次？**
> 因为要把旧 `v0.3.0` 清空，并把后续全周期的 `pnpm-lock.yaml` 依赖锁和 `packages/contracts/` 共享契约一次性定死在 `main` 上。这样切出双工作树后，两个模型从 P1 到 P7 再也不会因为改 `package.json` 发生合并冲突！

#### 0.1【Phase 0a】在 DSH 发送给 6.2 Sol（清空旧仓 + 搭底座 + 50 表契约初稿 + 构建引擎）

- **操作软件**：**DSH 桌面端（GPT-6.2 Sol）**
- **打开工作区目录**：`e:\Tzimtzum\powlshaw`（注意：仅这一步打开主仓！）
- **在输入框 `@` 挂载以下文件**：
  - `@AGENTS.md`
  - `@docs/handoff/SOL62-EXECUTION-SPEC.md`
  - `@docs/superpowers/specs/v5/00-master.md`
  - `@docs/superpowers/specs/v5/01-platform.md`
- **复制粘贴发送以下 Prompt**：

```text
请启用 ff-initial 与 ff-develop 技能，严格按照 @AGENTS.md 与 @docs/handoff/SOL62-EXECUTION-SPEC.md 中的【Phase 0a】章节执行主仓初始化：
1. 第一时间先将 apps/web/public/apple-touch-icon.png 备份复制到 apps/web/assets/brand/apple-touch-icon.png 并校验文件大小为 14026 字节，随后清空 v0.3.0 遗留业务代码（严禁删除 .git、AGENTS.md、apps/web/AGENTS.md、docs/superpowers/**、docs/handoff/** 与备份图标）。
2. 建立 pnpm workspace（apps/web, packages/contracts, packages/db, tools/asset-pipeline, tools/legacy-migration），一次性安装齐 Phase 0a 规定的全阶段核准依赖并锁定 pnpm-lock.yaml，配置 next.config.ts（开启 cacheComponents: true，禁 authInterrupts，配齐安全响应头与 /feed.xml 等协议 rewrite）及根级 pnpm verify 脚本。
3. 通读 docs/superpowers/specs/v5/00-master.md 至 10-legacy-migration.md 各篇的数据章节，完整编写 @powlshaw/contracts 的常量枚举、16 类 cacheTag、10 项 site_settings Zod Schema、50 张表实体与脱敏公开 DTO 初稿，以及 src/algorithms/ 下的 5 个纯函数（countNetWords、rebindTextAnchor、evaluateScoringExpr、computeSaddleStitchSheets、shuffle）并配齐 Vitest 单测。
4. 完整实现 @powlshaw/asset-pipeline 下的四大 Node 构建引擎（纯 JS/WASM 字体分片与 PS-CJK-Punct 抽取、sharp+potrace+svgo 1.5px 净线距矢量化、256x256 无缝 AVIF 纸纹、culori 对比度与 OKLab 色盲模拟校验器）并跑通单测。
5. 确保主仓 pnpm verify 100% 全绿通过后，在 main 分支完成干净提交并汇报。
```

- **6.2 Sol 跑完后你检查**：终端 `pnpm verify` 全绿，且 `git status` 干净。关闭 DSH 当前工作区。

---

#### 0.2【Phase 0b】在 Antigravity 发送给 Carbon（终审冻结契约 + 写 `site-copy.ts` 文学词典 + 三路由壳）

- **操作软件**：**Google Antigravity（Gemini 4 Carbon High）** —— **新建干净对话**
- **打开工作区目录**：`e:\Tzimtzum\powlshaw`
- **在输入框 `@` 挂载以下文件**：
  - `@AGENTS.md`
  - `@docs/handoff/CARBON-EXECUTION-SPEC.md`
  - `@docs/superpowers/specs/v5/00-master.md`
  - `@docs/superpowers/specs/v5/02-design-system.md`
  - `@docs/superpowers/specs/v5/09-home-archive-discovery.md`
- **复制粘贴发送以下 Prompt**：

```text
请严格按照 @AGENTS.md 与 @docs/handoff/CARBON-EXECUTION-SPEC.md 中的【Phase 0b】章节在当前 main 分支执行契约终审与文学词典定稿：
1. 全面审查 6.2 Sol 已生成的 packages/contracts/src/**，核对 V5.10.1 全部 14 项 P0 约束与公开 DTO 零私密字段泄露，补齐前端复杂视图组合 DTO 及严格自动推导的 CopyOverrideKey 类型。
2. 依据 D66/D67 与「当代东亚独立文学季刊·克制温润的纸本文学气质」，完整编写 apps/web/src/config/site-copy.ts（覆盖 prologue/chrome/pages/desk/empty/errors 全部中文微文案、初始 15 条 18–36 字门廊短句池 DEFAULT_EPIGRAPH_POOL 及《破晓旧制》默认 Markdown 种子，零占位符遗漏）。
3. 建立根 layout.tsx（默认 noindex、昼夜防闪烁内联初始化）、robots.ts（屏蔽全部 AI 训练爬虫）、sitemap.ts 薄壳及 (prologue)/(editorial)/(book)/_forbidden/_lore-teaser 可编译基础壳层骨架。
4. 跑通 pnpm verify 全绿后，在 main 分支直接 git commit 完成 Phase 0 契约冻结。
```

---

#### 0.3【切出双独立英文工作树】你在 PowerShell 跑一次（15 秒）

Phase 0b 提交完毕后，在 PowerShell 复制运行以下命令，正式一分为二：

```powershell
Set-Location "e:\Tzimtzum\powlshaw"
git tag v5.10.1-phase0

# 1. 创建给 DSH (6.2 Sol) 独占的后端工作树，并初始化依赖链接
git worktree add -b feat/core ../powlshaw-core main
Set-Location "e:\Tzimtzum\powlshaw-core"
pnpm install --frozen-lockfile

# 2. 创建给 Antigravity (Carbon) 独占的前端工作树，并初始化依赖链接
Set-Location "e:\Tzimtzum\powlshaw"
git worktree add -b feat/ui ../powlshaw-ui main
Set-Location "e:\Tzimtzum\powlshaw-ui"
pnpm install --frozen-lockfile
```

> **重要切换动作（此后一直保持到项目结束！）**：
> - 打开 **DSH 桌面端** → 将工作区切换到 **`e:\Tzimtzum\powlshaw-core`**
> - 打开 **Google Antigravity** → 将工作区（File → Open Folder）切换到 **`e:\Tzimtzum\powlshaw-ui`**
> - 主目录 `e:\Tzimtzum\powlshaw` 从现在起不再用任何编辑器改动代码，只用来跑合并脚本！

---

### 阶段 P1：唯一双窗口全并行阶段（50 表底座 × D29 视觉定调样张）

> **P1 推进方式**：下面 **P1-Sol** 和 **P1-Carbon** 互不依赖，你可以**同时在两个软件里新建对话并按下发送**，让它们双线齐飞！

#### P1-Sol：在 DSH（`e:\Tzimtzum\powlshaw-core`）新建会话发送

- **`@` 挂载文件**：
  - `@AGENTS.md`
  - `@docs/handoff/SOL62-EXECUTION-SPEC.md`
  - `@docs/superpowers/specs/v5/01-platform.md`
  - `@docs/superpowers/specs/v5/00-master.md`
- **复制粘贴 Prompt**：

```text
当前位于 powlshaw-core 工作树（feat/core 分支）。请启用 ff-develop（L 档）、ff-review 与 ff-update 技能，严格按照 @docs/handoff/SOL62-EXECUTION-SPEC.md 的 §0 全局状态机与【P1】施工详单执行：
1. 先研读 @docs/superpowers/specs/v5/01-platform.md 及 03–09 各篇 §5 数据表结构，按 Step 1 派发独立红队造测子代理编写 P1 全部红队测试夹具与失败单测（50 表外键违规插入与部分唯一索引断言、proxy.ts 30+ 路由越权与 HMAC 防伪造矩阵、FTS5 _s_ 跨句防误匹配、upload_jobs 330s 租约与 Fencing Token、灾备加密空库还原校验），确认初始红灯后独立 commit 锁死。
2. 按 Step 2 实现 packages/db 全量 50 张表 Schema、seed-local.ts 本地演示种子库、双列保序 FTS5 分词器与 /api/health、本地 .local-storage/ 与 R2 双模三桶及 upload_jobs 状态机、src/proxy.ts 首字节真 403 门禁、以及 backup-disaster / backup-sovereign / restore-verify / cleanup-expired 全套脚本与 CI/冷备配置。
3. 校验 tests/fixtures/ 零篡改，跑通 pnpm verify 与本地空库加密备份还原演练 100% 全绿，执行 ff-review 自审后提交并更新 docs/handoff/state-core.md。
```

#### P1-Carbon：同时在 Antigravity（`e:\Tzimtzum\powlshaw-ui`）新建会话发送

- **`@` 挂载文件**：
  - `@AGENTS.md`
  - `@docs/handoff/CARBON-EXECUTION-SPEC.md`
  - `@docs/superpowers/specs/v5/02-design-system.md`
- **复制粘贴 Prompt**：

```text
/goal 当前位于 powlshaw-ui 工作树（feat/ui 分支）。请先调用 modern-web-guidance 与 frontend-design 技能，严格遵循 @docs/handoff/CARBON-EXECUTION-SPEC.md 的 §0 状态机、§2 十二条视觉红线与【P1】施工详单完成全站设计系统与 D29 视觉定调样张：
1. 实现 tokens.css（Tailwind v4 @theme inline + --spacing-*、暖昼/暖墨夜、6 组特活双令牌色库、canglv_jiangzi 互补对）并编写 verify-tokens-contrast.mjs 确保 culori 对比度与色弱模拟 OKLab ΔE 零违规。
2. 基于 apps/web/assets/brand/apple-touch-icon.png 重绘单路径阴刻飞鸟圆印 brand-mark.svg 与 Favicon 套件；准备 5 款 OFL 开源字体源与 16 枚公版博物题饰源（含东亚题材 AST-06/08/10 及至少 3 枚储备题饰，严禁 AI 图，完整填写 CREDITS.md 与 etchings.manifest.json），编写并运行薄封装脚本产出带指纹 WOFF2/PS-CJK-Punct、<=20KB 题饰 SVG 与 <=6KB 无缝纸纹 AVIF。
3. 实现全套共享排印原子组件与标准排印表单套件（供后续阶段 flash 子代理复用），以及 (prologue)/(editorial)/(book) 三路由组响应式零 CLS 报头壳层（含移动端 48px 单栏沉浸报头与底边 [标准纸本] 常驻逃生角标）。
4. 构建 D29 视觉定调样张页，启动本地服务并派发内置 browser 子代理执行 360px/768px/1280px([A+ 21px])/1440px 四断点昼夜截屏与零水平溢出断言，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### P1 合流与签收命令（等两边都跑完绿灯后，在 PowerShell 执行）

1. 先在浏览器打开 Carbon 汇报的 D29 样张页面亲眼看一眼昼夜纸色、字体标点与飞鸟题饰，确认满意后运行以下合流脚本：

```powershell
# 1. 先将 6.2 Sol 的后端底座合入 main
Set-Location "e:\Tzimtzum\powlshaw"
git merge --no-ff feat/core -m "feat(core): complete P1 50-table schema, proxy gate, R2 state machine and disaster backup"

# 2. 让 powlshaw-ui 变基同步后端底座并跑一次联合门禁
Set-Location "e:\Tzimtzum\powlshaw-ui"
git rebase main
pnpm verify

# 3. 将 UI 设计系统合入 main 并打阶段 Tag，同步回 powlshaw-core
Set-Location "e:\Tzimtzum\powlshaw"
git merge --no-ff feat/ui -m "feat(ui): complete P1 design system, fonts, etchings and D29 specimen"
git tag v5.10.1-p1

Set-Location "e:\Tzimtzum\powlshaw-core"
git rebase main
pnpm db:seed
```
*(注：最后一行 `pnpm db:seed` 会在本地生成开发种子库，供下一阶段直连使用！)*
*(注：关于各包 `package.json` 中的脚本命名，若 `db:seed` 位于 `apps/web/scripts/seed-local.ts`，也可运行 `pnpm --filter @powlshaw/web tsx scripts/seed-local.ts`，以 Sol 在 `state-core.md` 汇报的命令为准。)*

---

### 阶段 P2 → P6b 统一推进黄金公式（后端先行合入 → 前端一步直连真库）

从 **P2 开始到 P6b**，每一阶段都严格按这 **4 个固定节拍**走（彻底省去 Carbon 写假数据 Mock 和二次改接口的额度消耗）：
1. **第一棒（DSH 6.2 Sol）**：新建干净会话 → 发当期 Prompt → 等 Sol 跑通 `pnpm verify` 提交；
2. **中场合流（PowerShell 10 秒）**：把 `feat/core` 合入 `main`，并在 `powlshaw-ui` 执行 `git rebase main`（如果在 P3/P4/P6a 跑了历史迁移，顺手把 `.local-data/` 与 `.local-storage/` 软链或同步共享，下方脚本已为你写好一次性共享链接命令！）；
3. **第二棒（Antigravity Carbon）**：新建干净会话 → 发当期 Prompt → Carbon 直接连真实后端和真实历史作品画完 UI 并跑内置浏览器四维验收；
4. **阶段封板（PowerShell 10 秒）**：把 `feat/ui` 合入 `main` 打阶段 Tag，并在 `powlshaw-core` 执行 `git rebase main`。

> **💡 一次性建立本地测试数据库双树共享软链接（P2 开工前在 PowerShell 跑一次即可）**：
> 让 `powlshaw-core` 导入的本地 SQLite 数据库和本地模拟 R2 图片能被 `powlshaw-ui` 启动预览时直接零拷贝读取：
> ```powershell
> New-Item -ItemType Directory -Force -Path "e:\Tzimtzum\powlshaw\.shared-local-data", "e:\Tzimtzum\powlshaw\.shared-local-storage" | Out-Null
> foreach ($wt in @("e:\Tzimtzum\powlshaw-core", "e:\Tzimtzum\powlshaw-ui")) {
>   if (Test-Path "$wt\.local-data") { Remove-Item "$wt\.local-data" -Recurse -Force }
>   if (Test-Path "$wt\.local-storage") { Remove-Item "$wt\.local-storage" -Recurse -Force }
>   New-Item -ItemType Junction -Path "$wt\.local-data" -Target "e:\Tzimtzum\powlshaw\.shared-local-data" | Out-Null
>   New-Item -ItemType Junction -Path "$wt\.local-storage" -Target "e:\Tzimtzum\powlshaw\.shared-local-storage" | Out-Null
> }
> ```
> *（Windows `Junction` 目录联接无需管理员权限！跑完这一段，6.2 Sol 往 `.local-data` 导入的 816 份十年破晓文学真稿件，Carbon 在 `powlshaw-ui` 打开浏览器一秒直接呈现！）*

---

### 阶段 P2：成员身份、13 平面马甲隔离、PostCSS `ws-` 沙盒与装帧工作台

#### 第 1 步：在 DSH（`e:\Tzimtzum\powlshaw-core`）新建会话发给 6.2 Sol
- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/03-identity-authors.md`、`@docs/superpowers/specs/v5/04-works-studio.md`
- **复制粘贴 Prompt**：
```text
请启用 ff-develop（L 档）、ff-review 与 ff-update 技能，严格按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的 §0 状态机与【P2】章节执行：
1. Step 1 先派发独立红队子代理编写 P2 红队测试夹具与失败单测（含 50+ 条恶意 CSS/HTML/Tailwind 逃逸向量 tests/fixtures/p2-workskin-vectors.json、strictly_isolated 13 平面零泄露断言、邀请码 20 并发抢注断言、works.version 乐观锁 409 与 15 分钟撤稿边界断言），确认红灯后独立 commit 锁死。
2. Step 2 实现 03 账号鉴权/双层防 DoS/隔离马甲/历史认领，以及 04 PostCSS ws- 无感沙盒与 HTML 消毒器、mammoth .docx 导入、长篇 work_chapters、work_drafts 暂存隔离、D22 下架全链路收拢与单层评论/标记接口，并更新本地种子数据。
3. 核验 tests/fixtures/ 零改动，跑通 pnpm verify 全绿，经 ff-review 自审后提交并更新 docs/handoff/state-core.md。
```

#### 第 2 步：P2 中场合流（PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/core -m "feat(core): complete P2 identity isolation, ws- sandbox and works backend"
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

#### 第 3 步：在 Antigravity（`e:\Tzimtzum\powlshaw-ui`）新建会话发给 Carbon
- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/handoff/state-core.md`、`@docs/superpowers/specs/v5/03-identity-authors.md`、`@docs/superpowers/specs/v5/04-works-studio.md`
- **复制粘贴 Prompt**：
```text
/goal 请先读取 @docs/handoff/state-core.md 了解已就绪的 P2 真实后端接口，激活 modern-web-guidance、frontend-design 与 ui-states 技能，按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P2】章节执行：
1. 严格执行 Tier-B 分流：将 /login、/register、改密页、/desk 作品列表与认领表单、/desk/admin 邀请码与认领审批台、文末单层评论表单派发给 invoke_subagent(Model: "flash") 子代理复用 P1 原子控件拼装，主脑审查 git diff。
2. Tier-A 主脑亲自打造：Tiptap 书桌工作台（6 种斜杠实验块、双层自动保存、分章排序与修订 Diff 抽屉）、单篇错落扉页头与 8 套去拟物化装帧预设（含 ancient_sidenotes 画布外覆盖层、quiet_poetry 竖排稿纸、禁用脚本沙盒的 pdf_spread）、夜间 [标准纸本] 逃生阀、以及个人书房无状态五签与按需探测 ps_logged_in=1 的抽屉入口。
3. 派发内置 browser 子代理完成高危 z-index 装帧不遮挡眉栏、未登录书房零私有请求及四断点 CLS <= 0.01 截屏验收，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### 第 4 步：P2 阶段封板（PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/ui -m "feat(ui): complete P2 Tiptap studio, 8 book presets and author study"; git tag v5.10.1-p2
Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
```

---

### 阶段 P3：816 份历史作品真迁移 × 门廊「飞鸟归位」、季刊首页与全局检索

#### 第 1 步：在 DSH（`e:\Tzimtzum\powlshaw-core`）新建会话发给 6.2 Sol
- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/10-legacy-migration.md`、`@docs/superpowers/specs/v5/09-home-archive-discovery.md`
- **复制粘贴 Prompt**：
```text
请启用 ff-develop（L 档）、ff-perf、ff-review 与 ff-update 技能，严格按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的【P3】章节执行：
1. Step 1 先派发独立红队子代理编写 P3 失败单测（两轮迁移幂等断言、QQ/手机号 PII 零残留断言、exclude_author 防隐名差值泄露断言、冷僻字 /api/og 防豆腐块与私有作品素笺兜底断言、sitemap 白名单断言）并独立 commit 锁死。
2. Step 2 开发 tools/legacy-migration 三阶段离线管线（100% 只读扫描 E:\Tzimtzum\通向无地\破晓相关，用 node-unrar-js GB18030 解包第四届 .rar、提取 OOXML 文本框/公式/脚注、自动补标纯外文段 lang、剔除第 9 届词频表与高危 PII、解析网站残骸.xml 重定向与拍平旧评、生成 literary-clock.json 与确定性 Base32 类 ULID），并在本地 .local-data/local.db 连跑两轮作品/WXR/时钟完整导入且通过 verify-migration.ts。
3. 实现门廊/首页/漫游/归档查询、GET /api/search（7 公开组 + 本人气泡组）、GET /api/literary-clock、GET /api/og（Node Satori 迷你封面 + 冷僻字分片回退）、RSS /api/feed/*、sitemap 查询及文案热覆写 Action。
4. 跑通 pnpm verify 与 verify-migration.ts 全绿，经 ff-review 自审后提交并更新 docs/handoff/state-core.md。
```

#### 第 2 步：P3 中场合流（PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/core -m "feat(core): complete P3 816-archive migration pipeline, search, OG and feeds"
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

#### 第 3 步：在 Antigravity（`e:\Tzimtzum\powlshaw-ui`）新建会话发给 Carbon
- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/handoff/state-core.md`、`@docs/superpowers/specs/v5/09-home-archive-discovery.md`
- **复制粘贴 Prompt**：
```text
/goal 本地数据库已导入十年破晓真实历史馆藏数据（详见 @docs/handoff/state-core.md）。请激活 modern-web-guidance 与 frontend-design 技能，按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P3】章节执行：
1. Tier-B 派发 flash 子代理拼装 /desk/admin/copy 全站文案覆写与门廊短句库管理台、首页简讯与宪章编辑台。
2. Tier-A 主脑精雕：门廊扉页 /（清润和纸零报头纯净态、GateFrameButton 双线套框、防 CLS 随机抽句）与仪式 ④「飞鸟归位」<ViewTransition>（含降级桥接与同名 DOM 排重）；季刊首页 /home（黄金开本排印封面 + EditionNumeral + 右上大题饰 + 3+9 长卷 + 封底时钟）；/wander 索书卡洗牌漫游；/archive 总归档筛选；⌘K 全局检索弹窗（无 Spinner 纯排印加载 + 键盘展开剧透）；/about 案内图与 AST-14 彗星异常页，并实机复核 /api/og 输出图。
3. 驱动内置 browser 子代理对真实历史稿件验证门廊飞鸟归位过渡、prefers-reduced-motion 直切、640/768/1024px 封面零挤压重叠与 CLS <= 0.01，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### 第 4 步：P3 阶段封板（PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/ui -m "feat(ui): complete P3 prologue bird-return transition, quarterly home, wander, archive and search"; git tag v5.10.1-p3
Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
```

---

### 阶段 P4：正赛状态机、盲审零侧信道、ExcelJS 双向互导与三视角评议长卷

#### 第 1 步：在 DSH（`e:\Tzimtzum\powlshaw-core`）新建会话发给 6.2 Sol
- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/05-events.md`、`@docs/superpowers/specs/v5/06-reviews-askbox.md`、`@docs/superpowers/specs/v5/10-legacy-migration.md`
- **复制粘贴 Prompt**：
```text
请启用 ff-develop（L 档）、ff-review 与 ff-update 技能，严格按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的【P4】章节执行：
1. Step 1 先派发独立红队子代理编写 P4 失败单测（盲审 5 类侧信道零 user_id/零 ULID/参赛 admin 阻断渗透测试、含公式注入与分割线的 ExcelJS 三轮往返字节无损断言、自投隔离马甲拦截断言、提问箱单日第 4 条 429 与 askbox_mutes 实时 NOT EXISTS 合写过滤断言）并独立 commit 锁死。
2. Step 2 实现 05 赛事状态机（<= 截稿毫秒守卫、GET /api/internal/cron/events-tick、submitted_sealed 封存、利益冲突锁、揭面事务 + after() 回写 FTS5）、06 评议与双轨 ExcelJS 互导、和纸提问箱（严禁建废弃列 muted_for_author_ids_json），并将历届 84 份评议 .xlsx 与第 3 届 .txt 迁移导入本地 local.db。
3. 核验红队夹具零改动，跑通 pnpm verify 全绿，经 ff-review 自审后提交并更新 docs/handoff/state-core.md。
```

#### 第 2 步：P4 中场合流（PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/core -m "feat(core): complete P4 event state machine, blind review lock, ExcelJS bridge, askbox and legacy reviews"
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

#### 第 3 步：在 Antigravity（`e:\Tzimtzum\powlshaw-ui`）新建会话发给 Carbon
- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/handoff/state-core.md`、`@docs/superpowers/specs/v5/05-events.md`、`@docs/superpowers/specs/v5/06-reviews-askbox.md`
- **复制粘贴 Prompt**：
```text
/goal 请先读取 @docs/handoff/state-core.md，激活 modern-web-guidance 与 frontend-design 技能，按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P4】章节执行：
1. Tier-B 派发 flash 子代理拼装 /desk/curator 基础赛事编务台、入围人工确认汇总台、编务 .xlsx 导入预览弹窗与提问箱作者管理抽屉。
2. Tier-A 主脑精雕：正赛馆 /powlshaw 与届次页；活动评议板块 /events/[slug]/reviews（静态壳 + 等高 <Suspense> 登录直出 SSR 零跳动、「按作品 / 按评委 / 冻结宽表点阵盘」三视角、基于 CSS Custom Highlight API 不破坏 /heimu DOM 的跨节点划词引述与回链预览、J/K 跳篇与 IndexedDB 断网草稿恢复）；和纸提问箱前端组件。
3. 基于本地已导入的历届真实评议大表，驱动内置 browser 子代理验证三视角流畅切换、登录态 SSR CLS <= 0.01 与黑幕划词无破坏，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### 第 4 步：P4 阶段封板（PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/ui -m "feat(ui): complete P4 PowlShaw hall, 3-perspective review matrix, CSS Highlight citations and askbox"; git tag v5.10.1-p4
Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
```

---

### 阶段 P5：双轨共读研读台、防剧透双分支锁、私密抽屉与站内信箱

#### 第 1 步：在 DSH（`e:\Tzimtzum\powlshaw-core`）新建会话发给 6.2 Sol
- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/07-reading.md`、`@docs/superpowers/specs/v5/03-identity-authors.md`
- **复制粘贴 Prompt**：
```text
请启用 ff-develop（L 档）、ff-perf、ff-review 与 ff-update 技能，严格按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的【P5】章节执行：
1. Step 1 先派发独立红队子代理编写 P5 失败单测（DRM EPUB 阻断与 img 固有宽高写入断言、结营态 concluded_members_readonly 下已报名慢读成员第 4 章正文/插图/气泡/检索四入口全阻断断言、离线乱序进度不倒退断言、长评 1001 字引文阻断与 20 并发气泡回应零覆盖断言）并独立 commit 锁死。
2. Step 2 实现 fflate 流式拆章管线、单调进度合并、四入口统一双分支防剧透 SQL、taken_down 紧急下架、margin_bubbles 三目标类型与回应/表态关系表、长篇书评、03 私密抽屉、notifications 站内信箱触发器及个人/隔离马甲通知 RSS，并在本地库导入一本公版测试 EPUB 样书供前端联调。
3. 核验红队夹具零改动，跑通 pnpm verify 全绿，经 ff-review 自审后提交并更新 docs/handoff/state-core.md。
```

#### 第 2 步：P5 中场合流（PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/core -m "feat(core): complete P5 streaming EPUB splitter, dual-branch spoiler lock, bubbles and inbox"
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

#### 第 3 步：在 Antigravity（`e:\Tzimtzum\powlshaw-ui`）新建会话发给 Carbon
- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/handoff/state-core.md`、`@docs/superpowers/specs/v5/07-reading.md`、`@docs/superpowers/specs/v5/03-identity-authors.md`
- **复制粘贴 Prompt**：
```text
/goal 请先读取 @docs/handoff/state-core.md，激活 modern-web-guidance 与 frontend-design 技能，按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P5】章节执行：
1. Tier-B 派发 flash 子代理拼装 /inbox 站内信箱与顶栏未读小印、/desk/drawer 私密抽屉、/desk/admin/reading 共读上传与进度监控台。
2. Tier-A 主脑精雕：/reading 目录与书籍主页（剧透折遮书评流）；/reading/[slug]/[chapter] xl 三栏双态研读工作台（13.5rem + clamp(32em,40em,720px) + 15.5rem、平板两栏抽屉、移动端 48px 单栏壳层 + 防抖 selectionchange 划线浮条 + sendBeacon 进度上报）；单篇与共读共享的 CSS Anchor Positioning 页边便笺（配跨浏览器防卡 (0,0) 降级）；长篇书评一键插入本人划线编辑器。
3. 驱动内置 browser 子代理严苛验证 360px 触控划线、1280px 连点 [A+ 21px] scrollWidth <= clientWidth 零水平溢出、未登录单篇页零气泡开关渲染，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### 第 4 步：P5 阶段封板（PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/ui -m "feat(ui): complete P5 3-column reading workbench, CSS Anchor marginalia, inbox and drawer"; git tag v5.10.1-p5
Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
```

---

### 阶段 P6a：五维特活引擎、双阵营 Tag BP 对决与三项事件仪式动效

#### 第 1 步：在 DSH（`e:\Tzimtzum\powlshaw-core`）新建会话发给 6.2 Sol
- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/05-events.md`、`@docs/superpowers/specs/v5/10-legacy-migration.md`
- **复制粘贴 Prompt**：
```text
请启用 ff-develop（L 档）、ff-review 与 ff-update 技能，严格按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的【P6a】章节执行：
1. Step 1 先派发独立红队子代理编写 P6a 失败单测（非法五维组合 400 阻断、伪造算分/字数交稿拦截、Ban 词回池跨轮继承、教练超限突袭拦截、未揭面零阵营/投票人泄露、并发双击结算幂等断言）并独立 commit 锁死。
2. Step 2 实现五维能力校验矩阵、rule_snapshots（crisis_traits 与 bp_tag_pool 双模式）与交稿服务端独立复算、双阵营 Tag BP 对决后端、动静分离无记名投票与 GET /api/events/[slug]/vote-counts 短缓存、幂等翻牌结算，并将历年特活表格导入本地 local.db。
3. 跑通 pnpm verify 全绿，经 ff-review 自审后提交并更新 docs/handoff/state-core.md。
```

#### 第 2 步：P6a 中场合流（PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/core -m "feat(core): complete P6a 5D event engine, BP tag pool battle, anonymous voting and legacy special events"
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

#### 第 3 步：在 Antigravity（`e:\Tzimtzum\powlshaw-ui`）新建会话发给 Carbon
- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/handoff/state-core.md`、`@docs/superpowers/specs/v5/05-events.md`、`@docs/superpowers/specs/v5/02-design-system.md`
- **复制粘贴 Prompt**：
```text
/goal 请先读取 @docs/handoff/state-core.md，激活 modern-web-guidance 与 frontend-design 技能，按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P6a】章节执行：
1. Tier-B 派发 flash 子代理拼装 /desk/curator/[slug] 五维配置台、规则快照/BP 词池录入台与积分复核结算台。
2. Tier-A 主脑精雕：特活索引 /events 与微站 /events/[slug]（6 组传统色双令牌注入、canglv_jiangzi ▲/▼ 双阵营 BP 对决展板、乐观更新投撤票）；规则构筑台与 2000ms 超时强杀熔断的 Web Worker 探针；零写请求单机试玩模拟器；aquinas_parallel 锁步双栏对照阅读器；以及入围盖印、揭面退墨、总分翻牌三项单次仪式动效（确保 archived 历史特活首次访问 100% 静默终态）。
3. 驱动内置 browser 子代理验证试玩模式网络 0 写请求、archived 活动页零自动动画与 prefers-reduced-motion 瞬时呈现，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### 第 4 步：P6a 阶段封板（PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/ui -m "feat(ui): complete P6a special event microsites, faction BP board, simulator and ritual animations"; git tag v5.10.1-p6a
Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
```

---

### 阶段 P6b：公共讨论室 `/salon`、世界观共创馆 `/lore` 与合订本装订工坊

#### 第 1 步：在 DSH（`e:\Tzimtzum\powlshaw-core`）新建会话发给 6.2 Sol
- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/SOL62-EXECUTION-SPEC.md`、`@docs/superpowers/specs/v5/08-salon-lore.md`、`@docs/superpowers/specs/v5/09-home-archive-discovery.md`
- **复制粘贴 Prompt**：
```text
请启用 ff-develop（L 档）、ff-review 与 ff-update 技能，严格按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的【P6b】章节执行：
1. Step 1 先派发独立红队子代理编写 P6b 失败单测（灰测非白名单深层词条与配图真 403 断言、讨论帖超时 30m 禁编与共读摘句禁发公开流断言、词条并发编辑 409 与 30 版快照裁剪回滚断言、双链互指防死循环断言）并独立 commit 锁死。
2. Step 2 实现 /salon 讨论室后端（含 source_work_id O(1) D22 级联降级）、/lore 三态世界观与乐观锁快照后端、以及合订本竖排诗横排归一化与批量公开取稿接口。
3. 跑通 pnpm verify 全绿，经 ff-review 自审后提交并更新 docs/handoff/state-core.md。
```

#### 第 2 步：P6b 中场合流（PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/core -m "feat(core): complete P6b salon, lore 3-mode backend and anthology normalizer"
Set-Location "e:\Tzimtzum\powlshaw-ui"; git rebase main
```

#### 第 3 步：在 Antigravity（`e:\Tzimtzum\powlshaw-ui`）新建会话发给 Carbon
- **`@` 挂载文件**：`@AGENTS.md`、`@docs/handoff/CARBON-EXECUTION-SPEC.md`、`@docs/handoff/state-core.md`、`@docs/superpowers/specs/v5/08-salon-lore.md`、`@docs/superpowers/specs/v5/09-home-archive-discovery.md`
- **复制粘贴 Prompt**：
```text
/goal 请先读取 @docs/handoff/state-core.md，激活 modern-web-guidance 与 frontend-design 技能，按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P6b】章节执行：
1. Tier-B 派发 flash 子代理拼装 /salon 发帖摘句表单、/lore 词条编辑器与回滚抽屉、/desk/admin/lore 三态白名单面板。
2. Tier-A 主脑精雕：/salon 讨论室（3+9 骨架、去四方框杂志「拔句 Pull-quote」版式、等高 <Suspense> 登录直出 SSR）；/_lore-teaser 暗夜弦月灰测预告扉页、/lore 词条页与单层 [[词名]] 双链悬停预览卡；以及 /archive 合订本建书篮与装订工坊（纯前端 fflate EPUB 3.0 打包、/archive/print Paged.js @page A5 竖排诗横排归一化印刷页、pdf-lib 纯前端 A4 骑马钉 (8,1),(2,7),(6,3),(4,5) 重排下载）。
3. 验证导出 EPUB 结构合规与 8 页测试 PDF 骑马钉页序精确，驱动内置 browser 子代理完成四断点验收，跑通 pnpm verify 后提交并更新 docs/handoff/state-ui.md。
```

#### 第 4 步：P6b 阶段封板（PowerShell）
```powershell
Set-Location "e:\Tzimtzum\powlshaw"; git merge --no-ff feat/ui -m "feat(ui): complete P6b salon pull-quotes, lore hover links and EPUB/PDF anthology workshop"; git tag v5.10.1-p6b
Set-Location "e:\Tzimtzum\powlshaw-core"; git rebase main
```

---

### 阶段 P7：云端真环境切换与四项破坏性终审演练（上线前总决战）

当你准备好上云时，先按 `01-platform.md §3.2` 清单准备好 **Turso Cloud（`hkg1` 或 `sin1`）**、**Cloudflare R2 三个私有桶（`powlshaw-staging` / `powlshaw-media` / `powlshaw-backups`）** 及 **成都轻量服务器只读拉取令牌** 填入 `.env.local` / Vercel 环境变量：

1. **DSH（`powlshaw-core`）发送 P7 终审 Prompt**：
```text
当前已配置真实 Preview 云端凭据。请按 @docs/handoff/SOL62-EXECUTION-SPEC.md 的【P7】章节执行：
1. 跑通真实云端五闭环与全量 816 份历史档案上云导入，并完整演练一次断网续跑 + Turso PITR 回滚 + R2 差量清单清理。
2. 编写并运行 tests/p7-destructive-drills.test.ts 四项破坏性演练（过期会话/热缓存 0s 下架、25MB/50MB EPUB 强杀 330s 租约与 Fencing Token、盲审全链路渗透、空库空桶 cas/*.age 全密文解密还原 50 表与媒体 SHA-256 100% 对齐），确保全部零缺陷全绿后提交。
```
2. **Antigravity（`powlshaw-ui`）`git rebase main` 后发送 P7 视觉与无障碍终审 Prompt**：
```text
/goal 请按 @docs/handoff/CARBON-EXECUTION-SPEC.md 的【P7】章节驱动内置 browser 子代理与 Playwright 全量扫描全站全部 16 组路由（四断点 × 昼/夜 × [A+ 21px] × prefers-reduced-motion），逐项清零任何残余 CLS、溢出或焦点可达性问题，确保 Lighthouse Accessibility >= 95 且 pnpm verify 全绿后提交封板。
```
3. 最后在主仓合并双分支并打上正式上线里程碑标签 `git tag v5.10.1-rc1`！

---

## 五、附：DSH 命令行无人值守批跑备用写法与 Gemini 网页端可选锦囊

### 5.1 如果你想在终端用 DSH Headless 跑某个阶段
若你后续配置了 `dsh` 命令行别名，可在 `e:\Tzimtzum\powlshaw-core` 直接把上述任意阶段的 Prompt 喂给 Headless 模式无人值守跑到全绿：
```powershell
Set-Location "e:\Tzimtzum\powlshaw-core"
dsh --profile headless "（直接粘贴上文对应阶段的 DSH Prompt 全文）"
```

### 5.2 可选省额度锦囊：Gemini 网页端（Gemini 4 Neon）独立双盲审计
本套双模型方案**完全不依赖网页端也能 100% 跑通**；但如果你在 P2（沙盒）或 P4（盲审）合并前想免费多加一道第三方眼睛，只需在 PowerShell 导出 Diff：
```powershell
Set-Location "e:\Tzimtzum\powlshaw"
git diff main...feat/core > "$env:TEMP\core-diff.patch"
```
然后把 `core-diff.patch` + 对应 `0X-*.md` 规格书 + Carbon 截的 4 张图拖进 Gemini 网页端（选 Gemini 4 Neon），发送：
> 「作为未参与编码的独立安全与视觉审计官，对照所附破晓 V5.10.1 规格文档逐行审查：1. `core-diff.patch` 中是否存在漏调 `getSession()`、ULID 侧信道泄露、漏加 `withPrivateNoStore()`、N+1 查询或未登记 `cacheTag`；2. 截图中是否存在圆角/阴影残留、外刊误用图标、双 `2px` 叠线或窄屏截断。仅输出 P0/P1 级别精确到文件与行号的修复清单。」

---

## 六、常见异常与 1 分钟应急恢复速查

1. **问：Carbon 在开发前端时发现 `packages/contracts/` 里某个 DTO 少了一个展示字段，怎么办？**
   - **答（严禁让它在各自分支写 `as any` 凑合！）**：
     1. 临时在 `e:\Tzimtzum\powlshaw`（`main` 分支）让 Carbon 或手动把那个字段补进 `packages/contracts/` 并 `git commit -m "chore(contracts): add xxx field"`；
     2. 在 `powlshaw-core` 和 `powlshaw-ui` 各自跑一行 `git rebase main`；两边立刻无缝对齐，零冲突！
2. **问：DSH（6.2 Sol）跑某个测试连续修了 3 轮还在原地打转怎么办？**
   - **答**：立即点暂停停止生成，在 DSH 当前输入框发送：`请暂停盲目修改代码，立即加载 ff-debug 技能，先用最小复现命令打印真实输入输出并定位根因，再给出单点修复方案（严禁修改 tests/fixtures/ 断言）。`
3. **问：`git rebase main` 万一提示文件冲突怎么办？**
   - **答**：因为两个工作树物理目录 100% 互斥，正常绝不会冲突。万一某一方不小心碰了对方的只读目录导致冲突，先跑 `git rebase --abort`，检查 `git status` 用 `git checkout main -- <越界文件路径>` 丢弃越界修改后再重新 `git rebase main`。
