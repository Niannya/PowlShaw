# 04 作品模型、上传入口、8+2 装帧预设、自由 CSS 沙盒与单篇阅读页（V6.0.0）

> 阶段：P2 ｜ 依赖：01、02、03 ｜ 关联决策：D05、D11–D13、D15、D17、D20、D22、D26、D31、D32、D34、D35、D40、D41、D45–D49、D51、D53、D57、D59–D61、D64
> 状态：draft (2026-12-04) ｜ 取代：`v5/04-works-studio.md`（V6 变动见 `CHANGELOG-v6.0.0.md`）

## 1. 目标与范围

本模块规范破晓原创作品的数据实体（含单篇与多章长篇）、写作者书桌排版编辑器（含 `.docx`/`.md` 导入与双层自动保存暂存草稿）、8 套预设装帧与多模态阅览室、PostCSS 自由 CSS 安全沙盒、单篇阅读页控制条、修订快照回滚以及文末常规互动区。

**不在本模块范围**：活动首次交稿时间戳锁定与活动规则凭证卡归 `05`；单篇页边共读气泡交互与数据归 `07`；动态 OG 图渲染实现归 `09`。

## 2. 使用场景

1. 作为受邀作者，我要拖入写好的 `.docx` 文档自动保留格式、内嵌插图与脚注旁注，并实时预览套用预设模板。
2. 作为创作者，我要编写自定义 CSS 创作终端、怪谈或海报式单篇版式，同时确信不会弄坏站点导航或被脚本注入。
3. 作为夜读或对强对比特效不适的读者，我要一键点击顶栏「切换标准纸本视图」，立即回退到清润和纸或灯下墨纸标准书页。
4. 作为编辑有误的作者，我要查看历次修改快照差异并一键回滚到前一版本；若发布后修正错字，文末自动更新修订日期戳。
5. 作为读者，我要在文末赞赏、点亮「想读/在读/已读」并打上标签写短评，同步收录进自己的个人书房档案墙。

## 3. 界面

### 3.1 写作者书桌编辑器（`/desk/editor` 与 `/desk/editor/[id]`）

- 顶部工具栏：返回书桌、笔名署名选择（支持联合署名排序）、作品结构模式切换（单篇 `'single'` / 多章长篇 `'multi_chapter'`，D53）、所属活动/赛道挂载（若目标为 `05` 阵营 BP 对决轮次，自动匹配选手所属小对战组或供主教练暗牌选定突袭组别，并实时预览锁定的必写 Tag 凭证卡，D30）、发布状态与可见性设置（含收录开关 `allow_robots_index`）、色彩策略选择（`follow_site` / `light_only` / `custom_only`）、自动暂存状态提示（「已暂存草稿 · 不影响线上正文」）与「保存草稿 / 发布更新」按钮（D53）。
- 主工作区（可切换「单栏禅定写作」与「左编右览」双栏模式；`multi_chapter` 模式下左侧可展开章节目录栏，支持新增/重命名/拖拽排序与单章独立编辑保存，D53）：
  - 左侧：Tiptap 富文本编辑区（工具栏图标统一经 `02` `<Icon />` 方头尖角组件封装，D60；支持 `/` 斜杠命令插入 6 种实验块、**段落与行内选区「标记外文语境 `[En]`」按钮**〔写入 `lang="en"` 使外文题记与对白脱离 `PS-CJK-Punct` 恢复 `Newsreader` 原生标点，D34〕、居中诗行/对齐采用安全语义类 `.ps-align-center` 等而非内联 `style`、`.docx`/`.md` 拖拽导入、正文图片上传及选中图片浮栏设置**「夜间降亮策略（自动跟随 `is_bright` / 强制降亮 `data-dim` / 豁免 `data-no-dim`）」与「线稿纸色化 `data-paperize`」**〔D61〕、伴读曲目与题记设置）。首次脱离草稿成功交稿至活动时，发布回执卡触发单次 `320ms` 朱砂飞鸟圆印盖印仪式（按提交 ID 记入 `localStorage` 不重播，D41）；误发撤稿等危险操作统一采用 `--ink-primary` 主墨 `[ ✕ 撤回草稿 ]` 二次确认按钮（D59）。
  - 右侧抽屉标签：`[装帧模板]`（8 套预设 + 字体/版心/`indentMode` 互斥分段模式/`❧ · ⁂ · 〇〇〇` 三款内联 SVG 尾花可视化面板，D60、D64）、`[自由 CSS]`（代码编辑器 + 实时沙盒校验告警面板）、`[旁注与附件]`（管理 PDF/组图原件、关联宇宙设置）、`[历史快照]`（版本 Diff 与回滚，长篇支持按单章独立查看与回滚）。

### 3.2 单篇作品空间（`/works/[slug]` 与多章路由 `/works/[slug]/[chapterSlug]`）

- **沉浸阅读壳层与护眼控制眉栏（`.ps-system-ui`，`z-index: 102`，位于 `.work-skin-canvas` 外部上方，对齐 `02 §R6` `(book)` 路由组规约，D45、D57）**：
  - **桌面与平板端（`≥ 640px`）**：按输入精度分流顶部 `.ps-system-ui` 阅读眉栏高度——键鼠桌面 `pointer: fine` 为 **`34px` 阅读眉栏 + `64px` 主报头（`98px`）**，触控平板 `pointer: coarse`（含 iPad）为 **`44px` 阅读眉栏 + `64px` 主报头（`108px`）**：
    - 左侧：`[← 返回]` 与篇名微标（多章长篇附 `[目录]` 抽屉开关，读取 `works.toc_json` 快速跳转各章）；
    - 右侧：次操作链 `[标准纸本]`、`[共读气泡]`（仅登录 `member` 渲染，D12）、`[A-/A+]`、`[昼/夜]`。若整站处于夜间而本篇声明 `light_only`，控制条附带轻量提示「作者设为仅日间配色 · 可切换标准纸本视图」；底沿紧贴 `1px --ws-accent` 阅读进度线。
  - **移动端（`< 640px`）**：首屏直接合并为 **`48px` 单栏 `.ps-system-ui` 沉浸报头**（`[← 返回]` · 单行截断篇名 · `[标准纸本]` · `[⋯ 工具与导航抽屉]`，底沿紧贴 `1px --ws-accent` 进度线；多章目录、共读气泡、`[A-/A+]`、昼/夜与全站频道入口统一收进 `[⋯]` 底部抽屉，所有热区 `≥ 44×44px`）。
  - **向下滚动超过一屏（`100vh`）后的收起与防篡改逃生规则**（纯 `transform` 零文档流变动、零 CLS）：键鼠桌面端收起 `64px` 主报头并常驻 **`34px` `.ps-system-ui` 阅读眉栏**（保障 `[标准纸本]` 防篡改逃生钮始终置顶可点）；移动与触控平板端整组平滑上收仅留顶端 `1px` 进度线及底边安全区上方的 **`.ps-system-ui` `[标准纸本]` 常驻逃生角标**，**彻底废除“轻触顶端热区恢复”**（防 iOS Safari 状态栏回顶冲突），改由**向上回滑 `≥ 48px`、轻触底边安全区、便笺/弹层展开或键盘聚焦**立即完整展开。
- **作品画布（`.work-skin-canvas`）、开本留白、错落扉页头与外挂坐标覆盖层（D64）**：外层 `--bg-washi-frame`（叠 `--washi-grain-opacity` 预烘无缝 AVIF 纸纹，D42、D61）托起零纹理装帧书页；书页内部遵循文库本开本尺度（桌面/平板天头 `3 --lh`〔约 `98px`〕、地脚 `4 --lh`；单栏态与 `≥ 1440px` 宽屏书口左右内边距 `4rem`〔`64px`〕，`1280px–1439px` 三栏同时展开时自适应收至 `1.5rem`〔`24px`〕并钳制书页外盒宽 `≤ 720px` 保 `[A+] 21px` 零溢出，移动端天头 `1.5 --lh`、地脚 `2.5 --lh`、左右 `1.25rem`）。天头之下采用 **`02` `BookTitleBlock` 左对齐错落扉页头**（小号归属眉题 → `33px–41.5px` 源流明体主标题 → 可选左缩进 `2em` 霞鹜文楷无剧透导语 → 细线署名/净字数/首发年月行 → 活动规则或必写 BP Tag 收束为 `1px` 上下双横线「馆藏编目签」，再空 `2 --lh` 起排正文首段）；正文区域按所选预设或自由 CSS 渲染；**页边共读气泡（`07`）与 `ancient_sidenotes` 作者原注走廊挂载于 `.work-skin-canvas` 同级坐标覆盖层（位于 `overflow: clip; contain: layout paint;` 边界之外）**，彻底消除气泡与便笺被画布裁切的风险；多章作品正文底部附「上一章 / 目录 / 下一章」细线导航条（D53）；文末右下角显示朱砂虚线修订戳 `'YY/MM/DD UPDATE`（有发布后实质修订时）；左下角默认收起 `1 --lh`（约 `32px`）「伴读微盒」（点击仅展示作者填写的曲名与一句歌词题记，不加载外部音频，D20）。
- **文末常规社交互动区**（位于作品正文与作者后记之后，由 `1px` 双横线隔开）：
  - 第一行：左侧 `[ 赞赏印记 (计数) ]`；右侧豆瓣×Bangumi 三态索引签（`IndexTab`，D40）`[想读] [在读] [已读]`，点击弹出轻量抽屉可选高频标签 `+1`、自建短标签与百字短评。
  - 第二区：若关联活动，顶部附一行导流链接至对应评议板块；下方为常规读者评论流（单层回复、可选 `/heimu` 防剧透），底部文末奥付缀 `32px` 朱砂飞鸟圆印（`<BrandMark variant="vermilion" />`，D38）。

