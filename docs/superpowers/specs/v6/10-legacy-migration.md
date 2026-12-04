# 10 历史档案清洗管线与离线导入（V6.0.0）

> 阶段：活动骨架与作品 P3；评议表 P4；特活规则与互动表 P6a ｜ 依赖：01、03、04、05、06、09 ｜ 关联决策：D03–D06、D13、D16、D18、D22、D24、D26、D28、D33、D34、D46、D50、D56、D61
> 状态：draft (2026-12-04) ｜ 取代：`v5/10-legacy-migration.md`（V6 变动见 `CHANGELOG-v6.0.0.md`）

## 1. 目标与范围

本模块规范将本地历史档案源 `E:\Tzimtzum\通向无地\破晓相关` 离线清洗、去重定稿、格式转换、结构化提取并幂等导入新版全栈数据库的三阶段工具链，以及「破晓文学时钟」静态语料索引生成。

**不在本模块范围**：废弃旧仓 `v0.3.0` 数据（D03，不做迁移）；线上日常 `.docx` 上传解析逻辑归 `04`。

## 2. 使用场景

1. 作为迁移执行者，我要在本地 Windows 环境离线运行扫描脚本，先产出可视化核对清单与人工修正文件确认定稿名单，再执行全量转换，不在生产服务器上运行 LibreOffice。
2. 作为管理员，我要把生成的标准化导入包通过同一个幂等导入脚本灌入本地 SQLite 或云端 Turso + R2，并确保全部老稿默认全网公开可读且不被搜索引擎收录（D04、D05）。
3. 作为往届老成员，我要在网站上线后看到自己的往届正赛/特活文本、插图、脚注、评议表原貌与《网站残骸.xml》时期早期评论，并可通过 `03` 自助认领老笔名。
4. 作为平台维护者，我要把 84 份历史表格与特活规则精准复活为可浏览、可单机试玩的冻结数据，同时为首页生成文学时钟索引。

## 3. 界面

本模块不新增线上前台页面，仅交付以下两类离线工具与运维界面：
- **本地核对报告（`tools/legacy-migration/out/migration_manifest_preview.html`）**：单文件静态 HTML，按届次列出：入选唯一权威定稿、被忽略草稿/重复文件、压缩包内补抽篇目、已剥离的隐私列与高/低危 PII 分级命中统计、OOXML 文本框/公式提取命中提示、跳过的非评议分析表、XML 独存文章分流清单、提取的笔名与合写拆分及赛道归属、脚注与内嵌图数、异常/未识别文件告警。
- **管理员作品下架与调整台（`/desk/admin/works`，位于 `03`/`04` 后台）**：支持管理员响应老作者线下撤稿协商时，将特定历史作品转为 `members_only`（内部馆藏）一档操作，不做物理删库，并同步收拢摘句、评议展示、文学时钟与公开索引（D04、D22）。

## 4. 交互与业务规则

### R1 历史源深度盘点与压缩包/表格实情（2026-12-01 实测基准）

于 2026-12-01 对 `E:\Tzimtzum\通向无地\破晓相关` 执行只读扫描与表头解析，实测常规文件 **816 份（总计 71.01 MB）**（另含 10 份隐藏 `~$*.xlsx` 锁文件），涵盖 `1.第一届破晓` 至 `10.第十届破晓` 目录及根目录 `网站残骸.xml`（WordPress WXR 1.2 格式，139 条 `<item>`、113 条 `<wp:comment>`，共 `6,725,388` 字节）：

| 扩展名 | 实测数量 | 处置方式与实证结论 |
| --- | --- | --- |
| `.docx` | 678 | OOXML 预扫（文本框/公式）+ AST 无损转换主源 |
| `.xlsx` | 84（+10 锁文件） | 按表头自动分类：正赛/特活评议表（含行列转置表与第 1–3 届匿名评委表）、规则/竞猜表；剔除第 9 届 8 份词频分析表与全部 `QQ号` 隐私列（D24） |
| `.doc` / `.rtf` | 18 / 2 | 本地 LibreOffice Headless 批量转 `.docx` 后合并解析 |
| `.pdf` | 14 | 保留原件入受控存储并登记 `media_assets (status = 'active')`（激活 `pdf_spread` 阅览室），并抽文本入 FTS5 |
| `.png` / `.jpg` | 9 / 1 | 含第 3 届科幻决赛 `PART1–8.png` 组图等图像实验稿（登记 `media_assets (status = 'active')` 激活 `long_gallery`）及第 1 届对战表 |
| `.txt` | 3 | 含第 3 届编辑评价（2 份，按作品标题锚点/分段标记切分入评议表）与第 5 届番外（1 份），自动识别 `GB18030/UTF-8` 后转入对应正文或评议表 |
| `.rar` / `.zip` / `.rar.hxd` | 3 / 2 / 1 | **无需管理员手工提前解包**：`2021冬活.rar`、`2021冬活原稿.rar` 及两个 `.zip` 已核实与外部散落文件完全重复；`第四届破晓.rar` 仅含 3 篇散落外文档（离线工具统一使用纯 WASM 的 **`node-unrar-js`** 直接在内存 `Uint8Array` 中提取并以 `TextDecoder('gb18030')` 解码中文路径、自动排重包内嵌套 `.zip`，规避 Windows UTF-8 命令行向 `tar` 回传中文参数导致的编码截断）；第 7 届加密 `.rar.hxd` 同目录已存有未加密 `.docx` 副本，迁移时直接跳过加密包 |
| `.xml` | 1 | `网站残骸.xml`（113 篇已发布文章、7 页、18 附件、1 草稿、113 条评论），用于回填早期发布时间、笔名、拍平旧评、归一化 301 重定向及独存文章兜底 |

