# 07 双轨共读系统（单篇气泡与独立共读书籍）（V6.0.0）

> 阶段：P5 ｜ 依赖：01、02、03、04 ｜ 关联决策：D05、D07、D10、D12、D13、D17、D26、D28、D35–D37、D40、D45、D46、D49、D51、D53、D57、D58、D60–D62、D64
> 状态：draft (2026-12-04) ｜ 取代：`v5/07-reading.md`（V6 变动见 `CHANGELOG-v6.0.0.md`）

## 1. 目标与范围

本模块规范破晓双轨共读体系：轨道一为面向本站原创单篇的「轻盈共读气泡」（自适应避让自由 CSS）；轨道二为面向站内共读活动的「独立共读书籍工作台（`/reading`）」，涵盖管理员上传拆章、权限隔离、三栏双态研读台、防剧透章节锁、周度进度矩阵以及调用个人划线撰写长篇书评闭环。

**不在本模块范围**：单篇文末点格子与常规评论流归 `04`；全站个人划线汇总视图归 `03` 私密抽屉；活动正式评议板块归 `06`。

## 2. 使用场景

1. 作为原创作品首读者，我默认进入纯净无标记正文；想参与吐槽交流时打开顶栏「共读气泡」，在不撑乱排版的前提下点开页边轻便笺。
2. 作为共读活动领读管理员，我要上传 `.epub`/`.md`/`.txt` 书籍自动拆章并设定周度日程，确保章节全文只在报名成员范围内按单章鉴权阅读。
3. 作为共读参与者，我要在阅读页面开启默认「防剧透章节锁」，放心浏览和检索已读章节，不被读得快的伙伴剧透后续章节。
4. 作为长篇书评作者，我要在撰写书评时直接打开右侧个人划线抽屉，将阅读途中记下的原句与气泡想法一键引述成带章节出处的引文块。

## 3. 界面

### 3.1 轨道一：单篇作品轻盈共读气泡（挂载于 `/works/[slug]`）

- 仅对已登录 `member` 渲染顶栏 `[共读气泡]` 开关，默认处于关闭态（D12）。
- 开启后被留批语句下方浮现极细点状下划线：`border-bottom: 1px dotted color-mix(in srgb, currentColor 38%, transparent)`，不改变 `line-height` 也不使用彩色圆头像堆叠。
- **自适应锚定**：
  - 当检测到正文容器两侧可用页边距 `≥ 11em`（`--margin-bubble-min`，桌面约 `187px`，D35）时，对应段落右页边呈现 `0px` 直角微墨数签 `[ 3 ]`，点击弹出贴边和纸便笺（遵循 `02` CSS Anchor Positioning 及其不支持浏览器降级规则）；
  - 当作品采用全宽自定义 CSS、多栏排版或处于 `< 640px` 移动端时，自动退化为句末微上标 `(3)`（`font-size: 0.72em; vertical-align: super`，不增高行距）并在右侧或视口底部滑出便笺。
- 同一自然段多处划线在便笺中按句序分组，悬停便笺条目时正文对应句底色轻亮双向联动；支持单层简短回应与具名轻表态（`〔妙批〕` / `〔同感〕`）。

### 3.2 轨道二：共读书籍目录（`/reading`）与书籍主页（`/reading/[slug]`）

- **`/reading`**：采用 `02` 外刊「左 8 栏标题导语（`≤ 33px`）+ 右 4 栏题饰 + 底沿 `2px` 主墨栏头线」刊头与 **`lg/xl` 3+9 非对称季刊骨架**（左 3 栏悬挂共读章程导语与状态索引签，右 9 栏排印书目列表，D62），页眉右置 `AST-10` **东亚植物标本压叶**局部特写铜版题饰（`<Etching name="herbarium" />`，**桌面/平板高度 `3 --lh`〔约 `98px`〕、移动端 `2 --lh`**，D36、D37、D58）；延续零封面纯排印准则，以 `WorkIndexRow` 同款 `1.5 --lh` 行（遵循三级线制：长表半透明细线/SVG `stroke-dasharray="1 2"` 细点线、`≤ 8` 行短表无线）陈列共读期次、书名/原著者、状态（招募中/共读中/已结营；已撤书 `taken_down` 自动自列表隐藏）、报名人数、累计气泡数与长评数。
- **`/reading/[slug]`**：
  - 上方为书籍简介、周度日程与 `1px` 直角报名主按钮（或状态入口）；
  - 中段为可折叠「周度分章进度矩阵」：**该组件严格隔离为登录报名成员专属的客户端/动态私有组件（经 `<Suspense>` 动态边界或 `withPrivateNoStore()` 私有接口按需渲染，绝不进入公共 `'use cache'`）**，杜绝公开缓存泄露成员名单与个人进度。未登录或未报名访客在公共壳层仅见脱敏汇总计数（如“当前 N 位成员共读中”）；登录报名成员收起时显示单行个人/集体进度摘要，展开后呈 `1px` 报名成员 × 章节 点亮格子表（`≤ 12px` 密集列头用 `system-ui 500`，D44）；
  - 下方为独立「长篇书评专栏」（支持与读者当前防剧透进度自动联动折遮 `max_spoiler_chapter_index > enrollment.last_chapter_index` 或手动勾选剧透预警的书评，并提供一键进入长评编辑器）。

### 3.3 三栏双态分章研读工作台（`/reading/[slug]/[chapter]`）