## 4. 交互与业务规则

### R1 8 套去拟物化预设装帧、2 套多模态阅览室与 6 种斜杠实验块（D31、D35）

- **预设装帧（`layout_preset`，全量对齐当代季刊北极星与 `40em` 尺度）**：
  1. `classic_book`（默认，`--measure-book: clamp(32em, 40em, 720px)`〔默认 `17px` 下固定 `680px`，`< 640px` 移动端行距自动切换为 `--lh-mobile: 1.78em`〕标准版心，默认启用 `'cjk_indent'`「首行缩进 `2em` + 段间距 `0`」还原铅印小说绵密书页灰度，D64）；
  2. `ancient_sidenotes`（正文 `clamp(32em, 40em, 720px)` + 右侧固定 `--col-aside: 15.5rem [248px]` `LXGW WenKai Screen` / `Newsreader Italic` 作者原注走廊，原注字号受 `max(12.5px, 0.8em)` 下限保护，挂载于 `.work-skin-canvas` 同级坐标覆盖层防裁切且 `[A+]` 放至 `21px` 零水平溢出，D57）；
  3. `quiet_poetry`（`32em` 窄诗栏，支持切换 `writing-mode: vertical-rl` 竖排、按 `1em` 字宽严格对齐的 `20×20` 400 字低不透明度松烟细线方格稿纸与 `<ruby>` 注音）；
  4. `dossier_archive`（**现代馆藏卷宗体**，严禁泛黄做旧污渍滤镜，通过覆盖 `--ws-*` 呈现昼夜双态平涂素笺底 `--bg-subtle` 与 `1px` 等宽制表编目表头）；
  5. `typewriter_mono`（全篇 `JetBrains Mono` 单字号机械原稿，版心 `40em`）；
  6. `red_hash_manuscript`（现代纯排印手稿，仅保留朱砂 `--accent-vermilion-ink` `#` 章节前导符与 `1px` 细线题记框，移除预设层写死的哥特 `†` 装饰符）；
  7. `stage_script`（左 `6em` 右对齐角色名 + 右侧台词与霞鹜文楷舞台提示）；
  8. `parallel_columns`（双栏各 `32em`–`36em`，配合 `work_relations` 实现逐段水平锁步对照，归 `05` 交互联动）。
- **多模态阅览室**：`pdf_spread`（历史或定制排版 `.pdf` 嵌入双页仿真阅读器，**强制使用禁用 JavaScript 脚本执行、关闭 `isEvalSupported` 且屏蔽恶意 PDF Action〔如 `/JS`、`/JavaScript`、`/Launch`、`/OpenAction` 自动脚本触发〕的 `pdf.js` 沙盒渲染**）与 `long_gallery`（图像实验稿无缝长图流）。
- **可视化排印参数、缩进与段距互斥律及引文规范（`typography_config_json`，D60、D64）**：
  - 字体选项严格限定于 `00-master.md` §3.2 所列 5 款自托管 WebFont；
  - **二选一互斥分段律（`indentMode`）**：严禁首行缩进与段间空行同时叠加割裂中文书页块面——`'cjk_indent'`（全站默认）强制 `text-indent: 2em; margin-block: 0;`；`'modern_block'`（适配随笔/译文/西文）强制 `text-indent: 0; margin-block-end: var(--lh);`；章节副标题（`h2`/`h3`）与 `<Fleuron />` 尾花（`'ivy' [❧] | 'asterism' [⁂] | 'triple_zero' [〇〇〇]` 三款 `0.8em` 内联 SVG）上下间距严格对齐整倍行高（上 `2 --lh` / 下 `1 --lh`）；
  - **东亚引文块（`blockquote`）**：废除博客式左侧粗灰竖条，统一采用整块左缩进 `2em`（窄屏 `1.5em`）+ `--font-marginalia` 霞鹜文楷（西文落入 `Newsreader Italic`）+ 上下各留白 `1 --lh`。
- **6 种斜杠实验块**：
  - `/sidenote`：行内注脚锚点联动右廊（窄屏折叠展开）作者原注；
  - `/heimu`：行内黑幕遮盖条（默认底色与字色同为 `var(--ink-primary)`，显影态 `120ms` 底转 `var(--bg-subtle)`，对齐 `02 §R1.4`，D59），支持鼠标悬停、触控点击及键盘 `Tab` 聚焦 + `Enter`/`Space` 显影；
  - `/fold`：原生 `<details>`/`<summary>` 可折叠机密/后记盒；
  - `/archive-card`：剪报/病历/借阅卡/终端线框容器；
  - `/chat`：电报/BBS/双人通讯流；
  - `/typo-art`：雨落竖排/漂浮/环形诗行固定安全类名排版块。

### R2 `.docx` 与 `.md` 幂等导入、媒体鉴权矩阵及可撤回生命周期（D46、D51）

- 编辑器拖拽上传 `.docx`、上传正文插图、上传 `pdf_spread` PDF 与 `long_gallery` 组图统一走 `01` R4 的 **`powlshaw-staging` 预签名 `PUT` + `upload_jobs` 事务外幂等状态机**（规避 Vercel 函数 `4.5 MB` 请求体上限，限制 ZIP 解压膨胀比防炸弹，全部解析消毒与正式落盘置于短写事务之外）。
- **严格文件类型与隐私清洗（D51）**：
  - 全部正式落盘至 `powlshaw-media` 的图片、PDF 与附件**统一登记至 `01` `media_assets` 表**（记录所属 `work_id`、SHA-256、MIME、字节数与引用状态）；
  - **严格禁止上传 `image/svg+xml`**（阻断 SVG 内嵌脚本与外部实体 XSS 攻击面）；
  - 所有位图（JPEG / PNG / WebP / AVIF）在服务端解码重编码并**强制剥离全部 EXIF / GPS / 拍摄设备元数据**后方可写入 `powlshaw-media`。
- 服务端采用 `mammoth`（结合 OOXML 脚注提取）解析 `.docx`：保留粗斜体、居中诗行（输出 `.ps-align-center` 安全语义类）、分割线与表格；Word 脚注与尾注转为 `sidenotes_json`。
- 文中 `word/media/*` 嵌入图片或编辑器手动上传图片经校验（同步由 `sharp` 计算亮度写入 `01` `media_assets.is_bright`，保存/消毒正文 HTML 时对 `is_bright = 1` 的图片自动补标 `data-bright` 驱动夜间精准柔化，D61）后存入正式私有桶 `powlshaw-media` 的 `work-media/<workId>/<randomUuid>.<ext>` 不可变键（使用纯随机 UUIDv4/nanoid 替代 ULID 封堵盲审时间戳侧信道），正文 `content_html`、章节 `work_chapters.content_html` 与历史 `work_revisions.snapshot_html` 统一持久化稳定逻辑路由 `/api/media/works/[workRef]/[file]`（以**不可变 `works.slug`** 作为唯一对外 `[workRef]`；作品一旦发布或交稿封存 `slug` 不可变更，未揭面与封存态严禁暴露或按 `workId` 查询；绝不硬编码底层桶域名），并实施**细化鉴权矩阵（D51）**：
  - 该路由响应自身不进公共 CDN 缓存，每次实时执行权威可见性查询后按状态分流；**凡非公开/草稿/内部媒体（`visibility IN ('members_only', 'draft', 'pending_review', 'submitted_sealed')`），签发 R2 Presigned GET 时均强制附带 `response-cache-control=private, no-store`；草稿副本 `work_drafts` 新上传插图在 `media_assets.scope` 中记为 `'draft_only'`（仅作者与管理员可读，草稿合并时原子翻转为 `'published'`），`response-cache-control=private, no-store` 签名响应头**，防止浏览器或代理缓存私密媒体：
    1. `visibility = 'published'`：全网公开放行，签发有效期 **`120s`** 的 R2 Presigned GET `307`；
    2. `visibility = 'members_only'`：校验有效登录成员会话（`session` 有效且 `users.is_active = 1`），通过后附 `withPrivateNoStore()` 与 `response-cache-control=private, no-store` 返回 `120s` `307`，未登录返回 `401`、停用账号返回 `403`；
    3. `visibility IN ('draft', 'pending_review')`：**严格校验 `session.user_id` 属于该作品 `work_authors -> authors.claimed_by_user_id` 关联用户或 `admin`**，通过后附 `withPrivateNoStore()` 与 `response-cache-control=private, no-store` 返回 `120s` `307`，未登录返回 `401`，其他普通成员一律返回 `403`（杜绝越权窥探他人未发布草稿插图）；
    4. `visibility = 'submitted_sealed'`（活动 `blind_release_mode = 'at_deadline'` 已交待统一公开态）：**严格仅放行该作品关联作者（`work_authors -> authors.claimed_by_user_id`）与非参赛 `admin`（遵循 `05` 利益冲突锁，参赛管理员同样阻断）**，通过后附 `withPrivateNoStore()` 与 `response-cache-control=private, no-store` 返回 `120s` `307`，未登录返回 `401`，其他普通成员与参赛管理员一律返回 `403`。
  - 作品在公开与 `members_only` 间切换（D22）时，媒体访问控制 **0 秒立即切换**，无需改写历史修订快照 HTML。