迁移工具**严禁直接修改或写入原源目录**，所有读取与解包均在复制或只读挂载的工作副本进行。

### R2 离线三阶段管线与幂等导入包（D16）

本地 CLI 工具位于 `tools/legacy-migration/`（不打包进线上函数），并引入可版本化的静态元数据目录文件 **`events_catalog.yaml`**（显式声明 10 届主赛及历年特活的正式名称、`slug`、起止时间、赛道 `track_variant`、父子活动关联关系，以及**合写多作者拆分规则**——明确分隔符/特例清单以生成多条 `work_authors` 关联，避免将合写署名误建为单一怪异笔名）：

1. **阶段一 · 扫描、去重与四级唯一权威定稿遴选（Dry-Run）**：
   - 读取 `events_catalog.yaml` 校验全部届次与特活目录归属，自动过滤 `~$*` 临时锁文件、SHA-256 完全一致副本与第 9 届 8 份词性词频分析表（`Noun | ProperNoun | Adj...`）；并通过纯 WASM `node-unrar-js` 在内存只读补充扫描 `第四届破晓.rar` 内 3 份散落外文档（按原始字节经 `TextDecoder('gb18030')` 解码中文路径，自动忽略内部嵌套的 `奇幻组.zip` / `科幻组.zip`）；明确 816 份源文件为盘点基数而非应导入作品条数，逐份记录入选或排除原因；
   - 对同届、同赛道、同作者的相近版本按确定性优先级择一作为主稿：
     `明确标注终稿/完整版/附后记版 > 最高修订版本号（如 2改 / v1.6） > 最新修改时间且正文字数完整稿`；
   - 若存在单独的后记文档，自动合并至主稿文末 `/fold` 后记折叠槽；
   - 扫描结果写入 `migration_manifest_preview.html`；人工审阅后可通过可版本化的 **`overrides.yaml`** 文件修正归属、标题、笔名、合写拆分或手工指定入选文件，保证重跑结果确定且一致。