首屏对齐 `02 §R6` `(book)` 路由组沉浸壳层规约（D45、D57）：`≥ 640px` 按输入精度分流顶部 `.ps-system-ui` 护眼阅读眉栏高度（键鼠桌面 `pointer: fine` 为 **`34px + 64px = 98px`**，触控平板 `pointer: coarse` 为 **`44px + 64px = 108px`**，含 `[← 返回]`、章名、`[共读模式]`、`[防剧透章节锁]`、`[A-/A+]`、`[昼/夜]` 及底沿 `1px --ws-accent` 进度线）；**`< 640px` 移动端首屏直接合并为 `48px` 单栏沉浸报头**（`[← 返回] · 章名 · [共读模式] · [⋯ 工具与目录抽屉]`，所有热区 `≥ 44×44px`）。滚过一屏后键鼠桌面收起 `64px` 主栏并常驻 `34px` 阅读眉栏，移动/触控平板端整组上收仅留 `1px` 进度线（上滑 `≥ 48px`、底边轻触、便笺展开或键盘聚焦恢复，废除触顶恢复手势）。默认进入为居中纯净和纸书页；开启 `[共读模式]` 后在桌面宽屏（`xl ≥ 1280px`）展开固定 `rem` 侧轨三栏布局（`[A+]` 放至 `21px` 零水平溢出，D35、D57）：
- **左栏（`--col-nav: 13.5rem [216px]`，可收折）**：全书分章目录树，章节右侧附极微气泡密度墨点与个人已读勾选框。**当用户开启防剧透章节锁（`spoiler_lock_enabled = 1`）时，左栏目录树强制隐藏所有未读章节（`chapter_index > enrollment.last_chapter_index`）的“气泡密度墨点”**，杜绝借某章批注密集度间接泄露剧情高潮或反转。
- **中栏（`--measure-book: clamp(32em, 40em, 720px)`，默认 `17px` 下 `680px` 黄金书页，移动端行距 `1.78em`）**：遵循 `02` 文库本开本留白（桌面天头 `3 --lh`、地脚 `4 --lh`；单栏与 `≥ 1440px` 宽屏书口左右 `4rem`，`1280px–1439px` 三栏同时展开时书口自适应收至 `1.5rem` 并钳制书页外盒宽 `≤ 720px` 保 `[A+] 21px` 零水平溢出，D64）与 `'cjk_indent'` 缩进段距互斥律，统一 `Source Han Serif SC` + `PS-CJK-Punct` 排印（含原书内嵌插图，经 `/api/private/media/books/[bookId]/[file]` 加载并按 `media_assets.is_bright` 驱动夜间精准柔化，D51、D61）；离开或翻页自动记录 `last_chapter_index` 与 `last_scroll_paragraph`。
- **右栏（`--col-aside: 15.5rem [248px]` 双态共读走廊，便笺字号受 `max(12.5px, 0.8em)` 下限保护）**：支持通过 `IndexTab` 切换 **[按需对齐便笺态]**（点击数签才展开）与 **[常驻滚动批注流态]**（全程列出本章全部共享批注并随滚动双向高亮同步，顶部索引签筛选：`全部伙伴` / `仅看自己` / `指定共读者`，D40）。
- **平板端与移动端响应式退化规则**：
  - **`640–1279px` 平板端**：自动退化为**两栏布局**（中栏书页 + 右栏共读走廊按需展开）；左栏分章目录树默认收折为由顶栏触发的左侧滑出抽屉（Overlay Drawer），保证中栏黄金阅读宽度与可触控性；
  - **`< 640px` 移动端**：自动退化为**单栏沉浸阅读**；左栏目录树收为左侧滑出抽屉，右栏共读走廊收为底部半屏上拉抽屉（Bottom Sheet），句内数签统一退化为句末微上标 `(3)`，严禁在窄屏下强行并排挤压正文。

### 3.4 长篇书评编辑器（`/reading/[slug]/essays/new`）

左栏为书评正文、可见性选择（`public` / `members_only`）、剧透预警勾选与可选「最高涉及剧透章节（`max_spoiler_chapter_index`）」选择器（若选为 `public`，实时统计并展示当前引用原书原文累计字数与 `≤ 1000` 字红线提示）；右栏为「本书个人划线与气泡抽屉」，列出本人在本书所有章节留下的 `private_self` 与 `co_reading_shared` 笔记（按章节与关键词过滤），点击条目即插入带规范章节出处的 blockquote 引文块。

## 4. 交互与业务规则

### R1 气泡锚定、纯文本坐标系与抗改稿重绑定算法

- **规范化纯文本坐标系**：每条气泡同时记录 W3C Web Annotation 双重选择器：`TextQuoteSelector`（`quote_exact` + 前后各 24 字 `quote_prefix` / `quote_suffix`）与 `TextPositionSelector`（`paragraph_index` + `char_offset_start/end`）。前端计算与重绑偏移量时，统一基于**剥离非正文装饰节点后的规范化纯文本坐标系**——遍历段内文本节点时强制忽略 `<rt>`（Ruby 注音）、脚注上标 `<sup>`、气泡数签本身以及所有隐藏元素（`hidden`、`aria-hidden="true"`、`display: none`），并对连续空白做确定性折叠，防止注音、脚注标号或排版微调导致字符偏移错位。
- **抗改稿重绑定与短句高频词防误绑机制**：当作品改稿或重拆章后重新加载气泡时：
  1. 若 `paragraph_index` 对应规范化纯文本偏移位置与 `quote_exact` 完全匹配，直接定位；
  2. 否则在全文段落中扫描 `quote_exact`，若匹配到多处则综合计算 `prefix/suffix` 上下文重合率与段距邻近度选取最优段（常规句上下文重合率阈值 `≥ 0.7`）；
  3. **短句高频词上下文置信度门禁**：当 `quote_exact` 较短（如有效字符 `< 8` 字）或在全文出现多次（高频短语/人名/常见词）时，提高上下文重合率要求至 `≥ 0.8` 且需结合 `paragraph_index` 邻近度加权评分；若最高置信度未达标，或存在两处及以上同等高分歧义候选，**禁止猜测强绑**，直接降级归入文末「历史段落留批」折叠盒；
  4. 若原文句有微调，允许在目标位置前后 `±5` 段内做模糊匹配（字符相似度 `≥ 0.85` 且 `quote_exact.length ≥ 8`）；
  5. 若整句已删除或无法高置信度匹配，将该气泡静默归入文末「历史段落留批」折叠盒展示，保留用户笔记不丢失。

### R2 共读书籍幂等上传、流式拆章脏数据容错与版权隔离（D07、D46、D51、D53）