- **草稿删除与孤立媒体回收（D51，对齐 `01`）**：作者物理删除 `visibility = 'draft'` 未发布草稿时（严禁在业务请求中直删 R2 对象），在同一短事务内原子将独占关联媒体降级为 `media_assets.status = 'staged'`，交由 `01` `POST /api/internal/cleanup-expired` 经 **7 天宽限期**与当日备份门闩后批量回收 R2 对象，并同事务清理该草稿关联的 `work_marks` 与 `search_documents`（`'submitted_sealed'`、`'pending_review'` 与已发布作品严禁作者物理删除）。

### R3 PostCSS 自由 CSS 无感 `ws-` 沙盒与昼夜协同（D11、D47）

保存作品时服务端同步执行编译管线（单篇 `raw_custom_css` 上限 `64 KB`，编译耗时目标 `< 15ms`）：
1. **语法解析**：使用 `PostCSS` + `postcss-safe-parser` 解析；存在严重未闭合结构则提示错误并拒存。
2. **HTML 与 CSS 双向无感 `ws-` 命名空间隔离（物理隔绝全局 Tailwind 类名逃逸，兼容 AO3 粘贴）**：
   - 作者在编辑器 HTML 与自由 CSS 中可按自然习惯书写普通类名/ID（如 `<div class="letter-box">` 与 `.letter-box { ... }`，直接兼容粘贴 AO3 Workskin）；
   - 保存时服务端白名单消毒器与 PostCSS 选择器 AST 遍历所有类名与 ID：内置斜杠实验块与安全对齐语义类保留受控前缀 `ps-block-*` / `ps-align-*`，其余作者自定义 `class` / `id` 令牌若未以 `ws-` 开头，**在 HTML 与编译 CSS 选择器（含 `#id`、`.class` 与精确 `[class~="..."]`）两侧双向同步重写为 `ws-<token>`**。由此即使作者在 HTML 中写 `<div class="fixed inset-0 z-50 bg-black">`，落库后自动变为 `class="ws-fixed ws-inset-0 ws-z-50 ws-bg-black"`，彻底与全局 Tailwind v4 工具类物理绝缘，绝无遮死顶部逃生栏的可能。
   - **禁止通配属性选择器与 `ps-` 前缀逃逸**：PostCSS 选择器 AST 严禁针对 `class` 或 `id` 使用通配/子串属性选择器（`*=`、`^=`、`$=`，如 `[class*="ps-"]`、`[id^="ws-"]`），同时**禁止任何作者选择器匹配或指向 `ps-` 前缀**（防止覆盖系统阅读眉栏、实验块或安全对齐类），并禁止宽泛标签选择器（如 `*`、`span`、`mark`、`del`、`button`）覆盖 `/heimu` 黑幕显影交互（`.ps-block-heimu`）或共读划词覆盖层样式（编译管线自动对 `.ps-block-heimu` 附加 `:not(.ps-block-heimu, .ps-block-heimu *)` 保护或由宿主级联层兜底），命中违规即剥离并给出具体行号警告。
3. **宿主层叠锁、构建期作用域化输出与页边覆盖层外挂防裁切**：
   - 外层宿主 `.work-skin-canvas` 固定声明 `position: relative; isolation: isolate; z-index: 0; background-color: var(--ws-paper); overflow: clip; contain: layout paint;`——依靠 `isolation: isolate; z-index: 0` 将整个作品画布锁死在低于顶部阅读眉栏（`z-index: 102`）的独立层叠上下文中，并显式绘制 `background-color: var(--ws-paper)` 实底以确保正文线稿插图开启 `data-paperize` 纸色化（昼 `multiply` / 夜 `invert + screen`）时在独立层叠上下文内正确混合（D61）；
   - **页边共读气泡（`07`）与 `ancient_sidenotes` 作者原注走廊挂载于 `.work-skin-canvas` 同级坐标覆盖层（位于 `overflow: clip; contain: layout paint;` 边界之外）**，通过正文段落锚点坐标对齐渲染，彻底消除气泡与原注便笺被作品画布裁切的问题；
   - **废除失效的 `@supports not (selector(:scope))`**：PostCSS 构建期直接通过选择器 AST 输出**确定性作用域化选择器**（将顶层 `:root` / `html` / `body` 重写为 `.work-skin-canvas`，其余每条选择器自动前置 `.work-skin-canvas `，实现 100% 跨浏览器零歧义一致且无双重匹配；若按需开启原生 `@scope` 渐进增强，降级分支必须使用合法的 `@supports not at-rule(@scope)`）：
     ```css
     /* 默认推荐：PostCSS 构建期直接输出作用域化选择器（零浏览器特性探测歧义） */
     .work-skin-canvas .ws-letter-box { /* ... */ }
     /* 若启用 @scope 渐进增强，降级分支仅允许合法语法：
        @scope (.work-skin-canvas) { ... }
        @supports not at-rule(@scope) { .work-skin-canvas .ws-letter-box { ... } } */
     ```
4. **HTML 消毒与属性约束（含外文 `lang` 白名单、插图暗色/纸色化 `data-*` 明文白名单与语义对齐类，D34、D61）**：允许语义标签、映射后的 `ws-*` / `ps-block-*` 与 Tiptap 安全语义对齐类（如 `.ps-align-center`、`.ps-align-right`、`.ps-align-justify`，用于居中诗行与排版对齐），在 `p`、`blockquote`、`span`、`q` 上显式放行合法 **`lang` 属性**（校验 BCP-47 正则 `/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/`）；**`data-*` 属性实行明文白名单放行**，仅允许 `data-ps-block`、`data-ps-sidenote-id`、`data-ps-align`、`data-ps-heimu`、`data-ps-fold-state`、`data-ps-paragraph-index`、`data-ps-lang` 以及 **`<img>` 上的 `data-bright`、`data-dim`、`data-no-dim`、`data-paperize`**（其余任意未列出的 `data-*` 一律剥离）；**严禁保留任何内联 `style` 属性**。
5. **硬拦截、防 GPU DoS、动画隔离、减动冻结与全量 `url()` 严格白名单（发现违规即剥离并在编辑器列出具体行号警告）**：
   - **明文封禁 At-Rule**：禁止 `@import`、`@font-face`、`@charset`、`@namespace`、`@property`、`@layer`、**`@page`、`@media`、`@counter-style`、`@view-transition`**（`@media (prefers-reduced-motion: reduce)` 仅由服务端编译管线自动附加，禁止作者手写 `@media` 绕过护眼或打印契约）；
   - 将 `@keyframes <name>` 及其 `animation` / `animation-name` 引用统一自动加作品级前缀 `ws-<workId>-<name>`，防覆盖全局过渡动画；并在编译产物末尾自动附加 `@media (prefers-reduced-motion: reduce)` 护眼兜底块，**在系统开启减少动画偏好时冻结所有作者自定义 `@keyframes` 动画**（`animation: none !important; transition: none !important;`）；
   - 禁止 `expression()`、`behavior`、`-moz-binding`；
   - **防 GPU DoS 渲染限流**：限制极端滤镜与多层阴影——`filter: blur(...)` 半径上限钳制为 `12px`（超限剥离告警）；禁用或严格限流 `backdrop-filter`（单声明模糊半径上限 `8px` 且单篇最多 `2` 处，其余剥离）；`box-shadow` 与 `text-shadow` 单声明最多允许 `2` 层叠加且单层模糊半径 `<= 24px`，防止低端设备与移动端 GPU 过载掉帧；
   - **全量属性 `url(...)` 严格白名单**：AST 扫描器**全量遍历所有 CSS 声明属性值**（覆盖 `background`、`mask`、`clip-path`、`cursor`、`content`、`list-style-image` 及自定义属性 `--*` 等任意属性）中的 `url(...)` 引用；允许纯 CSS 渐变函数，所有 `url(...)` **仅放行本篇名下已提交的逻辑媒体路径 `/api/media/works/<thisWorkSlug>/<filename>`**，其余一切外部 URL、跨篇/站内相对路径（如 `/api/...`）及 `data:` URI 一律剥离告警；
   - 将 `position: fixed` 自动降级重写为 **`position: sticky`（受限画布内）或 `position: relative`**（越界 `position: sticky` 同步降级为 `position: relative`）；将画布内 `z-index` 钳制于 `[-1, 20]`，禁止对 `.work-skin-canvas` 设 `pointer-events: none`。