2. **阶段二 · 多模态转换、OOXML 预扫与 `.xlsx` / `.txt` 结构化（含分级 PII 深度脱敏，D24）**：
   - **Word 文档 OOXML 预扫、元数据清理、分级 PII 扫描与多语种 `lang` 识别（D34）**：
     - 经 LibreOffice Headless 将 `.doc`/`.rtf` 归一为 `.docx` 后，**在调用 `mammoth` 前先执行 OOXML XML 预扫**：提取 Word 文本框内容（`w:txbxContent`，常见于排版实验稿与书信框）及 Office 数学公式（`m:oMath` / `m:oMathPara`，无损转为文本/Unicode 或 LaTeX 标记块）并注入转换流，彻底防止 `mammoth` 静默丢弃文本框与公式（命中篇目同步标示于 `migration_manifest_preview.html` 供人工抽检）；
     - 剥离 OOXML 文档属性（`docProps/core.xml` 等作者系统实名元数据）与未公开修订痕迹；
     - **QQ 号 / 手机号正则扫描高/低危分级**：对正文自由文本、脚注及批注执行分级 PII 扫描——**高危命中**（带 `QQ`/`企鹅`/`群号`/`联系`/`手机`/`微信` 等上下文前缀或符合大陆 11 位手机号号段的数字串）高亮标红强制人工确认脱敏；**低危命中**（孤立出现的 5–11 位纯数字，如架空纪年、编号或科幻参数）归入预览报告低危折叠区，避免误报疲劳；
     - 保留粗斜体、居中诗行、分割线与表格；
     - **升级纯外文段语境识别（D34）**：逐段统计语言构成时，**改以去除空白字符与标点符号后的有效字符总数作为分母**；覆盖标准拉丁、**带变音符号的拉丁语系**（法/德/西/拉丁文等 Unicode Latin Extended）以及**非拉丁外文语种**（西里尔、希腊文、日文假名等）——当段内 CJK 汉字占比 `< 5%` 且非中文外文有效字符占比 `≥ 60%` 时，自动在 `<p>` 或 `<blockquote>` 上补标对应语言属性（拉丁/英文段标 `lang="en"`，或依检测语种标 `lang="fr"` / `lang="ja"` / `lang="und"` 等），使其脱离 `PS-CJK-Punct` 恢复西文/原生标点，同时防止含零星英文专有名词的中文段落被误标；
     - 提取全部 `word/media/*` 插图与公式图经 `sharp` 剥离元数据、计算 SHA-256 并同步调用 `stats()` 计算 Rec.709 平均亮度与四边 `4%` 边缘白底占比派生 `is_bright`（`0` / `1`，在 P3 历史语料样本上核验校准 `0.70 / 0.60` 阈值，并对 `is_bright = 1` 的正文 `<img>` 自动注入 `data-bright`，D61）转存至包内 `media/`（并在导入期写入 `media_assets`）；提取 Word 脚注与尾注转为 `sidenotes_json`；只输出消毒后 `content_html`（`content_doc_json` 置为 `NULL`）；历史赛道同步映射至 `event_tracks.track_variant`（`'fantasy' | 'scifi' | 'out_of_comp' | 'special'`，D33）；
   - **PDF 与图片组**：PDF 使用 `pdf-parse`/`pdfjs` 抽取隐藏文本写入索引，原件随导入包入库并登记 `media_assets (status = 'active', is_bright = 0)` 设为 `pdf_spread`；连续 `PART*` 组图合并为 `long_gallery` 作品并逐张经 `sharp` 计算 `is_bright` 登记 `media_assets (status = 'active')`；
   - **第 3 届 `.txt` 编辑评价切分规则**：对 2 份第 3 届编辑评价 `.txt` 自动探测 `GB18030/UTF-8` 编码，按作品标题锚点（与阶段一第 3 届定稿作品标题清单对齐，支持 `《篇名》` 及标题独占行切分）拆分为逐篇评议块，映射写入对应 `event_judges`（第 3 届编辑评价匿名槽位）与 `reviews`；未命中标题的残余片段写入预览报告告警区交 `overrides.yaml` 绑定；
   - **`.xlsx` 批量解析与 PII 强制清洗**：
     - 凡包含 `QQ` / `QQ号` 列（如 `决赛名单.xlsx`、`破晓一/二轮统计.xlsx`、`2022/2024/2026` 收集表）在解析期立即丢弃整列，**禁止写入中间导入包或数据库**；
     - 自动识别并跳过第 9 届 8 份 NLP 词频表与跨目录重复表格副本；按四类规则结构化转换其余表格：

| 表格类型 | 典型来源与实测特征 | 解析规则与目标表 |
| --- | --- | --- |
| 常规评议与吐槽表 | 第 4–10 届评议表（含 `'吐槽和其他'` Sheet、第 8 届空列占位隔行评委表） | 按 `06` R4 协议剔除空占位列识别作品行与评委马甲列，入库 `event_judges`、`reviews`、`review_postscripts`；原表未区分三态投票意向时 `pass_vote` 置为 `NULL` |
| 转置表与 1–3 届旧表 | 第 4 届 `2021冬活评议表.xlsx`（`评议者\作品` 转置矩阵）；第 1–3 届（`大众/乐乎热度`、`评审团票`、`评委观点 1..N`） | 转置表先做行列转置再入库；第 1–3 届 `评委观点 1..N` 映射为历史匿名评委槽位（`评委观点 1` 等），**其确定性主键必须强制拼接 `event_slug` 前缀（`${event_slug}:anon_judge:${slotIndex}`）防止跨届主键碰撞**；旧大众热度与总分仅写入 `manual_result_label` / 活动备注而不引入新评分系统（D24） |
| 危机合约 / 转生词条表 | `人月计划`、二期 `舒适圈破壁机`、三期 `2026-冬季活动-异世界转生(终)` | 提取大类、词条、分值、互斥与计算规则生成只读冻结 `rule_snapshots`；已登记作品选词固化入 `event_submissions.chosen_traits_result_json` |
| 盲猜、提案、沙盒与地图表 | 2021 二段提案、历年冬活猜作者、2026 猜原作、2024 沙盒、2025 文学地图 | 转换入 `event_participations`（允许 `user_id = NULL`）与 `map_or_sandbox_meta_json`，结项冻结态兼容前端交互与单机试玩 |