- **上传准入与版权审计**：仅 `admin` 可在 `/desk/admin/reading` 创建书籍，表单必选登记结构化版权审计字段 **`copyright_basis`**（`'public_domain'` 公版文献 / `'licensed'` 已获授权 / `'club_internal_study'` 社团内部研读隔离，附说明 `copyright_note`，提醒报名鉴权与 `noindex` 不替代外部版权授权），并通过 `01` R4 **`powlshaw-staging` 预签名 `PUT` + `upload_jobs` 状态机**上传 `.epub` / `.md` / `.txt`（默认 `.epub` 上限调整为 **`25 MB`**；若需放宽至 `50 MB`，明确需部署于 **Vercel Pro + `maxDuration = 300`**；同时限制 ZIP 条目数与最大解压膨胀比，D53）。
- **Vercel Serverless 适配流式拆章管线与真实脏数据容错（D53）**：
  - 服务端**在数据库写事务之外**彻底弃用全量载入内存的 `jszip`，改用流式解压库（如 `fflate` / `yauzl`）逐条目流式提取目录与章节 HTML，经白名单消毒器剥离原书杂乱内联样式与脚本；
  - **EPUB 脏数据容错**：
    1. 解压预检阶段立即检查 `META-INF/encryption.xml`：若存在针对正文 XHTML/资源加密的 **DRM 加密声明**（排除标准字体混淆 `http://www.idpf.org/2008/embedding` / `http://ns.adobe.com/pdf/enc#RC`），立即中止解析并向管理员返回明确 DRM 不支持错误，避免入库乱码；
    2. 支持**单 HTML 文件包含多章的 TOC `#fragment` 锚点切分**：当 NCX/NAV 目录多项指向同一 XHTML 文件的不同 `#id` 片段时，按 DOM 锚点边界流式切分为独立章节，避免整本书被合并为单一超长章；
    3. **插图路径归一**：解析正文 `<img src>` / `<image href>` 时，基于当前章节文件相对路径做 `path.posix.normalize` 路径归一与 `decodeURIComponent` URL 解码，兼容含空格、中文文件名及多层 `../` 相对路径的野包 EPUB；
  - **TXT 编码识别与确定性分章**：
    1. 上传 `.txt` 自动执行字符集探测，兼容 **`GB18030` / `UTF-16`（含 LE/BE BOM）/ `UTF-8`** 并无损统一转为 UTF-8；
    2. 优先按确定性分章正则（如 `^\s*(第[零一二三四五六七八九十百千万0-9]+[章节回卷部集]|Chapter\s+\d+|Part\s+\d+|序章|楔子|尾声|番外)`）切分章节；若全书无规范章标或单章字数异常超长，自动按安全字数窗口（每 `4000–6000` 字就近在自然段末切分）生成「第 1 节、第 2 节…」供管理员预览确认；
  - **原书内嵌图片转存与章节级进度锁对齐（D51）**：原书内嵌图片经**并发上限 4–6 的 R2 图片转存池**流式写入正式私有桶 `powlshaw-media`，存储键规范升级为 **`private-media/books/<bookId>/<randomUuid>.<ext>`**（使用纯随机 UUIDv4/nanoid）并同步登记至 `01` `media_assets` 表，**强制写入该图片所属的 `media_assets.chapter_index`**；正文路径统一重写为 **`/api/private/media/books/[bookId]/[file]`**，并在拆章消毒阶段由 `sharp` 读取并显式写入 `<img>` 固有 `width` / `height`（防 `307` 异步加载引发 CLS 漂移续读位置与批注坐标）。访问该路由时，服务端依 `bookId` 与 `media_assets.chapter_index` 执行 O(1) 单书级报名与**章节级进度锁校验**，校验通过后方签发 `120s` R2 Presigned GET `307`（预签名 URL 必须附带 `response-cache-control=private, no-store`，且响应头经过 `withPrivateNoStore()`，D51），彻底封堵通过直接访问后续章节插图 URL 造成的剧透泄漏；
  - **管理员重拆章保留既有 `reading_chapters.id` 映射**：支持管理员对已入库书籍执行重拆章或修正章节切分；入库前在预览步生成旧章 → 新章映射（默认按 `chapter_index` 对齐并允许管理员手工指定合并/拆分对应关系），写库时**原位更新既有 `reading_chapters.id`** 而非整表删除重建；若将 1 章拆分为多章，同步按规范化文本定位将迁移段落的气泡 `target_id` 跨章迁至新 `reading_chapters.id`，确保气泡与已读进度不丢失；
  - 整套解析、图片转存与章节分批写入支持**分段可恢复状态轮询**：后台通过 **`GET /api/desk/uploads/[jobId]`** 轮询进度，服务端依托 `01` `upload_jobs.progress_json` 持久化已完成章节/资源断点，并结合 `01` `330s` 租约超时与分章续租机制防止 Serverless 超时中断导致全盘重来（同时显式声明：共读正文受版权隔离约束，全站刻意不引入 Service Worker / PWA 离线正文缓存）；
  - `reading_chapters` 入库完成后，将 **`search_documents_fts` 全文索引构建与章节入库解耦为独立异步批次**，最后**立即删除 `staging` 临时原包**。
- **紧急版权撤书态（`taken_down`）**：一旦收到版权方通知或内部审核需紧急下架，管理员可在后台一键将 `reading_books.status` 置为 `'taken_down'`（记录 `taken_down_at`），即刻联动阻断四大通道：① 所有章节页面与接口返回 `403/410` 撤书提示；② `/api/private/media/books/[bookId]/[file]` 即刻拒签新预签名 URL；③ 同步清理/屏蔽 `search_documents` 与 `search_documents_fts` 中该书所有章节索引；④ 关联 `reading_essays` 同步下线折叠（禁止公开访问），并立即刷新 `reading:<slug>` 缓存。
- 全站不提供共读书籍整本打包、EPUB 下载或一次性拉取全部章节内容的接口；章节仅支持按单章分页鉴权读取。

### R3 报名、防剧透锁修复、阅读进度上报与移动端划线交互（D53）