6. **昼夜色彩契约校验与标准纸本视图持久化（D11）**：
   - AST 遍历颜色属性，若检测到硬编码色值（非 `var(--ws-*)`、`currentColor`、`transparent`）且当前 `color_scheme_policy === 'follow_site'`，编辑器提示作者改用 `--ws-*` 变量或显式勾选 `'light_only'` / `'custom_only'`；**若检测到仅写死文字色（`color`）而无配套背景色（`background`/`background-color`），编辑器弹出强提示告警，并在阅读端 `follow_site` 夜间模式下启用自动对比度兜底**（按最小对比度阈值回退至 `var(--ws-ink)` 或提亮色值，防止暗底暗字不可读）。
   - 读者点击顶栏「切换标准纸本视图」时，前端剥离作者自定义样式，直接以标准 `--bg-book-page` 排版渲染；**`localStorage` 持久化采用「全局偏好 + 单篇覆写」双层键**（全局默认键 `ps:reader:standard_paper`，单篇独立切换写入 `ps:reader:standard_paper:<workId>` 且优先于全局偏好）。

### R4 长篇分章、双层自动保存与草稿隔离、直发发布、盲审封存、乐观锁与全链路下架收拢（D15、D22、D26、D47–D49、D53）

- **长篇分章架构（D53）**：
  - `works.structure_mode` 支持 `'single'`（默认单篇）与 `'multi_chapter'`（多章长篇）。多章作品的各章正文、Tiptap AST、旁注与独立乐观锁版本号分别持久化至 `work_chapters` 表（§5.7），单次编辑与提交仅传输当前单章载荷，彻底避免长篇单行数据突破 Vercel `4.5 MB` 函数载荷上限；
  - 章节新建、重命名、增删与拖拽排序均在短写事务内更新 `work_chapters.sort_order`，由服务端同步解析生成目录索引回填 `works.toc_json` 并重算 `works.word_count` 总字数；单篇作品亦由服务端提取标题锚点生成 `works.toc_json` 支撑阅读器目录跳转。
- **双层自动保存与草稿隔离（D53）**：
  - **第一层（本地实时缓存）**：编辑过程中实时写入浏览器 `IndexedDB`（不可用时降级 `localStorage`），防范断网或误关标签页丢稿；
  - **第二层（服务端防抖暂存）**：编辑停顿防抖（如 `3s`–`5s`）后自动写入 `work_drafts` 表（§5.8，按 `work_id` + `chapter_id` + `editor_user_id` 隔离）。**对已发布作品边改边暂存时仅写入 `work_drafts`，绝不修改线上 `works` / `work_chapters` 正文与公共缓存**；作者点击「发布更新」时携带 `base_version`（即 `expectedVersion`）校验版本一致后，在短写事务内原子合并入主表/章节表、递增 `version`、写入完整 `work_revisions` 快照并清空该 `work_drafts` 暂存记录。
- **乐观并发防盲覆盖（`works.version` / `work_chapters.version`）**：每次编辑器正式保存、草稿合并发布或后台更新作品/章节时，请求必须携带读取时的整型版本号 `expectedVersion`，服务端短写事务执行 `UPDATE works SET ..., version = version + 1 WHERE id = :id AND version = :expectedVersion`（分章模式对 `work_chapters` 执行同等校验）；若受影响行数为 `0` 则返回 `409` 版本冲突提示（支持对比合并），防止多开标签页或编务操作静默覆盖正文。
- **直发、先审与盲审封存（`submitted_sealed`）状态流转**：
  - 账号 `require_pre_review = 0` 且所属活动未开启先审且非截稿统一公开模式时，受邀作者点击「发布」或「发布更新」经沙盒编译通过后立即公开为 `'published'`，并在 Server Action 内调用 `updateTag` 实现读己之写即时生效；
  - 若 `require_pre_review = 1` 或所属活动开启 `require_submission_audit = 1`，进入 `'pending_review'` 待 `/desk/admin` 放行；**活动开启 `require_submission_audit = 1` 时，作者点击送审进入 `'pending_review'` 瞬间即锁定 `event_submissions.initial_submitted_at`**，避免因审核耗时导致作者被误判逾期；
  - **盲审截稿统一公开态（`visibility = 'submitted_sealed'`，联动 `05` `blind_release_mode = 'at_deadline'`）**：当目标活动配置为 `'at_deadline'` 且当前未过 `writing_deadline_at` 时，作者交稿在短写事务内将作品置为 `'submitted_sealed'`（已交待统一公开），**瞬间锁定 `initial_submitted_at` 且不可被作者物理删除**；截稿前正文与 `/api/media/works/[workRef]/[file]` 仅作者本人与非参赛 `admin` 可见；截稿瞬间由 `05` 截稿释放事务批量原子翻转为 `'published'` 并回填 `initial_published_at`（若同时开启先审，审核通过前仍维持 `'pending_review'`，审核通过时若未过截稿转入 `'submitted_sealed'`，若**审核通过时已过 `writing_deadline_at` 则直接原子翻转为 `'published'` 并回填 `initial_published_at`**）；
  - 仅允许作者本人物理删除尚处于 `visibility = 'draft'` 的未发布草稿（同事务清理 `work_drafts`、`work_marks`、`search_documents` 并将独占关联媒体原子降级为 `media_assets.status = 'staged'` 交由 `01` `cleanup-expired` 7 天后回收）；`'submitted_sealed'`、`'pending_review'`、`'published'` 与 `'members_only'` 作品严禁作者物理删除。
- **分章修订快照防膨胀与作品下架全链路收拢（D22、D48）**：
  - 每次脱离草稿后的实质性保存均写入 `work_revisions`（完整包含 `chapter_id`〔单篇为 `NULL`、长篇为具体章节 ID〕、标题、HTML、编译 CSS、源码 CSS、旁注 JSON、排印参数 JSON 与可选 AST）并更新 `works.content_updated_at`（首次发布当天 15 分钟内微修错字不刷新 `UPDATE` 戳）。**按 `(work_id, chapter_id)` 分组保留策略**：对每个 `(work_id, chapter_id)` 独立保留**最近 30 条常规修订快照 + 全部里程碑发布版**（首次公开发布与作者标记的重大修订版，`is_milestone = 1`），支持长篇单章独立 Diff 与单章回滚（不误覆其他章节），超出 30 条的旧常规快照由定时清理任务按分组时间淘汰。
  - 管理员响应撤稿协商执行「转为 `members_only`（内部馆藏）」时，在**同一短写事务内**原子完成全链路级联：
    1. `works.visibility = 'members_only'`、`version = version + 1`（`src/proxy.ts` 与 `/api/media/works/[workRef]/*` 首字节权威查询立即对未登录访客返回真 `403`）；
    2. **长篇分章批量降级**：若为 `multi_chapter` 作品，批量将 `work_chapters` 中该 `work_id` 下全部 `visibility = 'published'` 章节同步降级为 `'members_only'` 并递增章节 `version`；
    3. 将 `01` `search_documents` 中该作品本体（`doc_type = 'work'`）、名下全部评议（`doc_type = 'review'`）及关联讨论帖的 `visibility_scope` 批量翻转为 `'members_only'`（免重分词）；
    4. 将 `08` 引用该作品的讨论室 `[摘句]` 贴全部降级为 `visibility = 'members_only'`；
    5. **提问箱与活动页/票数联动隐藏**：联动 `06` 对未登录访客隐藏挂载该 `target_work_id` 的公开 `askbox_items`（即使 `status = 'answered_public'` 亦不对访客输出）；联动 `05` 活动页与 `GET /api/events/[slug]/vote-counts` 对未登录访客将该作品替换为脱敏占位行；
    6. 将该 `workId` 记入 `site_settings['clock.excluded_work_ids']` 实时从首页文学时钟封底引语屏蔽；
    7. 将待刷新的外围标签（`prologue`、`home`、`archive`、`wander`、`feed`、`work:<slug>`、`reviews:<eventId>`、`event:<slug>`、`salon`、`author:<slug>`）写入 `site_settings['cache.pending_tags']`，提交后立即调用 `updateTag` 刷新并清空补偿队列（`06` 评议列表与公开 `.xlsx` 同步对未登录访客脱敏）。后台操作确认框明确提示：**「下架立即停止本站一切匿名公开分发，但此前已被外部读者另存的 RSS、合订本或图片副本无法远程追回。」**