3. **阶段三 · `网站残骸.xml` 归一化回填、独存文章兜底与文学时钟语料库**：
   - **精确元数据回填与嵌套评论拍平**：解析 `网站残骸.xml`，按标题/作者相似度关联补齐第 1–4 届作品的精确发布日期、早期笔名与历史读者评论（记入 `comments`）；原 WordPress 多级嵌套 `<wp:comment>`（`comment_parent > 0`）导入 `04` 单层 `comments` 表时按时间序拍平为单层回复，并在正文开头自动补注 **`@原评论者`** 保留上下文；
   - **301 重定向路径强制归一化**：提取旧站文章路径映射至 `legacy_redirects`（301）前，强制执行路径归一化——UTF-8 百分号解码（`decodeURIComponent` 统一编码）、去除尾部多余斜杠（根路径 `/` 除外）、统一路径规范，并将 WordPress 短链查询参数 **`?p=<id>`** 作为独立归一化规则键存储与匹配，防止旧外链跳转 404；
   - **XML 独存文章兜底策略**：对仅存于 `网站残骸.xml`、在本地 816 份源文件中无对应实体文档的已发布文章，逐条列出于预览报告并执行兜底分流——文学正文类直接由 WXR `<content:encoded>` 消毒转入 `works`（标记 `legacy_wxr_only` 来源），站务公告/静态页面类按 `overrides.yaml` 归入 `/salon` 历史公告或显式跳过，绝不静默丢弃；
   - **文学时钟语料库（强制绑定 `workId`）**：运行中文时刻与十二时辰正则/语义扫描器，从全部定稿正文提取含具体时刻（如 `10:31`、`凌晨三点`）或十二时辰意象句，生成静态索引文件 `literary-clock.json` 并统计 `1440` 分钟精确覆盖率，未命中精确分钟的时段统一配置回退至对应时辰意象句池。**每条语料对象必须显式包含确定性 `workId`（与该作品 26 位确定性主键 `works.id` 完全一致）**，对齐 `09` `GET /api/literary-clock` 的实时下架过滤机制（作品一旦转为 `members_only` 下架，时钟接口凭 `workId` 实时剔除，不泄露已下架作品文本）。

### R3 标准化导入包格式、防外键死锁顺序与 PITR+R2 回滚加固（D18）

`tools/legacy-migration` 输出标准目录 `bundle/`：
- `manifest.json`（版本、生成时间、校验和与各表预期行数统计摘要）
- `authors.json`、`events.json`（含 `event_tracks` 与 `event_submissions` 骨架）、`redirects.json`、`literary-clock.json`（每条含确定性 `workId`）
- `works/*.json`（含 `legacy_source_id` 确定性标识、`slug`、元数据、HTML/AST、`sidenotes_json`、关联媒体相对路径与 `media_assets` 元数据）
- `media/*`（图片与 PDF 实体）
- `reviews/*.json`、`participations/*.json`、`rule-snapshots/*.json`

服务端脚本 `apps/web/scripts/import-bundle.ts` 支持分阶段参数（`--phase=works|reviews|events`），兼容本地 `file:local.db` 与生产/预生产 Turso Cloud (`libSQL`) + R2 `powlshaw-media` 桶：
- **彻底解除外键死锁的分阶段导入顺序（P0-4）**：
  - **`P3`（`--phase=works`）**：**将全部历史活动骨架（`events`〔`active_rule_snapshot_id` 初始置为 `NULL`〕、`event_tracks`、`event_submissions` 骨架记录）前置至 `P3` 首批导入**，随后写入 `authors`、`works`、`work_authors`、`comments`、`legacy_redirects` 与媒体文件及 **`media_assets (status = 'active')`**，彻底解除 `P3 作品 → P4 评议 → P6a 特活` 的外键依赖死锁；
  - **`P4`（`--phase=reviews`）**：写入 `event_judges`、`reviews`、`review_postscripts`（依赖 `P3` 已就绪的 `events`、`works`）；
  - **`P6a`（`--phase=events`）**：写入 `rule_snapshots`、`event_participations` 及 `event_submissions.chosen_traits_result_json`；写入 `rule_snapshots` 时**严格遵守防双向外键死锁顺序**：确认 `events.active_rule_snapshot_id` 为 `NULL`（先空插/保持空）→ 写入 `rule_snapshots`（绑定 `event_id`）→ 最后回填更新 `events.active_rule_snapshot_id`。
- **远程批量吞吐、补写 `media_assets` 与断点续跑**：
  - 媒体上传采用受控并发池（`p-limit(8)`，按确定性键校验 SHA-256 幂等写入 `powlshaw-media` 桶），并**在数据库同步写入 `01` `media_assets` 表（`status = 'active'`，记录 `storage_key`、`sha256`、`mime_type`、`byte_size`、`is_bright` 与归属 `work_id`，D61）**，确保历史作品插图、`pdf_spread` 原件与 `long_gallery` 组图上线后 O(1) 鉴权与夜间按需柔化 100% 正常生效；
  - 仅在本次确实向 R2 新写入对象后（跳过已存在同键对象时不记录）追加写入导入差量清单 **`migration-r2-delta-<batchId>.jsonl`**，防止重跑时误将既有正式媒体列入回滚清单；
  - Turso 数据库写入按每批 `50–100` 条调用 `client.batch([...], 'write')` 分批提交（不开启跨全量单一大事务，防 HTTP 请求体过大或锁超时），中途网络中断可直接重跑续接。