- 任何登录 `member` 可报名共读（写入 `reading_enrollments`），默认开启 `spoiler_lock_enabled = 1`。
- **防剧透章节锁与结营只读 SQL 门禁（修复结营短路漏洞）**：
  - 开启防剧透章节锁时：左栏目录树隐藏未读章节（`chapter_index > enrollment.last_chapter_index`）的气泡密度墨点；研读台侧栏、气泡接口与私有插图路由（依赖 `media_assets.chapter_index`）自动拦截 `chapter_index > enrollment.last_chapter_index` 章节下的全部伙伴气泡与内嵌插图；全站 `⌘K` 全文检索（仅索引正文全文、不索引任何他人气泡，D28）通过 `LEFT JOIN reading_chapters` 过滤未读章节正文命中，同时允许登录成员独立检索本人留下的全部气泡与划线笔记。
  - **结营只读模式（`concluded_members_readonly`）精准 SQL 规则**：活动结营后，管理员可将 `reading_books.access_mode` 从 `enrolled_only` 切换为 `concluded_members_readonly`（受邀成员只读归档，仍禁止导出与外部访问）。在该模式下，**仅放宽“未报名登录成员可只读”，绝不短路已报名且仍开启防剧透锁的慢读成员**。服务端在章节读取、气泡查询、插图鉴权与全站检索中必须执行双分支门禁：
    - 准入资格：`enrollment IS NOT NULL OR book.access_mode = 'concluded_members_readonly'`；
    - 章节防剧透进度锁：
      - 对已报名成员（`enrollment IS NOT NULL`）：强制校验 **`(enrollment.spoiler_lock_enabled = 0 OR chapter_index <= enrollment.last_chapter_index)`**；
      - 对未报名登录成员（`enrollment IS NULL`）：仅当 `book.access_mode = 'concluded_members_readonly'` 时放行只读；
      - 合并 SQL 条件为：`((enrollment IS NULL AND book.access_mode = 'concluded_members_readonly') OR (enrollment IS NOT NULL AND (enrollment.spoiler_lock_enabled = 0 OR chapter_index <= enrollment.last_chapter_index)))`。
- **阅读进度节流与离线兜底上报**：
  - 用户手工标记已读或滚至某章末尾即推进 `last_chapter_index` 与 `completed_chapters_json`；
  - 段落续读位置 `last_scroll_paragraph` 的常规心跳上报实施 **`3–5s` 节流（throttle）** 且仅在段落索引变化时发送，避免滚动期间高频打爆 Turso；
  - 当页面触发 `visibilitychange`（切后台）或 `pagehide` 时，通过 **`navigator.sendBeacon`** 补发最终进度；若处于离线或发送失败状态，将进度（附客户端记录时间戳 `client_recorded_at`）暂存 `localStorage` 并在下次联网时补传；**服务端单调合并防倒退**：对 `completed_chapters_json` 取集合并集，且在非显式回退操作下 `last_chapter_index` 取 `MAX`（或校验 `client_recorded_at > updated_at`），严防滞留旧进度倒退并重新锁死已解锁的防剧透章节。
- **移动端共读气泡划线交互（防抖与系统菜单避让）**：移动端（`< 640px` 及触屏设备）划线触发统一监听浏览器标准 **`selectionchange`** 事件并施加 **`180–250ms` 防抖**（待拖拽选区稳定后再显示），弹出轻量操作浮条替代自定义触摸长按劫持；浮条优先固定于视口底部安全区（`env(safe-area-inset-bottom)`）或选区反侧，主动避让 iOS / Android 系统原生选区手柄及复制/查找弹出菜单，彻底消除手势冲突与菜单遮挡。
- **气泡写入限流**：所有共读气泡创建、单层回应与轻表态写接口统一接入 `01` `action_rate_limits` 限流守卫。
- 读完最后一章时，页面提示是否一键在 `04` `work_marks` 中将本书（`target_type = 'reading_book'`）点亮为 `done`（已读），同步入个人书房 Bangumi 点格子墙。

### R4 可见性、关系化并发安全、撤回治理、书评防泄密与通知（D10、D17、D49）

- 气泡支持两级可见性：`co_reading_shared`（同篇或同书共读伙伴可见）与 `private_self`（仅本人可见，汇聚至 `03` 私密抽屉与长评调取侧栏）。
- **回复与轻表态拆表与并发安全（对齐 `06` V5.6 理念）**：
  - 彻底弃用 `margin_bubbles` 内嵌 JSON 数组读改写模式，将气泡单层回应与轻表态拆分为独立关系表 **`margin_bubble_replies`** 与 **`margin_bubble_reactions`**（对齐 `06` V5.6 关系化并发设计理念）：回应增删走独立行 `INSERT`/`DELETE` 并原子维护 `margin_bubbles.replies_count`，轻表态通过 `UNIQUE(bubble_id, user_id, kind)` 实现幂等切换，从根源杜绝远程 Turso 多人并发点赞/回应时的 JSON 覆盖丢失；气泡主文（`note_text`）编辑仍保留 `WHERE updated_at = :prevUpdatedAt` 乐观并发锁。
  - **撤回/删除治理**：气泡发起人或 `admin` 可删除本人气泡——若 `co_reading_shared` 气泡下尚无他人回应（`margin_bubble_replies` 中无非本人记录）则直接物理删除（级联清理关联回应与表态）；若已存在他人回应，发起人删除时将 `note_text` 置为 `'[批注已撤回]'` 保留划线锚点与对话上下文（`admin` 可整条物理移除）。单条气泡回应与轻表态（`〔妙批〕` / `〔同感〕`）均支持发起人撤回，所有写操作均受 `01` `action_rate_limits` 约束。