- **写接口限流约束**：本模块所有写接口（含作品/章节发布与保存、`work_drafts` 防抖暂存、`.docx`/媒体预签名申请、赞赏点格子与评论提交）统一受 `01` `action_rate_limits` 滑动窗口限流保护，防止异常脚本高频写入导致快照膨胀或数据库写放大。

### R5 文末社交互动、匿名作者回复与评论删帖治理（D10、D48、D49）

- `work_marks`：同一用户对同一作品仅保留一条记录，支持匿名访客只读聚合计数，登录成员写入标签与短评并同步至所选 `author_id` 书房点格子墙。
- `comments`：严格最多 1 层回复（若 `parent_comment_id` 指向的记录本身已有 `parent_comment_id` 则返回 `400` 拒绝）；**`has_heimu_spoiler` 由服务端消毒解析评论正文是否包含 `/heimu`（`.ps-block-heimu`）自动派生写入**，不采信客户端传参。
  - **显式 `(作者)` 身份与未揭面匿名回复（D48）**：评论区的 `(作者)` 徽标仅在发言显式选用已揭面 `work_authors.author_id` 时点亮；当作品处于 `is_revealed = 0` 未揭面阶段时，仅作品作者本人在评论框可见可选开关 **「以匿名作者 `(#阶段编号)` 身份回复」**（勾选时写入 `author_id = NULL`、`is_work_author_anon = 1`、`display_name = stage_alias_code`，界面附轻量提示 `「提示：实时回复的时间与语气可能被熟人认出」`；作者若选用名下其他马甲发言，一律按普通成员展示，严禁按 `user_id` 自动打标）。
  - **评论删除治理（D49）**：评论者本人与 `admin` 可删除评论——若该一级评论尚无子回复则直接删除；若已存在二级回复，执行软删（置 `deleted_at = now`、`content_html = ''`），前端保留楼层骨架显示 `[该评论已移除]`。

## 5. 数据

本模块拥有 8 张核心业务表：

### 5.1 `works`（作品主表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `slug` | TEXT | UNIQUE NOT NULL | URL 标识（首次发布或交稿封存后不可变更，兼作 `/api/media/works/[workRef]` 唯一对外标识） |
| `title` | TEXT | NOT NULL | 标题 |
| `subtitle_hook` | TEXT | NOT NULL DEFAULT `''` | 无剧透单句导语 |
| `structure_mode` | TEXT | NOT NULL DEFAULT `'single'` | 作品结构模式：`'single' \| 'multi_chapter'`（长篇分章支持，D53） |
| `toc_json` | TEXT | NOT NULL DEFAULT `'[]'` | 服务端解析生成的目录锚点或章节索引（Zod 校验，D53） |
| `content_html` | TEXT | NOT NULL DEFAULT `''` | 消毒与 `ws-` 类名映射后 HTML（单篇阅读主源；多章模式可存总序/卷首语） |
| `content_doc_json` | TEXT | NULLABLE | Tiptap AST（在线编辑后写入；迁移旧稿可为空，首次在线打开时由 `@tiptap/html` 现场解析） |
| `sidenotes_json` | TEXT | NOT NULL DEFAULT `'[]'` | Zod: `Array<{ id, index, label, contentHtml }>` |
| `word_count` | INTEGER | NOT NULL DEFAULT 0 | 净字数（多章模式为各已发布/可见章节字数汇总，口径同 `05` R5） |
| `layout_preset` | TEXT | NOT NULL DEFAULT `'classic_book'` | 8 套预设 + `pdf_spread` + `long_gallery` |
| `typography_config_json` | TEXT | NOT NULL DEFAULT `'{}'` | Zod: `{ displayFont, bodyFont, measureWidth, indentMode: 'cjk_indent' \| 'modern_block', fleuronStyle: 'ivy' \| 'asterism' \| 'triple_zero' }`（D60、D64） |
| `raw_custom_css` | TEXT | NOT NULL DEFAULT `''` | 作者源码 |
| `compiled_scoped_css` | TEXT | NOT NULL DEFAULT `''` | 沙盒编译产物（构建期作用域化选择器、`ws-` 映射与 `prefers-reduced-motion` 降级块） |
| `color_scheme_policy` | TEXT | NOT NULL DEFAULT `'follow_site'` | `'follow_site' \| 'light_only' \| 'custom_only'`（D11） |
| `bgm_meta_json` | TEXT | NULLABLE | Zod: `{ title, artist, lyricQuote }`（D20，无音频文件字段） |
| `attachment_keys_json` | TEXT | NOT NULL DEFAULT `'[]'` | Zod: `Array<{ key, kind, mime, pageCount? }>` |
| `lore_universe_id` | TEXT | NULLABLE FK → `lore_universes.id ON DELETE SET NULL` | 作者主动声明关联的架空宇宙（驱动 `08` 自动词条反链） |
| `visibility` | TEXT | NOT NULL DEFAULT `'draft'` | `'draft' \| 'pending_review' \| 'submitted_sealed' \| 'published' \| 'members_only'`（`'submitted_sealed'` 为 `05` 截稿统一公开封存态） |
| `allow_robots_index` | INTEGER | NOT NULL DEFAULT 0 | 是否允许收录（D05，默认关闭） |
| `needs_search_reindex` | INTEGER | NOT NULL DEFAULT 0 | 揭面后待异步回写 `search_documents_fts` 笔名的轻量标记位（由 `after()` 清零，Cron 兜底重试，V5.10.1 新增） |
| `version` | INTEGER | NOT NULL DEFAULT 1 | 乐观并发锁递增版本号（D47） |
| `initial_published_at` | TEXT | NULLABLE | 首次公开发布 UTC 时间 |
| `content_updated_at` | TEXT | NULLABLE | 实质性修订 UTC 时间 |
| `created_at` | TEXT | NOT NULL | 创建时间 |

索引：`idx_works_visibility_pub (visibility, initial_published_at DESC)`、`idx_works_universe (lore_universe_id)`。

### 5.2 `work_authors`（署名与合写后记表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `work_id` | TEXT | NOT NULL FK → `works.id ON DELETE CASCADE` | 作品 |
| `author_id` | TEXT | NOT NULL FK → `authors.id ON DELETE RESTRICT` | 笔名 |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | 署名序位 |
| `role` | TEXT | NOT NULL DEFAULT `'owner'` | `'owner' \| 'coauthor'`（主创拥有删章、移除协作者与 15 分钟误发撤回权限；删章前须检查并提示存在他人未合并 `work_drafts`） |
| `coauthor_postscript_md` | TEXT | NOT NULL DEFAULT `''` | 合写组员独立后记 |
| `stage_alias_code` | TEXT | NULLABLE | 阶段性隐名编号（如 `#W26-7K3M`，同作品全部作者行强制一致） |
| `is_revealed` | INTEGER | NOT NULL DEFAULT 1 | 是否已揭面（同作品全部作者行强制一致） |

唯一约束：`uniq_work_author (work_id, author_id)`。**作品级合写隐名强一致约束**：同一 `work_id` 下所有 `work_authors` 行的 `is_revealed` 与 `stage_alias_code` 必须保持作品级强一致，隐名赋码与揭面结算事务均须以 `WHERE work_id = ?` 原子批量更新全部关联行，严禁出现同一合写作品下部分作者揭面或编号不一致的分裂态。