- **确定性命名空间哈希 ID（废除易失本地 `id-map.json`，D56）**：彻底废除依赖本地易失文件 `id-map.json` 的映射方式，改用**确定性命名空间哈希 ID**——以固定命名空间常量与 `legacy_source_id` 拼接（`SHA-256("powlshaw:legacy:v1:" + entityType + ":" + legacy_source_id)`），截取前 128 bit 编码为 **26 位 Crockford Base32 类 ULID**，为 `events`、`event_tracks`、`works`、`authors`、`comments`、`event_judges`（第 1–3 届匿名评委强制带 `event_slug` 前缀防跨届碰撞）、`reviews`、`event_participations`、`media_assets` 全部赋予跨机器、跨重跑 100% 一致的确定性主键，实现真正的无状态幂等 upsert。
- **上线后人工状态扩展防回退锁（D50、D56）**：**防覆盖红线**：一旦目标记录在库中已存在人工变更或线上互动痕迹——包括老笔名已被认领（`authors.claimed_by_user_id IS NOT NULL`）或已编辑个人简介（`authors.bio_markdown` 非空且与历史默认不同）、活动说明已人工修改（`events.description` 非空且存在人工更新记录）、作品已发生线上修订（`works.version > 1` 或存在 `work_revisions`）、作品已被管理员转为 `members_only` 下架、正赛 `advancement_status` 带有人工确认标记、或历史评论/评议记录**已存在线上回复/附言/引述**——导入脚本**默认跳过覆盖这些受保护字段与记录并输出保护日志**，严禁重跑脚本冲掉上线后的社团真实数据。
- **默认状态策略与无署名保护（D04、D05、D56）**：
  - 首次导入作品设为 `visibility = 'published'`、`allow_robots_index = 0`、`version = 1`；**全部历史公开作品必须显式写入 `work_authors.is_revealed = 1`**（确保按笔名筛选、个人书房聚合与检索作者名全部可见）；
  - 所有正常历史老笔名 `claimed_by_user_id = NULL` 且 `is_claimable = 1`；**对历史无署名、佚名、集体署名或“编辑部/破晓官方”类特殊 `authors` 记录，强制写入 `is_claimable = 0`**，禁止在 `03` 自助认领页被老成员误认领串联；
  - 正赛第 1–4 届胜负与第 5 届起历史赛果映射写入 `event_submissions.advancement_status` 与 `manual_result_label`。
- **迁移前护栏与升级版 PITR + R2 协同回滚 Runbook（D56）**：
  1. **冻结阶段防误重跑护栏**：`import-bundle.ts --phase=<phase>` 启动前强制查询 `site_settings['migration.frozen_phases']`；若目标阶段（如 `'works'`、`'reviews'`、`'events'`）已登记冻结，脚本立即非零退出并阻断执行（除非管理员显式传入带二次确认日志的 `--force-unfreeze` 维护开关）；该阶段验收签收后由脚本自动将其追加写入 `migration.frozen_phases`。
  2. **导入前维护写冻结窗口**：向生产 Turso 执行导入前，强制开启短暂**维护写冻结窗口**（置 `site_settings['maintenance.write_frozen'] = '1'`，线上仅放行只读访问、阻断所有用户写接口），防止一旦触发 PITR 回滚时误吞导入窗口内产生的新增正常用户数据；导入验证通过并解冻后再恢复线上写入。
  3. **首次导入前干净基线 PITR 锚点（断点续跑严禁覆盖）**：在首次向云端 Turso Cloud (`libSQL`) 执行任意批次写入前，脚本强制获取并持久化输出当前 **Turso UTC PITR 时间戳**（精确至秒，连同 `batchId`、`manifest.json` 校验和写入本地运维日志 `migration-run-<batchId>.log`）。**若导入中途中断并执行断点续跑，脚本必须复用既有日志中首次记录的干净基线 PITR 锚点，严禁覆写为续跑时刻的半成品脏时间戳**（仅在日志末尾追加续跑记录）。
  4. **一键 PITR + R2 差量清理协同回滚步骤**：若导入中途出现严重脏数据、编码异常或非预期覆盖：① 立即中止导入脚本（保持维护写冻结态）；② 执行 `turso db create powlshaw-rollback --from-db <prod-db> --timestamp <baseline_utc_pitr>` 拉起干净基线回滚核验库并运行抽检断言；③ 核验无误后按 Turso PITR 切换/还原流程将生产库回退至该基线时间戳；④ **同步执行 R2 差量清理脚本**，读取本次导入生成的 `migration-r2-delta-<batchId>.jsonl` 清单，仅删除本次新上传的 R2 孤儿对象（不动既有对象），恢复 DB 与 R2 一致性；⑤ 调用 `POST /api/internal/revalidate` 刷新全站受影响缓存标签，解除维护写冻结并记录事故复盘后方可再次执行修正后的导入包。