- 对某条共享气泡添加单层回应时，向原气泡发起人触发 `bubble_replied` 通知。
- **长篇书评版权防泄密与进度折遮**：
  - 长篇书评可由作者设为 `public`（书目页公开可读）或 `members_only`（仅受邀成员可见），支持作者本人与 `admin` 删除；
  - **公开书评引文总字数上限**：当书评 `visibility = 'public'` 时，服务端在保存/发布校验中统计正文内引用原书原文（`blockquote` 引文块及从个人划线抽屉插入的原句节点）的累计有效字数，严格限制 **`≤ 1000` 字**（防借公开长评外泄受版权保护的书籍原文）；超限时阻断发布为 `public`，提示精简引文或改为 `members_only`；
  - **书评剧透章节联动折遮**：作者可填写可选字段 `max_spoiler_chapter_index`（涉及最高剧透章节序号）；在 `/reading/[slug]` 与书评页渲染时，若当前登录读者已报名且开启防剧透锁，凡满足 `max_spoiler_chapter_index > enrollment.last_chapter_index` 或 `has_spoiler_warning = 1` 的书评自动默认折遮，并提示“含第 N 章剧透，点击展开”。
- 无 WebSocket（D17）：气泡新增与回应立即乐观更新界面，页面切回聚焦时刷新当前章/篇的最新气泡列表。

## 5. 数据

本模块拥有 7 张核心业务表（原 5 张表 + V5.7 拆分出的气泡回应表与轻表态表）：

### 5.1 `margin_bubbles`（双轨共读气泡与私密划线表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `target_type` | TEXT | NOT NULL | `'work' \| 'work_chapter' \| 'book_chapter'`（覆盖多章原创作品 `04` `work_chapters`，防止跨章段落索引碰撞） |
| `target_id` | TEXT | NOT NULL | `works.id`、`work_chapters.id` 或 `reading_chapters.id` |
| `user_id` | TEXT | NOT NULL FK → `users.id ON DELETE RESTRICT` | 作者用户（对外接口剥离） |
| `author_id` | TEXT | NULLABLE FK → `authors.id ON DELETE SET NULL` | 选用的展示笔名（兼容隔离马甲） |
| `display_name` | TEXT | NOT NULL | 展示名称 |
| `quote_exact` | TEXT | NOT NULL | 规范化纯文本坐标系下的划线原句 |
| `quote_prefix` | TEXT | NOT NULL DEFAULT `''` | 前置上下文（≤ 24 字，已剥离 `<rt>`/`<sup>`/隐藏节点） |
| `quote_suffix` | TEXT | NOT NULL DEFAULT `''` | 后置上下文（≤ 24 字，已剥离 `<rt>`/`<sup>`/隐藏节点） |
| `paragraph_index` | INTEGER | NOT NULL DEFAULT 0 | 段落索引 |
| `char_offset_start` | INTEGER | NOT NULL DEFAULT 0 | 段内规范化纯文本起止偏移 |
| `char_offset_end` | INTEGER | NOT NULL DEFAULT 0 | 段内规范化纯文本结束偏移 |
| `note_text` | TEXT | NOT NULL DEFAULT `''` | 批注文字（空字符串代表纯划线） |
| `visibility` | TEXT | NOT NULL DEFAULT `'co_reading_shared'` | `'co_reading_shared' \| 'private_self'` |
| `replies_count` | INTEGER | NOT NULL DEFAULT 0 | 单层回应计数缓存（由 `margin_bubble_replies` 写事务原子维护） |
| `created_at` | TEXT | NOT NULL | 创建时间 |
| `updated_at` | TEXT | NOT NULL | 更新时间（用于主文编辑乐观锁校验） |

索引：`idx_bubbles_target (target_type, target_id, created_at ASC)`、`idx_bubbles_user (user_id, visibility)`。

### 5.1a `margin_bubble_replies`（共读气泡单层回应表，V5.7 拆表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `bubble_id` | TEXT | NOT NULL FK → `margin_bubbles.id ON DELETE CASCADE` | 所属气泡 |
| `user_id` | TEXT | NOT NULL FK → `users.id ON DELETE RESTRICT` | 回应用户（对外 DTO 剥离） |
| `author_id` | TEXT | NULLABLE FK → `authors.id ON DELETE SET NULL` | 选用笔名（兼容隔离马甲） |
| `display_name` | TEXT | NOT NULL | 展示名称 |
| `content_text` | TEXT | NOT NULL | 单层简短回应纯文本 |
| `created_at` | TEXT | NOT NULL | 回应时间 |

索引：`idx_bubble_replies_bubble (bubble_id, created_at ASC)`。无父回应字段，物理锁死单层结构并避免 JSON 并发覆盖。

### 5.1b `margin_bubble_reactions`（共读气泡轻表态表，V5.7 拆表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `bubble_id` | TEXT | NOT NULL FK → `margin_bubbles.id ON DELETE CASCADE` | 所属气泡 |
| `user_id` | TEXT | NOT NULL FK → `users.id` | 表态用户（对外 DTO 剥离） |
| `display_name` | TEXT | NOT NULL | 具名展示名称 |
| `kind` | TEXT | NOT NULL | `'clever'`（妙批）\| `'agree'`（同感） |
| `created_at` | TEXT | NOT NULL | 表态时间 |

唯一约束：`uniq_bubble_reaction (bubble_id, user_id, kind)`；索引：`idx_bubble_reactions_bubble (bubble_id, kind)`。

### 5.2 `reading_books`（共读书籍主表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `slug` | TEXT | UNIQUE NOT NULL | URL 标识 |
| `title` | TEXT | NOT NULL | 书名 |
| `book_author` | TEXT | NOT NULL | 原著者 |
| `intro_markdown` | TEXT | NOT NULL DEFAULT `''` | 领读导语与简介 |
| `schedule_weeks_json` | TEXT | NOT NULL DEFAULT `'[]'` | Zod: `Array<{ weekNumber, label, targetChapterIndex, dueAt? }>` |
| `status` | TEXT | NOT NULL DEFAULT `'recruiting'` | `'recruiting' \| 'active' \| 'concluded' \| 'taken_down'`（`taken_down` 为紧急版权撤书态） |
| `access_mode` | TEXT | NOT NULL DEFAULT `'enrolled_only'` | `'enrolled_only' \| 'concluded_members_readonly'`（结营只读仅放宽未报名成员，不短路已报名防剧透锁） |
| `copyright_basis` | TEXT | NOT NULL | 传播依据审计枚举：`'public_domain' \| 'licensed' \| 'club_internal_study'` |
| `copyright_note` | TEXT | NOT NULL DEFAULT `''` | 版权来源或授权备注说明 |
| `taken_down_at` | TEXT | NULLABLE | 触发 `taken_down` 紧急撤书的 UTC 时间 |
| `total_chapters` | INTEGER | NOT NULL DEFAULT 0 | 总章数 |
| `uploaded_by_id` | TEXT | NOT NULL FK → `users.id` | 上传管理员 |
| `created_at` | TEXT | NOT NULL | 创建时间 |