### 5.3 `work_revisions`（修订快照表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `work_id` | TEXT | NOT NULL FK → `works.id ON DELETE CASCADE` | 作品 |
| `chapter_id` | TEXT | NULLABLE FK → `work_chapters.id ON DELETE SET NULL` | 所属章节（对齐 `01` 保留历史回滚，单篇为 `NULL`；删章时于快照元数据留存 `archived_chapter_title` 防与单篇快照混淆） |
| `editor_user_id` | TEXT | NOT NULL FK → `users.id ON DELETE RESTRICT` | 修改者 |
| `snapshot_title` | TEXT | NOT NULL | 标题快照 |
| `snapshot_html` | TEXT | NOT NULL | HTML 快照 |
| `snapshot_raw_custom_css` | TEXT | NOT NULL DEFAULT `''` | 作者自定义 CSS 源码快照（支持回滚后再编辑） |
| `snapshot_scoped_css` | TEXT | NOT NULL DEFAULT `''` | 编译 CSS 快照 |
| `snapshot_sidenotes_json` | TEXT | NOT NULL DEFAULT `'[]'` | 旁注 JSON 快照 |
| `snapshot_typography_config_json` | TEXT | NOT NULL DEFAULT `'{}'` | 排印参数 JSON 快照 |
| `snapshot_doc_json` | TEXT | NULLABLE | AST 快照（可为空） |
| `is_milestone` | INTEGER | NOT NULL DEFAULT 0 | 里程碑发布版标记（`1` 永久保留，常规快照按 `(work_id, chapter_id)` 分组保留最近 30 条） |
| `change_note` | TEXT | NOT NULL DEFAULT `''` | 修订说明 |
| `created_at` | TEXT | NOT NULL | 快照时间 |

索引：`idx_work_revisions_work_chapter (work_id, chapter_id, created_at DESC)`、`idx_work_revisions_retention (work_id, chapter_id, is_milestone, created_at DESC)`。

### 5.4 `work_relations`（双稿/多稿锁步配对表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `event_id` | TEXT | NULLABLE FK → `events.id ON DELETE SET NULL` | 关联活动 |
| `relation_type` | TEXT | NOT NULL DEFAULT `'exchange_pair'` | `'exchange_pair' \| 'variant'` |
| `source_work_id` | TEXT | NOT NULL FK → `works.id ON DELETE CASCADE` | 原稿 |
| `derived_work_id` | TEXT | NOT NULL FK → `works.id ON DELETE CASCADE` | 改写/对照稿 |
| `paragraph_alignment_json` | TEXT | NOT NULL DEFAULT `'[]'` | Zod: `Array<{ rowIndex, sourceParagraphs, derivedParagraphs }>` |

### 5.5 `work_marks`（文末点赞与点格子标记表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `user_id` | TEXT | NOT NULL FK → `users.id ON DELETE CASCADE` | 标记人 |
| `author_id` | TEXT | NULLABLE FK → `authors.id ON DELETE SET NULL` | 归属展示书房的笔名 |
| `target_type` | TEXT | NOT NULL | `'work' \| 'reading_book'` |
| `target_id` | TEXT | NOT NULL | 作品或书籍 ID |
| `liked` | INTEGER | NOT NULL DEFAULT 0 | 是否赞赏 |
| `read_status` | TEXT | NULLABLE | `'wish' \| 'reading' \| 'done'` |
| `tags_json` | TEXT | NOT NULL DEFAULT `'[]'` | Zod: `z.array(z.string().max(24)).max(5)` |
| `short_memo` | TEXT | NOT NULL DEFAULT `''` | 短评（≤ 140 字） |
| `is_public` | INTEGER | NOT NULL DEFAULT 1 | 是否公开到书房与作品聚合 |
| `updated_at` | TEXT | NOT NULL | 更新时间 |

唯一约束：`uniq_work_mark (user_id, target_type, target_id)`。

### 5.6 `comments`（单篇常规读者评论表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `work_id` | TEXT | NOT NULL FK → `works.id ON DELETE CASCADE` | 作品 |
| `user_id` | TEXT | NULLABLE FK → `users.id ON DELETE SET NULL` | 评论人（在线写接口强校验非空，兼容 `10` WXR 113 条无账号历史旧评；对外 DTO 剥离） |
| `author_id` | TEXT | NULLABLE FK → `authors.id ON DELETE SET NULL` | 选用笔名（勾选匿名作者时为空） |
| `display_name` | TEXT | NOT NULL | 渲染显示名 |
| `is_work_author_anon` | INTEGER | NOT NULL DEFAULT 0 | 未揭面期作品作者主动勾选以 `#阶段编号` 匿名身份发言标记（D48） |
| `parent_comment_id` | TEXT | NULLABLE FK → `comments.id ON DELETE SET NULL` | 限单层回复 |
| `content_html` | TEXT | NOT NULL | 消毒后评论 HTML（软删后置空） |
| `has_heimu_spoiler` | INTEGER | NOT NULL DEFAULT 0 | 是否包含剧透黑幕（由服务端解析 `/heimu` 自动派生） |
| `deleted_at` | TEXT | NULLABLE | 含子回复评论的软删除 UTC 时间（D49） |
| `created_at` | TEXT | NOT NULL | 创建时间 |

索引：`idx_comments_work (work_id, created_at ASC)`。

### 5.7 `work_chapters`（长篇分章表，D53）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `work_id` | TEXT | NOT NULL FK → `works.id ON DELETE CASCADE` | 所属作品 |
| `slug` | TEXT | NOT NULL | 章节 URL 标识（作品内唯一） |
| `title` | TEXT | NOT NULL | 章节标题 |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | 章节排序序位 |
| `content_html` | TEXT | NOT NULL DEFAULT `''` | 消毒与 `ws-` 映射后单章 HTML |
| `content_doc_json` | TEXT | NULLABLE | 单章 Tiptap AST |
| `sidenotes_json` | TEXT | NOT NULL DEFAULT `'[]'` | 单章旁注 JSON（同 `works.sidenotes_json` 结构） |
| `word_count` | INTEGER | NOT NULL DEFAULT 0 | 单章净字数 |
| `version` | INTEGER | NOT NULL DEFAULT 1 | 单章乐观并发锁版本号 |
| `visibility` | TEXT | NOT NULL DEFAULT `'draft'` | `'draft' \| 'published' \| 'members_only'`（不得高于所属 `works.visibility`；D22 下架时随主表批量降级为 `'members_only'`） |
| `created_at` | TEXT | NOT NULL | 创建时间 |
| `updated_at` | TEXT | NOT NULL | 更新时间 |

唯一约束：`uniq_work_chapter_slug (work_id, slug)`；索引：`idx_work_chapters_order (work_id, sort_order ASC)`。单章修订快照通过 `work_revisions.chapter_id`（`ON DELETE SET NULL`，对齐 `01`）独立归档，支持按章 Diff 与单章回滚。

### 5.8 `work_drafts`（服务端自动保存暂存草稿表，D53）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `work_id` | TEXT | NOT NULL FK → `works.id ON DELETE CASCADE` | 所属作品 |
| `chapter_id` | TEXT | NULLABLE FK → `work_chapters.id ON DELETE CASCADE` | 所属章节（单篇模式为 `NULL`） |
| `editor_user_id` | TEXT | NOT NULL FK → `users.id ON DELETE CASCADE` | 暂存编辑人 |
| `draft_title` | TEXT | NOT NULL DEFAULT `''` | 暂存标题 |
| `draft_doc_json` | TEXT | NULLABLE | 暂存 Tiptap AST |
| `draft_raw_css` | TEXT | NOT NULL DEFAULT `''` | 暂存自定义 CSS 源码 |
| `draft_sidenotes_json` | TEXT | NOT NULL DEFAULT `'[]'` | 暂存旁注 JSON |
| `base_version` | INTEGER | NOT NULL DEFAULT 1 | 拉取编辑时的基线 `version`（发布合并时校验 `expectedVersion`） |
| `updated_at` | TEXT | NOT NULL | 最近自动保存 UTC 时间 |

部分唯一索引：`uniq_work_drafts_single ON work_drafts (work_id, editor_user_id) WHERE chapter_id IS NULL`、`uniq_work_drafts_chapter ON work_drafts (work_id, chapter_id, editor_user_id) WHERE chapter_id IS NOT NULL`。

## 6. 权限、缓存与 SEO

- **`/works/[slug]`（及 `/works/[slug]/[chapterSlug]`，`visibility = 'published'`）**：
  - `src/proxy.ts` 首字节执行单点权威可见性预检放行后，作品元数据、`toc_json`、消毒后正文、编译后 CSS、公开点格子汇总与公开评论走 `'use cache'` + `cacheTag('work:' + slug)`。
  - 登录态个人状态（本人 `work_mark`、页边共读气泡）在客户端挂载后请求 `/api/private/work-state/[slug]`（以随机 `slug` 替代 ULID 防止盲审期泄露毫秒建稿时间戳，经 `withPrivateNoStore()` 返回），未登录访客不触发此请求且不渲染气泡控件（D12）。
  - SEO 默认输出 `noindex, nofollow`；仅当 `allow_robots_index = 1` 时输出 `index, follow`（`proxy.ts` 不附加 `X-Robots-Tag: noindex` 头）。