## 5. 数据

本模块不拥有独立线上业务表；其导入包结构通过 Zod 校验后直接写入：
- **`01`**：`media_assets`（`status = 'active'`，覆盖历史作品插图、`pdf_spread` 原件与 `long_gallery` 组图）、`legacy_redirects`（归一化路径与 `?p=<id>`）、`search_documents`、`search_documents_fts`；
- **`03`**：`authors`（含无署名/佚名/官方稿 `is_claimable = 0` 保护）；
- **`04`**：`works`、`work_authors`（`is_revealed = 1`）、`comments`（WXR 嵌套旧评拍平为 `@原评论者` 单层）；
- **`05`**：`events`、`event_tracks`、`event_submissions`（骨架均前置至 `P3` 首批导入，解除外键死锁）、`event_judges`（1–3 届匿名评委带 `event_slug` 前缀）、`event_participations`、`rule_snapshots`（`P6a` 先空插 `active_rule_snapshot_id` → 写快照 → 回填）；
- **`06`**：`reviews`、`review_postscripts`（均允许 `user_id = NULL`，与 `04` `comments`、`05` `event_judges` 对齐，老成员后续认领笔名时前台按 `author_id` 聚合展示无需长事务回填 `user_id`）；
- **`08`**：`salon_posts`（承载 `网站残骸.xml` 独存站务公告归档，归属系统管理员或只读归档账号 `user_id`）；
- **应用静态数据**：`literary-clock.json`（每条语料强制携带确定性 `workId`，对齐 `09` `GET /api/literary-clock` 实时下架过滤）。

## 6. 权限、缓存与 SEO

- 离线工具仅在本地受控环境运行；`import-bundle.ts` 与 `verify-migration.ts` 仅限运维/管理员在维护窗口或部署阶段执行，不暴露为公网 HTTP 接口。
- 导入历史稿件后，脚本同步批量构建 `search_documents` 与 CJK Bigram `search_documents_fts`（`01`）；若配置了线上 `SITE_URL` 与 `REVALIDATE_SECRET`，向 `POST ${SITE_URL}/api/internal/revalidate` 发起一次鉴权请求批量刷新对应缓存标签（严禁在 CLI 进程内直接调用 `next/cache` 的 `revalidateTag`，D26）；除白名单索引页外，历史作品默认输出 `noindex, nofollow`（D05）。

## 7. 边界情况

1. **同名不同人的老笔名合并冲突与合写多作者拆分**：若不同届次出现重名笔名但实际为不同作者，管理员在 Stage 1 `overrides.yaml` 为其中之一显式分配带届次后缀的新 `author.slug`，避免后续认领时串号；多人合写稿依 `events_catalog.yaml` 合写规则拆分为多条 `work_authors` 关联；无署名/佚名/编辑部稿标记 `is_claimable = 0` 防止误认领。
2. **古早 `.doc` 编码混杂、公式嵌入 OLE 对象与 Word 文本框**：LibreOffice 转 `.docx` 失败的文件记录在 `migration_manifest_preview.html` 异常清单，由管理员手工重存或截图转 `long_gallery` 后通过 `overrides.yaml` 纳入；`.docx` 内的 `w:txbxContent` 文本框与 `m:oMath` 公式由 OOXML 预扫提取并标示核对，防止 `mammoth` 静默丢失。
3. **跨阶段分批导入关联键与防死锁校验**：`P3` 首批先导入全部历史活动骨架（`events`、`event_tracks`、`event_submissions`），彻底消除 `P3 → P4 → P6a` 外键死锁；`P4` 导入评议前仍校验对应 `works` 与 `events` 已存在；`P6a` 写 `rule_snapshots` 严格遵守“先空插 `active_rule_snapshot_id` → 写快照 → 回填”顺序。
4. **`网站残骸.xml` 独存文章与特殊 URL**：仅存于 XML 而无本地文件的已发布文章由兜底策略转入 `works`（标记 `legacy_wxr_only`）或经 `overrides.yaml` 分流；含中文百分号编码、尾斜杠或 `?p=<id>` 查询串的旧链接全部经路径归一化入库 `legacy_redirects`。

## 8. 验收标准

### 8.1 自动化断言脚本清单（`apps/web/scripts/verify-migration.ts`）