### 5.3 `reading_chapters`（共读书籍分章表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID（管理员重拆章时按映射原位保留，保障气泡与进度不孤立） |
| `book_id` | TEXT | NOT NULL FK → `reading_books.id` | 所属书籍 |
| `chapter_index` | INTEGER | NOT NULL | 章序（从 1 开始） |
| `title` | TEXT | NOT NULL | 章节标题 |
| `sanitized_html` | TEXT | NOT NULL | 消毒后单章 HTML |
| `word_count` | INTEGER | NOT NULL DEFAULT 0 | 字数 |

唯一约束：`uniq_book_chapter (book_id, chapter_index)`。

### 5.4 `reading_enrollments`（共读报名与进度表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `book_id` | TEXT | NOT NULL FK → `reading_books.id` | 书籍 |
| `user_id` | TEXT | NOT NULL FK → `users.id` | 成员 |
| `author_id` | TEXT | NULLABLE FK → `authors.id` | 选用展示笔名 |
| `last_chapter_index` | INTEGER | NOT NULL DEFAULT 1 | 最近读至章序 |
| `last_scroll_paragraph` | INTEGER | NOT NULL DEFAULT 0 | 段落续读位置（节流上报 + `sendBeacon` 兜底） |
| `completed_chapters_json` | TEXT | NOT NULL DEFAULT `'[]'` | Zod: `z.array(z.number().int())` |
| `spoiler_lock_enabled` | INTEGER | NOT NULL DEFAULT 1 | 防剧透章节锁（默认开启） |
| `enrolled_at` | TEXT | NOT NULL | 报名时间 |
| `updated_at` | TEXT | NOT NULL | 进度更新时间 |

唯一约束：`uniq_reading_enrollment (book_id, user_id)`。

### 5.5 `reading_essays`（共读长篇书评表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `book_id` | TEXT | NOT NULL FK → `reading_books.id` | 书籍 |
| `author_id` | TEXT | NOT NULL FK → `authors.id` | 作者笔名 |
| `title` | TEXT | NOT NULL | 书评标题 |
| `content_html` | TEXT | NOT NULL | 消毒后正文（`public` 态引用原书原文总字数上限 `≤ 1000` 字） |
| `content_doc_json` | TEXT | NOT NULL DEFAULT `'{}'` | Tiptap AST |
| `has_spoiler_warning` | INTEGER | NOT NULL DEFAULT 0 | 是否含剧透折叠声明 |
| `max_spoiler_chapter_index` | INTEGER | NULLABLE | 涉及最高剧透章节序号（与读者 `last_chapter_index` 自动联动折遮） |
| `likes_count` | INTEGER | NOT NULL DEFAULT 0 | 赞赏计数 |
| `visibility` | TEXT | NOT NULL DEFAULT `'public'` | `'public' \| 'members_only'` |
| `created_at` | TEXT | NOT NULL | 发布时间 |
| `updated_at` | TEXT | NOT NULL | 更新时间 |

## 6. 权限、缓存与 SEO

- **`/reading` 与 `/reading/[slug]`**：
  - 公开可见书目、简介与 `visibility = 'public'` 的长篇书评（书籍处于 `taken_down` 时整页下线拦截），走 `'use cache'` + `cacheTag('reading:' + slug)`，输出 `noindex, nofollow`（D05）；
  - **`/reading/[slug]` 上的「周度分章进度矩阵」严禁进入公共 `'use cache'`**：必须隔离为登录报名成员专属的客户端/动态私有组件（经 `<Suspense>` 私有边界或 `withPrivateNoStore()` 私有接口获取），彻底杜绝公共缓存向匿名访客泄露报名成员名单与个人阅读进度。
- **`/reading/[slug]/[chapter]`、`/api/private/reading/*`、`/api/private/bubbles/*`、`/api/private/media/books/[bookId]/[file]`（D51）**：
  - **紧急撤书短路拦截**：凡 `reading_books.status = 'taken_down'`，上述页面、API、私有插图路由与全站检索立即拒绝访问（页面返回撤书提示，API 与插图路由返回 `403`/`410`，`search_documents_fts` 无命中）；
  - **共读私有插图章节级进度锁鉴权（D51）**：共读私有媒体统一存储于 `powlshaw-media` 的 `private-media/books/<bookId>/<randomUuid>.<ext>` 并登记至 `01` `media_assets` 表（强制携带 **`media_assets.chapter_index`**）。逻辑路由 `/api/private/media/books/[bookId]/[file]` 依 `bookId` 与 `media_assets.chapter_index` 执行 O(1) 单书级报名校验与**章节级进度锁校验**——对已报名且开启防剧透锁的成员，若 `media_assets.chapter_index > enrollment.last_chapter_index` 直接返回 HTTP `403`；校验通过后方签发 `120s` R2 Presigned GET `307`（强制附带 `response-cache-control=private, no-store`）并叠加 `withPrivateNoStore()`，彻底封堵插图剧透；
  - 页面请求在首字节即由 `src/proxy.ts` 校验会话与报名资格：未登录或未报名（书籍处于 `enrolled_only` 时）直接内部 `NextResponse.rewrite('/_forbidden', { status: 403 })` 返回**真实 HTTP `403` 状态码**与纸墨 403 页（D26）；API 与私有插图路由未登录返回 `401`、未报名或超进度锁返回 `403`；
  - **结营只读与防剧透 SQL 门禁**：处于 `concluded_members_readonly` 时允许所有登录 `member`（含未报名成员）只读章节、加载对应书籍插图及命中全站检索，但**绝不短路已报名且开启防剧透锁的慢读成员**——服务端章节、气泡、插图与检索门禁统一执行 `((enrollment IS NULL AND book.access_mode = 'concluded_members_readonly') OR (enrollment IS NOT NULL AND (enrollment.spoiler_lock_enabled = 0 OR chapter_index <= enrollment.last_chapter_index)))`，且禁止非报名成员写入新气泡；
  - 全量由 `src/proxy.ts` 与 `withPrivateNoStore()` 强制注入私有响应头及 `X-Robots-Tag: noindex, nofollow, noarchive`。