- **`/works/[slug]`（`visibility = 'members_only'` / `'draft'` / `'pending_review'` / `'submitted_sealed'`）**：未登录或无权请求在首字节即由 `src/proxy.ts` 通过内部 `NextResponse.rewrite('/_forbidden', { status: 403 })` 返回**真实 HTTP `403`** 与 `withPrivateNoStore()` 响应头（D26）；有权限的登录成员/作者访问时整页注入 `withPrivateNoStore()`，关联媒体经 `/api/media/works/[workRef]/[file]` 按 R2 鉴权矩阵实时校验（`members_only` 放行有效成员，`draft`/`pending_review` 仅放行 `work_authors` 关联用户或 `admin`，`submitted_sealed` 仅放行 `work_authors` 关联用户或非参赛 `admin`，D51）后返回带 `response-cache-control=private, no-store` 的 `120s` R2 Presigned GET `307`；OG 图接口仅返回通用素笺，不泄露标题（`09`）。
- **`/desk/editor*` 与写接口**：未登录由 `proxy.ts` 返回 `307` 跳往 `/login?next=...`，仅登录成员可新建，仅署名作者及 `admin` 可编辑指定作品及读写其 `work_drafts`；强制注入 `withPrivateNoStore()`，所有写接口均受 `01` `action_rate_limits` 限流保护。

## 7. 边界情况

1. **`.docx` 格式异常或含宏**：`mammoth` 解析前校验文件大小与 ZIP 魔数，忽略任何 VBA 宏或外部链接图片并提示作者手动上传图片。
2. **自由 CSS 破坏行内气泡锚定**：页边共读气泡（`07`）与 `ancient_sidenotes` 作者原注走廊挂载于 `.work-skin-canvas` 同级坐标覆盖层（位于 `overflow: clip; contain: layout paint;` 边界之外），不会被画布裁切；当视口宽度或作者版式导致可用页边距不足 `11em`（`--margin-bubble-min`）时，气泡系统自动退化为句末上标 `(3)`，不影响正文排布。
3. **长图/PDF 作品**：`pdf_spread` 与 `long_gallery` 预设不支持行内划词气泡（仅支持整篇点格子、评论与评议板块长评）；`pdf_spread` 强制经禁用脚本与恶意 Action 的 `pdf.js` 沙盒渲染。
4. **未揭面期作品（`is_revealed = 0`）**：详情 API、HTML 与修订历史界面向非作者本人隐藏真实笔名与 `content_updated_at` 对应的作者提示，仅显示作品级强一致的 `stage_alias_code`。

## 8. 验收标准

- [ ] 上传一份含粗斜体、居中诗行、表格、高亮度白底插图、夜景暗调插图与 Word 脚注的 `.docx`，导入后全部结构保留（居中诗行映射为 `.ps-align-center` 且零内联 `style`）、脚注正确映射至 `sidenotes_json`；白底图自动注入 `data-bright` 并在夜间触发 `brightness(0.88) contrast(0.95)`，夜景暗图无 `data-bright` 在夜间保持 `100%` 原貌，手动勾选 `data-no-dim` / `data-paperize` 保存后经消毒器完整保留且线稿在昼夜下正确纸色化融合（D61）；切换 `indentMode` 验证 `'cjk_indent'` 为 `2em` 缩进 + `0` 段距、`'modern_block'` 为 `0` 缩进 + `1 --lh` 段距，`<Fleuron />` `〇〇〇` 正常渲染内联 SVG（D60、D64）；尝试上传 `image/svg+xml` 被拒绝，上传带 GPS EXIF 的 JPEG 落盘后 EXIF 已被完全剥离并登记至 `01` `media_assets`（D51）；`pdf_spread` 加载含 `/JS` 或 `/OpenAction` 的测试 PDF 时脚本被 `pdf.js` 沙盒完全屏蔽。
- [ ] 向编辑器提交含 `<div class="fixed inset-0 z-50 bg-black" data-evil="1">` 及 `@import`、`@font-face`、`@property`、`@page`、`@media`、`@counter-style`、`@view-transition`、`[class*="ps-"]`、`.ps-system-ui`、`span { color: #000 !important }`（试图覆盖 `/heimu`）、`filter: blur(80px)`、4 层 `box-shadow`、`cursor: url(https://evil.test/x.png)`、跨篇/外部 `url(...)`、`@keyframes`、`position: fixed`、`z-index: 99999` 的恶意样例：验证作者类名被无感映射为 `ws-*`、非白名单 `data-*` 被剥离、编译产物为 PostCSS 构建期作用域化选择器（无失效 `@supports not (selector(:scope))`）、`position: fixed` 降级为 `sticky`/`relative`、极端滤镜/多层阴影与禁用 At-Rule 被剥离告警、`/heimu` 与共读划词样式不受污染、页边气泡与 `ancient_sidenotes` 挂载于画布外同级覆盖层零裁切，键鼠桌面端滚过一屏收起 `64px` 主栏后 `34px` `.ps-system-ui` 阅读眉栏（`z-index: 102`）及「标准纸本」按钮仍常驻视口最上方且可点击，移动端首屏为 `48px` 单栏沉浸报头且滚读收起后底边 `[标准纸本]` 常驻角标可点击，全过程 `CLS <= 0.01`。
- [ ] 创建 `multi_chapter` 长篇作品并分章保存排序后，`works.toc_json` 与汇总 `word_count` 自动更新，单章提交载荷独立不触发全书重载；单章修改写入带 `chapter_id` 的 `work_revisions`，按 `(work_id, chapter_id)` 分组保留 30 条常规快照 + 里程碑版，支持单章独立 Diff 与回滚而不影响其他章节（D53）。
- [ ] 对已发布作品在线修改并触发自动保存写入 `work_drafts`，确认线上公开阅读页内容不受影响；点击「发布更新」提交过期 `expectedVersion` 时被 `409` 拦截，提交最新 `expectedVersion` 后原子合并入主表、写入含 `snapshot_raw_custom_css` / `snapshot_sidenotes_json` / `snapshot_typography_config_json` 的修订快照并清理暂存草稿（D53）。
- [ ] 盲审封存闭环验证：向 `blind_release_mode = 'at_deadline'` 活动交稿后，`works.visibility` 写入 `'submitted_sealed'` 且瞬间锁定 `initial_submitted_at`，作者无法物理删除该稿，正文与 `/api/media/works/[workRef]/[file]`（以不可变随机 `slug` 路由，按 `workId` 查询拒绝）仅作者与非参赛 `admin` 可见（附 `response-cache-control=private, no-store`），截稿瞬间事务批量翻转为 `'published'`；开启 `require_submission_audit = 1` 的活动送审瞬间即锁定 `initial_submitted_at`。
- [ ] 在编辑器将英文引语段标记为 `[En]` 保存后，服务端消毒后 HTML 保留 `lang="en"`，中文段落弯引号落入 `PS-CJK-Punct` 而英文段引号落入 `Newsreader`。
- [ ] 开启夜间模式浏览 `light_only` 作品时画布维持日间底色；`follow_site` 模式下仅写死文字色无背景色时编辑器强提示告警且阅读端触发对比度兜底；点击「切换标准纸本视图」后立即切换为标准夜间书页，验证 `localStorage` 全局偏好 + 单篇覆写生效。
- [ ] 访问 `visibility = 'members_only'` 作品的媒体 `/api/media/works/[workRef]/[file]` 时，未登录返回 `401`、登录成员返回 `120s` `307`（附 `private, no-store` 与 R2 `response-cache-control=private, no-store`）；访问他人 `draft`、`pending_review` 或 `submitted_sealed` 作品媒体时，非作者普通登录成员返回真实 HTTP `403`；执行 D22 下架后，`work_chapters` 批量降级为 `'members_only'`，挂载该作品的公开 `askbox_items` 对访客隐藏，`05` 活动页与 `vote-counts` 对访客替换为脱敏占位行，关联评议检索与首页文学时钟同步屏蔽该篇（D51）。
- [ ] 尝试对已有 `parent_comment_id` 的评论提交嵌套回复时，接口返回 `400` 拒绝写入；含 `/heimu` 的评论自动派生 `comments.has_heimu_spoiler = 1`；连续高频调用作品保存/评论写接口触发 `01` `action_rate_limits` 限流。

## 9. 相对 V4 的变更