每轮 Preview 与生产导入完成后，必须自动执行 `verify-migration.ts` 并要求全部断言 `0` 失败：
- [ ] **行数与校验和对账**：`events`、`event_tracks`、`works`、`authors`、`work_authors`、`comments`、`event_judges`、`reviews`、`event_submissions`、`event_participations`、`rule_snapshots`、`legacy_redirects`、`media_assets` 实际入库行数与 `bundle/manifest.json` 100% 一致；
- [ ] **外键与引用完整性**：全库 `PRAGMA foreign_key_check` 返回空集；`events.active_rule_snapshot_id` 非空项全部精准指向对应 `rule_snapshots.id`；`P3 → P4 → P6a` 顺序执行零外键死锁；
- [ ] **媒体资产 O(1) 鉴权与亮度标记就绪率 100%**：每篇图文稿、`pdf_spread` 与 `long_gallery` 引用的全部媒体键均已在 `media_assets` 中登记且 `status = 'active'`、`is_bright IN (0, 1)` 准确回填（正文白底插图 `<img>` 同步带 `data-bright`），抽检 R2 `HEAD` 存在率 100%；
- [ ] **历史公开态与无署名保护**：全部历史公开作品 `work_authors.is_revealed = 1` 覆盖率 100%；全部无署名/佚名/官方稿 `authors.is_claimable = 0`；第 1–3 届匿名评委 `event_judges` 主键无跨届碰撞；
- [ ] **分级 PII 零高危残留**：全量扫描导入包 JSON、正文、脚注、批注与库内记录，高危 PII（QQ/手机号/系统实名元数据）命中数为 `0`，第 9 届 8 份词频表未误入作品或评议表；
- [ ] **WXR 归一化与单层评论校验**：`legacy_redirects` 源路径无未解码乱码、无多余尾斜杠、无重复键且抽检 `?p=<id>` 规则命中 301；历史嵌套旧评已拍平为单层且携带 `@原评论者` 前缀；
- [ ] **文学时钟 `workId` 完整性**：`literary-clock.json` 中 100% 语料条目均携带非空 `workId` 且全部存在于 `works.id` 中；模拟下架某作品为 `members_only` 后，`GET /api/literary-clock` 实时过滤不返回该作品句子；
- [ ] **确定性主键、防覆盖锁与冻结护栏回归**：清空本地状态重复导入两次主键与行数 100% 一致；模拟修改受保护字段后重跑不被覆盖；验证 `site_settings['migration.frozen_phases']` 阻断误重跑。

### 8.2 人工与运维演练验收项

- [ ] 对源目录只读运行 Stage 1 干跑（读取 `events_catalog.yaml` 并通过 `node-unrar-js` 内存提取 `第四届破晓.rar` 内 3 篇散落外稿件），输出含源清单、高/低危 PII 分级、OOXML 文本框/公式命中、XML 独存文章分流与排除原因的 `migration_manifest_preview.html`，零源文件被改动且 `overrides.yaml` 修正后再次干跑结果一致。
- [ ] 随机抽检 50 篇已导入正文（覆盖 `.docx`、含文本框/公式稿、`.doc`、`.rtf`、图文稿、PDF、组图与第 3 届 `.txt` 评议）：零乱码字符、居中诗行与脚注 `sidenotes_json` 完整对应，内嵌图片正常加载；中文段落弯引号、破折号与省略号在 `:lang(zh)` 下全部落入 `PS-CJK-Punct`，纯英文/带变音拉丁/非拉丁外文段（按去空白标点有效字符判定）自动标注对应 `lang` 属性且无中英混排段被误标（D34）。
- [ ] 导入的历届评议表能在 `/events/[slug]/reviews` 正常切换三视角展示，历史正赛入围标记准确且未误自动覆盖人工确认规则。
- [ ] 在 Preview 环境完整演练一次**维护写冻结 → 中途断网续跑（验证不覆盖首次干净 PITR 基线锚点）→ Turso PITR 回滚 + R2 差量清单 `migration-r2-delta-*.jsonl` 孤儿对象清理 → 缓存刷新**闭环，确认数据库与 R2 对象均恢复至导入前干净基线。

## 9. 相对 V4 / V5.5 的变更