- **单篇与共读气泡写入（`/api/private/work-state/[slug]`、`/api/private/bubbles/*`）**：仅登录 `member`（且通过该作品或书籍可见性/报名/未撤书校验）可读写，写接口统一接入 `01` `action_rate_limits` 限流，响应头经 `withPrivateNoStore()`。

## 7. 边界情况

1. **EPUB 目录结构异常、DRM 加密或单文件多章**：
   - 含 `META-INF/encryption.xml` 正文 DRM 加密的 EPUB 在预检即拦截报错，拒绝入库；
   - 单 XHTML 文件多章按 TOC `#fragment` 自动切分；当缺乏 NCX/NAV 目录时，按 spine 顺序自动生成「第 1 节、第 2 节…」供管理员在预览步手工重命名章节后再入库；
   - 含 URL 编码或相对路径的内嵌插图按章节目录归一解析后入库，无法定位的残缺图在预览步告警不中断全书拆章。
2. **TXT 编码混杂与无章标长文本**：自动识别 `GB18030` / `UTF-16` / `UTF-8` 编码；无规范章标时按 `4000–6000` 字自然段边界安全切分；管理员重拆章时原位保留 `reading_chapters.id` 映射，确保既有气泡与进度不断链。
3. **划线跨越多个 HTML 段落节点或包含注音/脚注**：前端划词器在创建气泡时将跨段选区限定或拆分为首段范围，并基于剥离 `<rt>`、`<sup>` 与隐藏元素的规范化纯文本坐标系计算偏移量；短句高频词重绑置信度不足时宁可归入文末「历史段落留批」也不强行误绑。
4. **成员退营、取消报名或紧急撤书**：成员退营时允许保留其既已发布的 `public` 长篇书评（受 `≤ 1000` 字原文引用上限约束），或由本人手动转私密；既有共享气泡可保留或转归个人 `private_self`。若书籍触发 `taken_down` 紧急版权撤书，所有正文、插图、FTS 索引与关联书评同步阻断不可访问。
5. **弱网/切后台丢进度**：`last_scroll_paragraph` 常规滚动走 `3–5s` 节流，页面切后台或关闭时通过 `navigator.sendBeacon` 补发，失败时暂存 `localStorage` 待下次联网聚焦补传。

## 8. 验收标准

- [ ] 未登录访客访问公开单篇作品页时，DOM 中不渲染气泡开关且无气泡接口网络请求；登录成员开启开关后可见点状下划线且正文无换行重排；含 `<rt>` 注音或 `<sup>` 脚注的段落划线偏移准确，短句高频词在改稿歧义时安全降级至文末「历史段落留批」而不误绑。
- [ ] 在全屏宽自定义 CSS 作品、`< 640px` 移动端与 `640–1279px` 平板端验证响应式退化：平板端退化为两栏（左栏抽屉），移动端退化为单栏 + 底部上拉抽屉与句末上标 `(3)`；移动端通过防抖 `selectionchange` 浮条（避让系统原生菜单）正常创建气泡，且滚动进度节流 + `sendBeacon` 切后台上报生效。
- [ ] 上传 `.epub`（含单文件 TOC `#fragment`、URL 编码插图路径）与 `GB18030` `.txt` 后，管理端可通过 `GET /api/desk/uploads/[jobId]` 观察流式拆章与并发转存进度；验证含 `META-INF/encryption.xml` 的 DRM 加密 EPUB 被明确拦截；确认 `staging` 原包已删除、插图落库 `private-media/books/<bookId>/<randomUuid>.<ext>` 并携带 `media_assets.chapter_index`、重拆章后既有 `reading_chapters.id` 与气泡完好无损。
- [ ] 从**章节页面（`/reading/[slug]/1`）、章节内嵌插图（`/api/private/media/books/[bookId]/[file]`）、全站检索（`/api/search`）与书目页进度矩阵**四个入口同步验证：① 未登录访客访问 `/reading/[slug]` 公共缓存 HTML 中绝对不含任何成员名单或进度矩阵数据；② 未报名账号在 `enrolled_only` 态分别收到真 HTTP `403`、HTTP `403` 与零章节命中；③ 切换为 `concluded_members_readonly` 态后，未报名登录成员可只读章节与检索且不可写气泡，**但已报名且读至第 3 章、开启防剧透锁的慢读成员仍被锁定在第 3 章（第 4 章正文、第 4 章插图 URL、第 4 章他人气泡与全站检索均返回 `403` 或过滤，左栏目录树隐藏第 4 章起气泡密度墨点）**；④ 允许访问的插图签发 `120s` 预签名 `307`（附 `response-cache-control=private, no-store`）且携带 `private, no-store` 与 `noindex, nofollow, noarchive`；⑤ 管理员触发 `taken_down` 紧急撤书后，正文、插图、FTS 检索与关联书评全部即刻阻断。
- [ ] 在长评编辑器中筛选并一键插入自己在第 2 章留下的划线笔记，成功生成带章节标题出处的引文块；`public` 书评引用原书原文超过 `1000` 字时被服务端阻断；设置 `max_spoiler_chapter_index = 5` 的书评对读至第 3 章且开锁的成员自动折遮；并发提交气泡回应与轻表态写入独立关系表无覆盖丢失，收到 `bubble_replied` 站内通知，高频提交触发 `action_rate_limits` 限流。