1. **默认 SEO 与色彩策略字段（D05、D11）**：`works.allow_robots_index` 默认值由 `true` 改为 `false`；新增 `color_scheme_policy`（`'follow_site' | 'light_only' | 'custom_only'`）及编辑器硬编码颜色告警逻辑。
2. **明确字体选项与作用域语法**：排版面板字体清单收敛至 `00-master.md` §3.2 的 5 款字体（移除汇文明朝、屏显臻宋等）；沙盒边界选择器统一规范为 PostCSS 构建期作用域化输出。
3. **禁止内联 `style` 属性**：明确 HTML 消毒器剥离内联 `style` 属性，封堵绕过 PostCSS 沙盒的潜在矢量，并补充作品公开/私密切换时的媒体存储权限同步规则。
4. **表字段与下架联动精简（D20、D22）**：`work_authors`、`work_marks`、`comments` 补足 ULID 主键，明确 `comments` 单层限制；取消伴读微盒音频文件字段；`content_doc_json` 改为可空以解耦历史迁移与 Tiptap 编辑器版本；明确下架统一转为 `members_only` 并级联收拢摘句、检索、媒体与评议脱敏。
5. **V5.6 修订要点（D51、D53）**：
   - 新增**长篇分章架构（D53）**：`works` 新增 `structure_mode` 与 `toc_json`，新增 §5.7 `work_chapters` 表支撑章节排序与单章保存，规避 Vercel `4.5 MB` 载荷上限；
   - 新增**双层自动保存与草稿隔离（D53）**：前端 `IndexedDB/localStorage` + 服务端防抖写入新增的 §5.8 `work_drafts` 表，已发布作品暂存不影响线上正文，发布更新校验 `expectedVersion` 原子合并；
   - 细化媒体鉴权矩阵与生命周期（D51）：`/api/media/works/[workRef]/[file]`（V5.10.1 统一为不可变 `slug` + 随机 UUIDv4/nanoid 文件名）对 `draft` / `pending_review` 严格限本人 `work_authors` 或 `admin`，统一登记 `01` `media_assets`、禁传 `image/svg+xml`、强剥 EXIF、删草稿媒体降级 `'staged'` 及孤立媒体 7 天宽限期回收；
   - 加固 PostCSS 沙盒：禁止 `class`/`id` 通配属性选择器（`*=`、`^=`、`$=`）与 `ps-` 前缀匹配，全量扫描所有属性值内 `url()`，Tiptap 对齐改用安全语义类（`.ps-align-center` 等），并在 `prefers-reduced-motion: reduce` 下冻结自定义 `@keyframes`；
   - `work_revisions` 补齐 `snapshot_raw_custom_css`、`snapshot_sidenotes_json`、`snapshot_typography_config_json` 并明确「最近 30 条 + 里程碑发布版」防膨胀策略；写接口统一接入 `01` `action_rate_limits` 限流。

## 10. 相对 V5.6 的变更（V5.7 修订要点）

1. **闭环盲审截稿释放态（P0-1）**：`works.visibility` 枚举正式新增 `'submitted_sealed'`（已交待统一公开），不可物理删除、交稿瞬间锁定 `initial_submitted_at`，正文与 `/api/media/works/[workRef]/[file]` 仅作者与非参赛 `admin` 可见，截稿瞬间由 `05` 事务批量翻转为 `'published'`。
2. **CSS 沙盒彻底加固与页边覆盖层外挂防裁切（P0-2）**：废除失效的 `@supports not (selector(:scope))` 改为 PostCSS 构建期直接输出作用域化选择器（渐进降级仅允许 `@supports not at-rule(@scope)`）；`position: fixed` 自动降级为 `sticky`/`relative`；明文封禁 `@page`、`@media`、`@counter-style`、`@view-transition`、`@import`、`@font-face` 及宽泛选择器覆盖 `/heimu` 与共读划词样式；限制极端 `blur`/`backdrop-filter`/多层 `box-shadow` 防 GPU DoS；明文列举 `data-*` 白名单；`follow_site` 仅写死文字色无背景色时强提示并做对比度兜底；页边共读气泡与 `ancient_sidenotes` 原注走廊明确挂载于 `.work-skin-canvas` 同级坐标覆盖层（`overflow: clip; contain: layout paint;` 之外）彻底防裁切；`pdf_spread` 明确使用禁用脚本与恶意 Action 的 `pdf.js` 沙盒渲染；非公开/草稿/内部媒体的 R2 Presigned GET 强制附 `response-cache-control=private, no-store`。
3. **长篇分章快照修复（P0-3）**：`work_revisions` 新增可空 `chapter_id`（`FK → work_chapters.id ON DELETE CASCADE`），将「最近 30 条常规快照 + 里程碑版」裁剪策略升级为按 `(work_id, chapter_id)` 分组保留，支持长篇单章独立 Diff 与回滚。
4. **D22 下架全链路级联与合写隐名强一致（P1-5）**：补齐 D22 下架事务三处下游联动（批量降级 `work_chapters.visibility`、对访客隐藏挂载该作品的公开 `06` `askbox_items`、联动 `05` 活动页与 `vote-counts` 访客脱敏占位）；约束同一 `work_id` 下所有 `work_authors` 行的 `is_revealed` 与 `stage_alias_code` 保持作品级强一致。
5. **一致性与细节收口（P2/P3）**：统一 `.ps-system-ui` `z-index` 为 `102`（修正 §3.2 旧值 `100`）；明确标准纸本视图 `localStorage` 为「全局偏好 + 单篇覆写」；明确 `comments.has_heimu_spoiler` 由服务端解析 `/heimu` 自动派生；明确 `require_submission_audit = 1` 在送审瞬间即锁定 `initial_submitted_at`。

## 11. 相对 V5.7 的变更（V5.8 修订要点）

1. **同步内书顶栏规约并清除旧手势残留（P0-2、P1-1，D45、D57）**：`§3.2` 与 `§8` 对齐 `02` V5.8 `(book)` 路由组规范（`pointer: fine` `34px+64px`、`pointer: coarse` `44px+64px`、`< 640px` 移动端首屏合并 `48px` 单栏沉浸报头），彻底删除残留的 `28px` 移动眉栏与「轻触顶端热区」旧表述。
2. **原注右走廊固定 `rem` 与旁注字号下限（P0-1、P1-3，D35、D57）**：`ancient_sidenotes` 右走廊改为 `--col-aside: 15.5rem (248px)`、正文版心 `clamp(32em, 40em, 720px)`、原注字号设 `max(12.5px, 0.8em)`、移动端行距对齐 `1.78em`。

## 12. 相对 V5.8 的变更（V5.9 修订要点）

1. **文库本开本留白、单篇错落扉页头与缩进/引文排版律（D60、D64）**：补齐浮动书页天头 `3 --lh`、地脚 `4 --lh`、自适应书口留白（`1280–1439px` 三栏态收至 `1.5rem` 保 `[A+] 21px` 零溢出）与 `BookTitleBlock` 左对齐错落扉页头（活动凭证收束为 `1px` 双横线编目签）；固化 `indentMode`（`'cjk_indent' | 'modern_block'`）缩进与段距二选一互斥律、左缩进 `2em` 霞鹜文楷 `blockquote` 及 `❧ / ⁂ / 〇〇〇` 三款内联 SVG 尾花。
2. **插图智能暗色检测、线稿纸色化与消毒白名单补漏（D59、D61）**：对接 `01` `media_assets.is_bright` 自动注入 `data-bright` 仅对亮图夜间降亮，编辑器新增 `data-paperize` 线稿纸色化勾选并在 `.work-skin-canvas` 显式铺设 `--ws-paper` 实底；在 `§4 R3.4` `data-*` 白名单补齐 `data-bright`、`data-dim`、`data-no-dim`、`data-paperize`（修复 V5.8 `data-no-dim` 漏入白名单缺陷）；危险操作对齐 `--ink-primary` `[ ✕ ]` 规范。

## 13. 相对 V5.9 的变更（V5.10.1 修订要点）

1. **盲审侧信道收口与外键/合写边界对齐（P0-06、P0-11、P0-12、P0-14）**：对外作品媒体路由与状态接口统一使用不可变 `works.slug`（`/api/media/works/[workRef]/[file]` 与 `/api/private/work-state/[slug]`）及纯随机 UUIDv4/nanoid 文件名，并规定首次发布或封存后 `slug` 不可变更；`works` 表新增 `needs_search_reindex` 标记位支撑揭面后 `after()` + Cron 兜底异步回写检索索引；`work_authors` 补齐 `role` 区分主创权限；`work_revisions.chapter_id` 统一改为 `ON DELETE SET NULL`；`comments.user_id` 改为 `NULLABLE ON DELETE SET NULL` 兼容 `10` WXR 历史旧评；草稿删除媒体统一原子降级为 `staged` 交由 `cleanup-expired` 7 天回收；补齐开启先审时逾期审稿通过直发分支与 `prologue` 缓存失效标签。