1. **实测全盘深扫、纯 WASM 解包与表头脱敏（D24）**：按 `2026-12-01` 实测校准为 816 份常规文件（其中 `.xlsx` 84 份）+ 10 份隐藏锁文件；`第四届破晓.rar` 改用纯 WASM `node-unrar-js` 按 `GB18030` 内存提取 3 篇散落外稿（规避 Windows 命令行中文编码截断），第 7 届加密 `.rar.hxd` 跳过取同目录解密稿；剔除 `QQ` 隐私列并扩展正文、批注与 OOXML 文档属性的隐私深扫。
2. **本地离线转换、云端分批导入与上线后防覆盖锁（D16、D26、D50）**：剥离生产环境对 LibreOffice 的依赖，工具置于 `tools/legacy-migration`（不进线上函数），通过 `import-bundle.ts` 受控并发写入 Turso Cloud (`libSQL`) 与 R2 `powlshaw-media` 桶、经 `/api/internal/revalidate` 刷新缓存，并锁死上线后对人工认领、新修订及 `members_only` 下架状态的防回退保护。
3. **分阶段提前介入（D18、D50）**：拆分为 `P3 → P4 → P6a` 分步导入，使后续开发期即使用真实历史数据验证。
4. **对齐公开、默认 `noindex` 与单档下架（D04、D05、D22）**：导入作品全部置 `published` 且 `allow_robots_index = 0`，下架操作统一限定为「转 `members_only`」且级联收拢摘句与检索。
5. **明确通过票空值处理（D09）与可复现修正文件**：原表格未区分三态投票意向时置 `pass_vote = NULL`；增加 `overrides.yaml` 保证人工校订可重跑复现。
6. **V5.6 确定性哈希主键、扩展防覆盖锁与 PITR 回滚护栏（D56）**：
   - 废除易失本地 `id-map.json`，改用固定命名空间 + `legacy_source_id` 的 SHA-256 截断映射 26 位 Crockford Base32 类 ULID，为 `works`、`authors`、`comments`、`reviews`、`event_participations` 全部赋予无状态确定性主键；
   - 明确全部历史公开作品写入 `work_authors.is_revealed = 1`，并将防覆盖锁扩展至 `authors.bio_markdown`、`events.description` 与已存在线上回复的评论/评议记录；
   - 新增迁移前 Turso UTC PITR 时间戳强制记录、`site_settings['migration.frozen_phases']` 防误重跑护栏与一键 PITR 回滚 Runbook。

### 相对 V5.6 的变更（V5.7 修订要点）

1. **历史迁移外键死锁修复与补写 `media_assets`（P0-4）**：
   - 将全部历史活动骨架（`events`、`event_tracks`、`event_submissions`）前置至 `P3` 首批导入，彻底解除 `P3 作品 → P4 评议 → P6a 特活` 外键死锁；在 `P6a` 写入 `rule_snapshots` 时显式遵守“先空插 `active_rule_snapshot_id` → 写快照 → 回填”防死锁顺序；
   - 在 `§5` 目标导入表清单与上传流水线中显式补全 `media_assets (status = 'active')` 写入，确保历史作品插图、`pdf_spread` 与 `long_gallery` 上线后 O(1) 鉴权 100% 正常访问。
2. **历史迁移盲区补全与 WXR 归一化（P1-3）**：
   - 新增静态 `events_catalog.yaml` 规范（声明 10 届主赛及历年特活正式元数据、父子关系与合写多作者拆分规则）；第 1–3 届匿名评委确定性主键强制拼接 `event_slug` 前缀防跨届碰撞；补充第 3 届 `.txt` 评议切分规则；
   - `网站残骸.xml` 301 重定向强制路径归一化（UTF-8 解码、去尾斜杠、独立匹配 `?p=<id>`），嵌套旧评论拍平为 `@原评论者` 单层回复，并明确 XML 独存文章兜底策略；
   - 增加 OOXML 预扫提取 `w:txbxContent` 文本框与 `m:oMath` 公式防 `mammoth` 静默丢失；`lang="en"` 改以去空白标点后的有效字符为分母并覆盖带变音拉丁/非拉丁语种；
   - 为历史无署名/佚名稿增加 `is_claimable = 0` 保护防误认领串联；QQ 号正则扫描改高/低危分级防误报疲劳；
   - 在 `literary-clock.json` 明确每条语料必须包含确定性 `workId`（对齐 `09` `GET /api/literary-clock` 实时下架过滤）。
3. **PITR + R2 协同回滚加固与全量自动化校验脚本（P1-3）**：
   - 升级 PITR 回滚 Runbook：增加导入前维护写冻结窗口、断点续跑严禁覆盖首次导入前干净基线 PITR 锚点、回滚同步按 `migration-r2-delta-<batchId>.jsonl` 清单清理 R2 差量孤儿对象；
   - 在 `§8` 补齐全量自动化 `verify-migration.ts` 断言脚本清单。

## 10. 相对 V5.7 的变更（V5.8 修订要点）

1. **全套规格版本基线对齐（Phase 0 V5.8 冻结）**：与 `00–09` 同步锁定至 V5.8 终审冻结版，50 张表确定性写入顺序、`events_catalog.yaml`、OOXML 文本框/公式预扫与 PITR + R2 差量回滚护栏保持完整闭环。

## 11. 相对 V5.8 的变更（V5.9 修订要点）

1. **历史插图亮度检测回填与字段名对齐（D61）**：离线提取历史 Word 插图与 `long_gallery` 组图时同步经 `sharp` `stats()` 计算 Rec.709 平均亮度与边缘白底占比回填 `01` `media_assets.is_bright`（并对亮图正文 `<img>` 注入 `data-bright`，在 P3 样本上核验校准阈值）；顺带将 `§4 R3` 中旧列名表述 `object_key` / `size_bytes` 对齐 `01 §5.6` 权威字段名 `storage_key` / `byte_size`。