## 9. 相对 V4 的变更

1. **落实版权与隔离口径（D07、D12）**：坚持管理员上传拆章与单章鉴权隔离原则，细化原包处理后即删与插图走私有媒体流契约；重申两轨气泡均仅登录成员可见。
2. **补全表主键与孤立字段**：`reading_enrollments` 补足 ULID 主键，增加 `author_id` 与 `enrolled_at`；`margin_bubbles` 明确对外接口剥离 `userId` 防马甲关联泄露；`reading_essays` 补充 AST 与更新时间。
3. **明确重绑定算法阈值与长评流打通**：明确 W3C 选择器偏移重绑的上下文匹配阈值（`0.7` / `0.85`）及整句删除后的文末归档去向。
4. **站内通知与刷新（D10、D17）**：新增 `bubble_replied` 触发，明确焦点刷新策略。
5. **SEO 一致性（D05）**：`/reading` 与书籍主页公开可读但明确 `noindex`，章节页强制 `noindex, nofollow, noarchive`。
6. **V5.6 修订要点（D51、D53）**：① 共读私有媒体存储键升级为 `private-media/books/<bookId>/<randomUuid>.<ext>`（V5.10.1 统一为 UUIDv4/nanoid；逻辑路由 `/api/private/media/books/[bookId]/[file]`）并登记至 `01` `media_assets` 表，实现 O(1) 单书级报名与进度锁鉴权（D51）；② 重构 `.epub` 拆章入库管线以适配 Vercel Serverless——弃用 `jszip` 改用流式解压（`fflate`/`yauzl`）+ 并发上限 4–6 的 R2 图片转存池 + `GET /api/desk/uploads/[jobId]` 分段可恢复轮询（依托 `upload_jobs.progress_json` 与租约重试〔V5.10.1 提至 `330s`〕），`search_documents_fts` 与章节入库解耦为独立异步批次，默认上限调为 `25 MB`（`50 MB` 需 Vercel Pro + `maxDuration = 300`，D53）；③ 移动端气泡划线改用标准 `selectionchange` 浮条触发，气泡写入统一接入 `01` `action_rate_limits`。

### 相对 V5.6 的变更（V5.7 修订要点）

1. **共读插图章节级进度锁对齐（P0-1）**：明确 `/api/private/media/books/[bookId]/[file]` 依赖 `01` `media_assets.chapter_index` 列，在签发 `120s` R2 预签名 `307`（强制附带 `response-cache-control=private, no-store`）前执行章节级进度锁校验，彻底封堵插图直链剧透。
2. **修复防剧透 SQL 结营短路漏洞并封堵四大泄漏口（P0-2）**：
   - 将防剧透 SQL 门禁修正为 `((enrollment IS NULL AND book.access_mode = 'concluded_members_readonly') OR (enrollment IS NOT NULL AND (enrollment.spoiler_lock_enabled = 0 OR chapter_index <= enrollment.last_chapter_index)))`，确保结营只读态仅放宽未报名成员，绝不短路已报名且开启防剧透锁的慢读成员；
   - 将 `/reading/[slug]` 的「周度分章进度矩阵」严格隔离为登录报名成员专属的客户端/动态私有组件（绝不进入公共 `'use cache'`），防止公共缓存泄露成员名单；
   - 开启防剧透锁时，左栏目录树隐藏未读章节的气泡密度墨点；
   - 对 `public` 公开长评（`reading_essays`）设置引用原书原文总字数上限（`≤ 1000` 字）防版权外泄，并新增可空字段 `max_spoiler_chapter_index` 与读者进度自动联动折遮。
3. **拆章脏数据容错、纯文本坐标系、版权撤书与并发拆表（P1-1）**：
   - 补齐 EPUB 单文件 TOC `#fragment` 切分、拦截 `META-INF/encryption.xml` DRM 加密书、插图 URL 解码与相对路径归一，以及 TXT `GB18030/UTF-16/UTF-8` 自动探测、确定性分章正则、无章标安全切分与管理员重拆章保留既有 `reading_chapters.id` 映射；
   - 明确气泡锚点规范化纯文本坐标系（剥离 `<rt>`、`<sup>` 与隐藏元素），为短句高频词增设上下文置信度与防误绑机制；
   - `reading_books` 新增 `copyright_basis` 审计字段、`copyright_note` 与 `taken_down` 紧急版权撤书态（一键阻断正文、私有插图、FTS 检索与关联书评）；
   - 将 `margin_bubbles` 的回复与轻表态拆分为独立关系表 `margin_bubble_replies` 与 `margin_bubble_reactions`（对齐 `06` V5.6 并发安全理念），并补齐 `< 640px` 移动端与 `640–1279px` 平板端退化规则、`selectionchange` 防抖与系统菜单避让、`last_scroll_paragraph` 节流与 `navigator.sendBeacon` 离线兜底。

### 相对 V5.7 的变更（V5.8 修订要点）

1. **三栏 `rem` 解耦防溢出与沉浸顶栏同步（P0-1、P0-2、P1-1，D35、D45、D57）**：研读工作台侧轨改为固定 `13.5rem / 15.5rem`、中栏 `clamp(32em, 40em, 720px)` 确保 `1280px` 下 `[A+] 21px` 零溢出；顶栏对齐 `pointer: coarse/fine`（`44px/34px`）与 `< 640px` 移动端 `48px` 单栏沉浸报头，清除残留 `28px` 旧表述；便笺字号锁定 `max(12.5px, 0.8em)` 下限。

### 相对 V5.8 的变更（V5.9 修订要点）

1. **东亚植物压叶特写题饰、3+9 书目骨架与研读台开本对齐（D58、D61、D62、D64）**：`/reading` 页眉 `AST-10` 升级为东亚植物标本压叶局部特写题饰（桌面/平板 `3 --lh`、移动端 `2 --lh`）并启用 `3 + 9` 非对称季刊骨架与三级线制；`/reading/[slug]/[chapter]` 研读台对齐文库本天头/地脚/自适应书口留白与 `media_assets.is_bright` 插图夜间精准柔化。
