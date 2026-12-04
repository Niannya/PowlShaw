# 03 成员身份、多马甲隔离、个人主页与站内信箱（V6.0.0）

> 阶段：账号/笔名/书房骨架 P2；私密抽屉与信箱 P5 ｜ 依赖：01、02 ｜ 关联决策：D04、D05、D10、D15、D17、D26、D35、D40、D48、D55、D59、D63–D65
> 状态：draft (2026-12-04) ｜ 取代：`v5/03-identity-authors.md`（V6 变动见 `CHANGELOG-v6.0.0.md`）

## 1. 目标与范围

本模块管理受邀成员的账号生命周期、多笔名与严格隔离马甲机制、历史笔名认领、个人书房公开面、本人私密抽屉以及站内信箱通知流。

**不在本模块范围**：会话底层 Cookie 与防暴力破解机制归 `01`；作品点格子原始数据归 `04`；提问箱投递与答复流程归 `06`；共读划线原始数据归 `07`。

## 2. 使用场景

1. 作为社团新人，我要凭管理员签发的招新邀请码注册账号，并创建自己的第一个公开笔名。
2. 作为忘记密码的成员，我要向管理员索取 15 分钟一次性重置口令，离线接收后在登录页重设密码。
3. 作为想匿名尝试新文风的作者，我要创建一个「严格隔离」马甲，使其在书房、作品、RSS 与检索中不与主号产生任何关联暴露。
4. 作为往届老成员，我要在书桌检索历史未认领笔名并发起认领申请，由管理员核准后将旧作归入个人书房。
5. 作为创作者与读者，我要通过顶栏未读数小印进入 `/inbox`，及时查看评议、引述、附言、提问与气泡回应。

## 3. 界面

### 3.1 登录、邀请注册与口令重置

- `/login`、`/register`（仅支持携带有效 `invite_codes.code` 注册）、`/reset-password`（输入用户名 + 管理员签发的一次性口令 + 新密码）。采用外刊 12 栏网格居中 4 栏（移动端 4 栏满宽）排印式表单（单底线输入框 + `1px` 直角主操作框，校验错误采用全角 `！` 前导符 + `--accent-vermilion-ink` 朱砂墨、成功反馈采用 `✓` + `--ink-primary` 主墨，严禁引入绿色提示，D35、D40、D59），无第三方 OAuth 入口。

### 3.2 个人书房（`/authors/[slug]`）

采用内书层双层和纸浮动书页（遵循 `02` 文库本开本天头 `3 --lh`、地脚 `4 --lh`、书口左右 `4rem`〔移动端 `1.25rem`〕留白，D64），页面主体及全部四个公开分区保持**纯无状态 `'use cache'`**（服务端渲染阶段绝不读取会话 Cookie）：
- **刊头与五签分栏导航（防长屏滚读疲劳，D65）**：
  - 刊头排印笔名（展示明朝体）与简介（Markdown 渲染）；右上角带锁微签 `[私密抽屉 · 仅自己可见]`（跳往 `/desk/drawer` 或就地展开抽屉面板）**严禁在 SSR 阶段混入公共缓存**，改由客户端挂载后**先检测极轻非敏感存在标志 Cookie（如 `ps_logged_in=1`，非 `HttpOnly`、仅布尔态且不含任何用户标识）——仅已登录用户才按需请求 `GET /api/private/author-ownership/[slug]`（强制 `withPrivateNoStore()`）**校验归属后动态渲染，既彻底杜绝登录态缓存污染，又省去 95%+ 匿名访客的无效无缓存 Serverless 调用。若该笔名属 `public_grouped` 且同账号下另有其他公开分组笔名，可温和列示关联马甲链接；若为 `strictly_isolated`，不渲染任何关联链接。
  - 刊头下沿设置纯客户端无状态切换的 `IndexTab` 五签栏：**`总览 ｜ 作品年表 (N) ｜ 评议专栏 (N) ｜ 阅读档案 ｜ 提问箱`**（零会话依赖、100% 保持 `'use cache'`）；默认「总览」态下每个非空分区精选展示最新前 **`6` 条**记录并附 `[ 展开全部 N 条 → ]`（点击即切入对应单区完整视图），消除多产十年作者页面的超长滚屏疲劳。
- **四个公开分区**（全部查询强制校验未揭面隔离：作品关联须附加 `work_authors.is_revealed = 1` 且 `works.visibility = 'published'`，提问箱须 `status = 'answered_public'`，未揭面作品暂存的 `answered_held` 答复绝不提前出现在书房，D48）：
  1. **创作与特活履历年表**：按年份倒序以 `WorkIndexRow` 陈列已揭面公开作品及参与过的正赛/特活微印记，不显示胜率、排名或阵营对决票数/积分数值（D30）。
  2. **历届评议专栏**：自动聚合该笔名在历届活动中以 `author_id` 关联公开的评议条目（排除 `deleted_at IS NOT NULL` 软删项）。
  3. **点格子阅读档案墙**：基于 `04` `work_marks` 与 `07` `reading_essays`，提供 `1px` 方格墙与纯文字列表双视图，展示 `想读 / 在读 / 已读` 记录、个人高频标签与公开长篇书评；**移动端（`< 640px`）Bangumi 风格点格子方格墙与状态切换控件须满足 `min-width: 44px; min-height: 44px` 触控热区规范**（视觉方格可保持紧凑排印，通过透明内边距或交互热区容器补足 `44×44px` 可触控面积，避免窄屏误触）。
  4. **原生和纸个人提问箱**：嵌入 `06` 提问箱模块，仅展示 `status = 'answered_public'` 的 `Q / A` 信笺对（含该作者在创作谈揭面后已公开的指定问答）；若该笔名 `askbox_enabled = 0` 则隐藏投递表单仅保留历史已答信笺或提示已关闭（D55）。
- **书房空状态规范**：当上述任一公开分区暂无可展示数据时，统一以克制的排印空态占位文案呈现（如「暂无已揭面公开作品」「尚未留下公开评议」「暂无阅读记录」「提问箱暂未收到公开答复」，字色 `--ink-muted`，`1px` 细线收尾），不渲染无意义大块留白或占位插画；若新笔名全部四分区均为空，仅在刊头下方简洁提示「书房尚在整理中」。

### 3.3 本人私密抽屉（`/desk/drawer`）

仅登录本人可见，以 `1px` 细线标签页收纳三类私有资产：
- **未发布草稿**：`draft` 与 `pending_review` 状态作品。
- **全站划线与气泡笔记库**：聚合自己在单篇作品与共读书籍中留下的全部 `private_self` 与 `co_reading_shared` 气泡，支持按书/篇名与关键词检索。
- **提问箱待答队列**：收到的未回答提问（支持撰写回复后公开上墙，或归档隐藏）。

### 3.4 站内信箱（`/inbox`）与顶栏未读小印

- 全局主报头右侧高频操作组（`[ 检索 ⌘K ] · [ 信箱 N ] · [ 书桌 ]`，对齐 `02` D60、D63 外刊零图标纯排印规范）在有未读时呈现 `[ 信箱 3 ]`（无未读时仅显 `[ 信箱 ]`，不渲染红点噪音）。
- `/inbox` 提供：`[全部]` / `[未读]` 切换、按名下笔名过滤索引签（`IndexTab`，D40）、`[全部标为已读]` 按钮，以及通知列表（每条含触发者展示名、事件动作、对象标题链接、**列表端截断 50 字摘要〔数据库 `excerpt` 库存上限 ≤ 100 字〕**与相对时间）。顶部右侧提供 `[个人通知 RSS]` 设置抽屉（可开启/复制/重置带随机密钥的订阅链接，并支持为单个笔名独立签发隔离 RSS 令牌）。

## 4. 交互与业务规则

### R1 账号角色、邀请、改密、封禁/停用与先审开关

- 角色三级权限：`member`（受邀成员）< `curator`（策划人，可创建配置活动与评议）< `admin`（管理员，全站治理与签发重置口令）。
- **账号状态机（`users.status`）**：显式定义三态 `active | suspended | deactivated`（与既有 `is_active` 协同：`active` 对应 `is_active = 1`，`suspended` 与 `deactivated` 均对应 `is_active = 0`，仅 `status = 'active'` 允许登录、续期会话与拉取个人通知 RSS）。
- **邀请码原子核销注册**：注册事务内严禁「先查后改」，必须执行单条条件原子更新：
  ```sql
  UPDATE invite_codes
  SET used_count = used_count + 1
  WHERE code = ? AND used_count < max_uses AND (expires_at IS NULL OR expires_at > ?)
  ```
  严格校验 `rowsAffected === 1`（若为 `0` 则回滚事务并拒绝注册），防止并发竞态导致邀请码超发，通过后在同一事务内创建用户与初始笔名。
- **成员自助改密**：已登录成员在书桌账号设置中提交原密码与新密码；服务端先校验原密码（`scrypt` 校验失败计入 `01` `auth_rate_limits`），通过后在同一短写事务内更新 `users.password_hash`，并**吊销除当前会话外的全部既有 `sessions`**（`DELETE FROM sessions WHERE user_id = ? AND id != ?`），确保旧设备/疑似泄露会话立即失效而当前操作不掉线。
- **口令重置**：成员遗忘密码时，管理员在 `/desk/admin` 为目标用户生成 12 位高熵一次性口令，服务端存其哈希至 `users.reset_token_hash` 并设 `reset_expires_at = now + 15min`，明文仅向管理员展示一次以便经私聊转交；成员提交重置后立即清空该令牌并作废该账号全部既有 `sessions`。
- **账号封禁（`suspended`）与退社软注销 / 匿名化归属规则（`deactivated`）**：
  - 管理员执行**封禁（`status = 'suspended'`）**或响应成员退社执行**软注销（`status = 'deactivated'`）**时，均须在**同一短写事务内**原子执行：① 更新 `users.status = 'suspended' | 'deactivated'` 且同步置 `users.is_active = 0`；② **立即踢出该用户全部 `sessions`**（`DELETE FROM sessions WHERE user_id = ?`）；③ 清空 `users.inbox_rss_token_hash = NULL` 以及名下笔名的 `authors.inbox_rss_token_hash = NULL`；④ **清空 `users.reset_token_hash = NULL, users.reset_expires_at = NULL`**（阻断停用/封禁前已签发口令在有效期内复活账号）；⑤ **自动驳回该用户全部 `status = 'pending'` 的历史笔名认领申请**（置 `status = 'rejected'` 并记录审批时间）。其中 `suspended` 为可逆治理状态，管理员解封后可恢复为 `active`（不自动恢复旧会话与旧 RSS 令牌，需成员重新登录与重新生成）。
  - **退社软注销与匿名化归属边界（`deactivated`）**：由于已发布作品、评议、活动记录构成社团公共编年档案，**严禁物理 `DELETE users` 破坏外键完整**；账号置为 `deactivated` 后保留脱敏占位账号行（永久不可再登录），按成员退社意愿执行匿名化归属处理：① 可选清空名下笔名简介（`bio_markdown = ''`）与关闭个人提问箱（`askbox_enabled = 0`）；② 由管理员将名下笔名解除 `claimed_by_user_id = NULL` 转为归档历史笔名（原署名归属仍保留于 `work_authors` / `reviews` 编年档案中，不割裂历史文献）；③ 名下已发布作品的公开撤回统一按 `04` D22 协商转为 `members_only`，同步失效对应 `author:{slug}` 及全站归档缓存。
- **账号级先审开关（D15）**：`users.require_pre_review` 默认 `false`（交稿/改稿即时发布）；管理员可针对特定新号或特殊情况设为 `true`，使其作品提交后进入 `pending_review` 队列待审核。

### R2 多笔名与严格隔离马甲（防泄露全平面约束）

一个 `user` 可拥有多个 `authors` 记录；每个笔名独立配置 `link_visibility`（`public_grouped` 或 `strictly_isolated`）。当笔名设为 `strictly_isolated` 时，除 `admin` 在后台治理与反自投后端校验（`05`/`06`）外，以下 **13 个暴露面** 禁止出现任何关联痕迹（D48）：

| 暴露面 | 防护规则 |
| --- | --- |
| 1. 个人书房页 | 隔离马甲拥有独立 URL，页面不显示主号或同账号其他笔名列表。 |
| 2. 作品署名与合署 | 仅读取 `work_authors` 中的 `author_id` 展示，不附带账号级标识。 |
| 3. 评议马甲与专栏 | 隔离马甲不得默认继承主号的评议马甲记录，也不在主号评议专栏聚合。 |
| 4. RSS / Atom 订阅 | `/authors/[slug]/feed.xml` 仅查询该 `author.id`，不含跨笔名条目；个人通知 RSS 默认排除 `strictly_isolated` 笔名通知（见 R4）。 |
| 5. 全文检索 | `search_documents` / `search_documents_fts` 不写入 `user_id`；搜索主笔名不召回隔离马甲作品。 |
| 6. 动态 OG 图 | `next/og` 渲染只读取作品关联笔名的 `display_name`。 |
| 7. 站内信箱通知 | 收到的通知仍投递至主账号 `recipient_user_id`，但按 `recipient_author_id` 标记归属并在界面分区提示；当该用户以隔离马甲触发他人通知时，`actor_display` 仅写入该隔离马甲名。 |
| 8. 点格子阅读墙 | `work_marks` 若绑定 `author_id` 公开展示，仅展示到对应的笔名书房。 |
| 9. 共读气泡署名 | `margin_bubbles` 展示作者自选的当前 `display_name`，不附带其他笔名列表。 |
| 10. API JSON 序列化器 | 公开与成员接口统一通过白名单 DTO，严禁序列化 `user_id` 与 `claimed_by_user_id`。 |
| 11. HTML / DOM | 页面源代码、RSC Payload 与 DOM 属性禁止输出 `data-user-id` 等隐藏标识。 |
| 12. 服务端缓存键与联动失效 | 缓存标签严格按 `author:{slug}` 切分，不共享 `user:{id}` 级公共缓存；**当成员切换任一笔名的 `link_visibility`（或历史笔名认领获批生效）时，服务端必须联动失效该笔名自身 `author:{slug}` 以及同账号下其余全部 `public_grouped` 书房的 `author:{other_slug}` 缓存标签**，杜绝旧关联链接残留在缓存页面中。 |
| 13. `(作者)` 身份徽标反向推断 | 全站文末评论、评议附言与讨论帖的 `(作者)` 标识严禁根据 `session.user_id === workOwnerUserId` 自动点亮，**仅当发言显式选用的 `author_id` 匹配该作品已揭面的 `work_authors.author_id`（或未揭面期作者主动勾选以 `#阶段编号` 匿名身份发言）时才打标**，杜绝用主号在自己隔离马甲作品下互动时当场掉马。 |

### R3 历史笔名自助认领

- 离线迁移导入的老笔名初始 `claimed_by_user_id = NULL`。
- 登录成员可在 `/desk/claims` 搜索未认领笔名，勾选确认名下代表作、填写认领说明（`proof_note`），并**支持在认领表单中预选“认领后设为 `strictly_isolated`”（`requested_link_visibility`，默认为 `public_grouped`）**，避免历史笔名默认以 `public_grouped` 获批瞬间就在公开书房暴露与当前主号的关联。`pen_name_claims` 上建立部分唯一索引 `(user_id, author_id) WHERE status = 'pending'`，防止同一用户对同一笔名并发或重复提交多条待审申请（被驳回后允许补充证据再次提交）。
- 管理员核准时，必须在同一短写事务内对 `authors` 执行条件原子更新并同步落盘申请人预选的 `link_visibility`：
  ```sql
  UPDATE authors
  SET claimed_by_user_id = ?, link_visibility = ?
  WHERE id = ? AND claimed_by_user_id IS NULL
  ```
  严格校验 `rowsAffected === 1`（若为 `0` 说明已被他人抢先核准，立即回滚并报错）；随后将当前申请置为 `status = 'approved'`，**并自动驳回同 `author_id` 下其余所有 `status = 'pending'` 的认领申请**（更新 `status = 'rejected'`、`reviewed_by_id`、`reviewed_at`），最后分别为获批者与被自动驳回者写入 `claim_decided` 站内通知并刷新对应 `author:{slug}`（若获批为 `public_grouped`，同步联动刷新同账号其余 `public_grouped` 书房的 `author:{other_slug}`）缓存。若某老笔名实际存在同名不同人情况，管理员可先在后台拆分作品归属后再核准。

### R4 站内信箱与个人通知 RSS（D10、D17）

- **触发来源**：
  - `work_reviewed`：作品收到新评议（发给作品作者）。
  - `review_cited`：自己的评议被同僚划词引述（发给被引述评委）。
  - `postscript_added`：评议收到新附言（发给主评评委及对应作品作者，排除触发者本人）。
  - `askbox_question`：个人提问箱或指定作品创作谈收到新问题（发给目标作者；投递与 `/inbox` / 个人 RSS 查询均实时按 `06` `askbox_mutes` 执行 `NOT EXISTS` 过滤）。
  - `bubble_replied`：共读气泡收到回应（发给气泡发起人）。
  - `comment_replied`：文末评论被回复（发给被回复评论作者，或主楼作者）。
  - `salon_replied`：讨论室帖子收到新回复（发给帖主）。
  - `claim_decided`：历史笔名认领申请获批或驳回（发给申请人）。
  - `event_deadline_reminder`：活动截稿/截票临近或到达软提醒（由 `05` `GET /api/internal/cron/events-tick` 发给策划人）。
- **轮询与未读更新（D17）**：不引入 WebSocket；未读数小印在路由切换、页面重新获得焦点（`visibilitychange` / `focus`）以及信箱标为已读后重新拉取 `/api/private/inbox/summary`。
- **个人通知 RSS（隔离与脱敏加固）**：
  - 用户在 `/inbox` 开启并生成 32 字节随机密钥（数据库存 SHA-256 哈希，明文只在创建/重置时展示一次）。
  - 账号级订阅端点 `GET /api/inbox/rss/[token]`（匹配 `users.inbox_rss_token_hash`）**默认排除 `recipient_author_id` 指向 `strictly_isolated` 隔离马甲的通知**，避免外部 RSS 阅读器意外暴露隔离马甲动态；同时支持用户按单个笔名独立签发专属 RSS 令牌（哈希存于 `authors.inbox_rss_token_hash`），供该笔名（含隔离马甲）在独立阅读器中单独订阅。
  - 输出最近 50 条通知前，服务端对目标对象执行实时状态校验（含对 `target_type = 'askbox'` 实时联查 `06` `askbox_mutes` `NOT EXISTS` 过滤已静默屏蔽的提问者），**剥离 `members_only` 受限对象、未揭面受限对象以及已删除/软删对象的摘要文本与敏感元数据**（仅保留通用安全提示或跳转提示，不包含私密作品全文或匿名提问敏感元数据）。
- **分批受控清理策略**：弃用常驻后台守护进程与重复清理入口，统一收口至 `01` 每日灾备核验后的受控端点 **`POST /api/internal/cleanup-expired`**（受当日备份成功门闩 `backup.last_verified_at` 保护），按 **`LIMIT 500` 分批循环删除**「已读且超过 180 天」、「单用户超出 1000 条的最旧已读记录」以及「未读超过 365 天」的历史通知，避免单次大事务锁表或触发 Serverless 超时。

## 5. 数据

本模块拥有 6 张核心业务表（全部外键均显式声明 `ON DELETE` 策略）：

### 5.1 `users`（受邀成员账号表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `username` | TEXT | UNIQUE NOT NULL | 登录用户名（小写校验） |
| `password_hash` | TEXT | NOT NULL | Node 原生 `node:crypto` `scrypt` 密码哈希（零原生编译依赖） |
| `role` | TEXT | NOT NULL DEFAULT `'member'` | `'member' \| 'curator' \| 'admin'` |
| `status` | TEXT | NOT NULL DEFAULT `'active'` | `'active' \| 'suspended' \| 'deactivated'`（仅 `'active'` 允许登录与 RSS 拉取；封禁/退社时事务内踢出会话并清空令牌） |
| `require_pre_review` | INTEGER | NOT NULL DEFAULT 0 | 新号可选先审开关（D15） |
| `reset_token_hash` | TEXT | NULLABLE | 一次性重置口令 SHA-256 哈希（封禁/停用时同步清空） |
| `reset_expires_at` | TEXT | NULLABLE | 口令过期 UTC 时间（封禁/停用时同步清空） |
| `inbox_rss_token_hash` | TEXT | UNIQUE NULLABLE | 账号级个人通知 RSS 令牌哈希（默认排除隔离马甲） |
| `is_active` | INTEGER | NOT NULL DEFAULT 1 | 与 `status` 协同布尔镜像（`active` 为 `1`，`suspended`/`deactivated` 为 `0`） |
| `created_at` | TEXT | NOT NULL | UTC ISO 时间 |

### 5.2 `sessions`（登录会话表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `user_id` | TEXT | NOT NULL FK → `users.id ON DELETE CASCADE` | 所属账号 |
| `token_hash` | TEXT | UNIQUE NOT NULL | Cookie 令牌的 SHA-256 哈希 |
| `expires_at` | TEXT | NOT NULL | 会话过期 UTC 时间 |
| `created_at` | TEXT | NOT NULL | 创建时间 |

索引：`idx_sessions_user_id (user_id)`、`idx_sessions_expires_at (expires_at)`。

### 5.3 `invite_codes`（招新邀请码表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `code` | TEXT | UNIQUE NOT NULL | 邀请码字符串（如 `PS-2026-AUTUMN-XXXX`） |
| `created_by_id` | TEXT | NOT NULL FK → `users.id ON DELETE RESTRICT` | 签发管理员 |
| `batch_label` | TEXT | NOT NULL | 招新批次标签（如 `2026秋招新`） |
| `max_uses` | INTEGER | NOT NULL DEFAULT 1 | 最大可用次数 |
| `used_count` | INTEGER | NOT NULL DEFAULT 0 | 已使用次数（条件原子递增） |
| `expires_at` | TEXT | NULLABLE | 过期时间 |
| `created_at` | TEXT | NOT NULL | 创建时间 |

### 5.4 `authors`（笔名与马甲档案表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `slug` | TEXT | UNIQUE NOT NULL | 书房 URL 标识 |
| `display_name` | TEXT | NOT NULL | 公开笔名 |
| `bio_markdown` | TEXT | NOT NULL DEFAULT `''` | 个人简介 |
| `claimed_by_user_id` | TEXT | NULLABLE FK → `users.id ON DELETE SET NULL` | 未认领历史笔名为 `NULL` |
| `is_claimable` | INTEGER | NOT NULL DEFAULT 1 | 历史无署名/佚名/官方公共占位笔名置 `0`（对齐 `10`），禁止在 `/desk/claims` 发起认领 |
| `link_visibility` | TEXT | NOT NULL DEFAULT `'public_grouped'` | `'public_grouped' \| 'strictly_isolated'` |
| `allow_robots_index` | INTEGER | NOT NULL DEFAULT 0 | 是否允许搜索引擎收录书房（D05，默认关闭，全站与 `09` 统一字段名） |
| `askbox_enabled` | INTEGER | NOT NULL DEFAULT 1 | 是否开启个人提问箱防骚扰总开关（支撑 `06`，D55） |
| `askbox_allow_anonymous` | INTEGER | NOT NULL DEFAULT 1 | 是否允许**已登录成员**勾选对作者匿名投递（`0` 为仅限实名提问；全站提问箱均须登录 `member` 以保障溯源与静默拉黑，支撑 `06`，D55） |
| `inbox_rss_token_hash` | TEXT | UNIQUE NULLABLE | 单笔名独立通知 RSS 令牌 SHA-256 哈希（支持隔离马甲独立订阅） |
| `created_at` | TEXT | NOT NULL | 创建时间 |

索引：`idx_authors_claimed_by (claimed_by_user_id)`、`idx_authors_display_name (display_name)`。

### 5.5 `pen_name_claims`（历史笔名认领申请表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `user_id` | TEXT | NOT NULL FK → `users.id ON DELETE CASCADE` | 申请人 |
| `author_id` | TEXT | NOT NULL FK → `authors.id ON DELETE CASCADE` | 目标老笔名 |
| `target_work_ids_json` | TEXT | NOT NULL DEFAULT `'[]'` | Zod `z.array(z.string())`（申请人确认的代表作 ID） |
| `requested_link_visibility` | TEXT | NOT NULL DEFAULT `'public_grouped'` | 申请人预选认领后的隔离模式（`'public_grouped' \| 'strictly_isolated'`） |
| `proof_note` | TEXT | NOT NULL | 认领说明 |
| `status` | TEXT | NOT NULL DEFAULT `'pending'` | `'pending' \| 'approved' \| 'rejected'` |
| `reviewed_by_id` | TEXT | NULLABLE FK → `users.id ON DELETE SET NULL` | 审批管理员 |
| `reviewed_at` | TEXT | NULLABLE | 审批时间 |
| `created_at` | TEXT | NOT NULL | 申请时间 |

部分唯一索引：`uniq_pen_name_claims_pending ON pen_name_claims (user_id, author_id) WHERE status = 'pending'`；辅助索引：`idx_pen_name_claims_author_status (author_id, status)`。

### 5.6 `notifications`（站内信箱通知表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PK | ULID |
| `recipient_user_id` | TEXT | NOT NULL FK → `users.id ON DELETE CASCADE` | 接收账号 |
| `recipient_author_id` | TEXT | NULLABLE FK → `authors.id ON DELETE SET NULL` | 触发关联的己方笔名（用于隔离马甲分组展示与 RSS 过滤） |
| `type` | TEXT | NOT NULL | 通知类型枚举（见 R4） |
| `actor_display` | TEXT | NOT NULL | 触发者展示名（遵循隔离与匿名脱敏规则） |
| `target_type` | TEXT | NOT NULL | `'work' \| 'review' \| 'askbox' \| 'bubble' \| 'comment' \| 'claim' \| 'salon_post' \| 'event'` |
| `target_id` | TEXT | NOT NULL | 对象主键 |
| `target_url` | TEXT | NOT NULL | 站内直达路由 |
| `excerpt` | TEXT | NOT NULL DEFAULT `''` | 截断摘要（数据库库存 ≤ 100 字；`/inbox` 列表端渲染截断 50 字） |
| `created_at` | TEXT | NOT NULL | 触发时间 |
| `read_at` | TEXT | NULLABLE | 已读时间，`NULL` 表示未读 |

索引：`idx_notifications_user_unread (recipient_user_id, read_at, created_at DESC)`、`idx_notifications_cleanup (read_at, created_at ASC)`。

## 6. 权限、缓存与 SEO

- **`/authors/[slug]` 公开面与归属态分离**：全网公开可读，主体及 4 个公开分区保持**纯无状态 `'use cache'`** + `cacheTag('author:' + slug)`（不读会话 Cookie）；页面默认输出 `noindex, nofollow`（D05），仅当 `authors.allow_robots_index = 1` 时输出 `index, follow`。右上角 `[私密抽屉 · 仅自己可见]` 微签由客户端挂载后**先检测轻量非敏感存在标志 Cookie（`ps_logged_in=1`），仅已登录用户才发起 `GET /api/private/author-ownership/[slug]`**（校验会话且 `session.user_id === author.claimed_by_user_id`，强制 `withPrivateNoStore()`）按需渲染，杜绝缓存污染并省去匿名访客的无效 Serverless 调用。
- **`link_visibility` 切换缓存联动失效**：成员在书桌切换笔名 `link_visibility` 或管理员核准历史笔名认领后，须同步调用 `updateTag` / `revalidateTag` 失效该笔名自身 `author:{slug}` 与同账号下其余全部 `public_grouped` 书房的 `author:{other_slug}` 缓存标签。
- **本人私密抽屉（`/desk/drawer`）与 `/api/private/drawer`**：仅验证 `session.user_id === author.claimed_by_user_id` 后访问，强制经过 `withPrivateNoStore()`。
- **`/inbox` 与 `/api/private/inbox/*`**：仅登录 `member` 本人可读写自己记录，强制 `withPrivateNoStore()` 与 `noindex`。
- **`/api/inbox/rss/[token]`**：校验账号级或单笔名令牌 SHA-256 哈希有效且所属 `user.status = 'active'`（`is_active = 1`），账号级默认过滤 `strictly_isolated` 通知，输出前剥离 `members_only` / 已删对象摘要，强制 `withPrivateNoStore()`，避免共享代理缓存个人信箱动态。
- **过期通知清理**：统一并入 `01` `POST /api/internal/cleanup-expired`（带备份核验门闩），不再单独开放易与 Vercel Cron `GET` 冲突的重复端点。
- **`/desk/admin`**：仅 `admin` 角色可访问（账号管理、邀请码签发、一次性口令重置、笔名认领审批，以及 V5.10 D66/D67 新增的全站文案词典 `site.copy_overrides` 与门廊短句库 `prologue.epigraph_pool` 编辑台）。

## 7. 边界情况

1. **同一笔名被两人并发或重复申请**：`uniq_pen_name_claims_pending` 阻断同一用户的重复待审申请；多人同时申请同一未认领笔名时，管理员核准采用 `WHERE id = ? AND claimed_by_user_id IS NULL` 条件更新保证仅一人成功，同步写入 `requested_link_visibility`，其余 `pending` 申请在同事务内自动驳回并通知；若已有 `approved` 记录，系统阻断后续普通认领申请，引导线下联系管理员核实拆号。
2. **管理员封禁与退社软注销边界**：置 `users.status = 'suspended' | 'deactivated'`（同步 `is_active = 0`）时事务内同时删除该用户全部 `sessions`、清空 `inbox_rss_token_hash`（含名下笔名独立令牌）、**清空 `reset_token_hash = NULL, reset_expires_at = NULL`**，并**自动驳回该用户全部 `pending` 认领申请**，使其既有登录态、未用重置口令与 RSS 订阅立刻失效；严禁物理删除 `users` 记录以保全历史归档外键完整，退社匿名化归属仅通过清空简介、关闭提问箱、解除 `claimed_by_user_id` 与协商作品转 `members_only` 完成。
3. **重置口令过期或输错**：口令过期后返回明确过期提示；重置尝试与自助改密旧密校验失败同样计入 `01` `auth_rate_limits` 登录失败滑动窗口，防暴力枚举。
4. **通知对应对象被删除或转为私密**：点击 `/inbox` 条目时若原对象已下架或无权限，落地页优雅提示内容不可用，信箱保留操作摘要或允许用户手动移除该条目；个人通知 RSS 端点在输出前即实时剥离 `members_only` 或已删对象摘要。

## 8. 验收标准

- [ ] 并发使用同一 `max_uses = 1` 的邀请码注册时，仅单次条件更新返回 `rowsAffected === 1` 成功注册，其余请求回滚拒绝，零超发。
- [ ] 管理员签发一次性口令后，超过 15 分钟使用失效；重置成功后原会话 Cookie 被吊销；成员自助改密成功后当前会话保持有效、其余设备会话全部失效。
- [ ] 管理员将账号置为 `suspended` 或 `deactivated` 后，验证既有 `sessions`、已签发但未过期的重置口令（`reset_token_hash`）、RSS 令牌全部失效，且名下所有 `pending` 认领申请被自动驳回；退社软注销后确认 `users` 行未物理删除且历史归档作品外键完整。
- [ ] 并发或重复提交同一笔名认领被部分唯一索引拦截；认领表单勾选“认领后设为 `strictly_isolated`”获批后，该笔名立即以隔离态落盘且不出现在主号书房；管理员核准一人后，同 `author_id` 其余 `pending` 申请自动转为 `rejected` 并发出通知。
- [ ] 切换任一笔名 `link_visibility` 后，立即访问同账号其余 `public_grouped` 书房确认其 `author:{other_slug}` 缓存已联动失效、关联马甲列表实时同步；将某笔名设为 `strictly_isolated` 并发布作品后，检查主笔名书房 HTML、主笔名 RSS、账号级个人通知 RSS、作品详情 API JSON 与全文检索响应，确认零字节出现隔离马甲关联；为该隔离马甲独立签发笔名 RSS 令牌后可单独拉取其通知；`members_only` 与已删对象摘要在 RSS 输出中被剥离。
- [ ] 匿名访客访问 `/authors/[slug]`（无 `ps_logged_in=1` Cookie）时抓包确认**零次调用** `GET /api/private/author-ownership/[slug]`；登录后访问本人 `/authors/[slug]` 确认客户端仅在检测到 `ps_logged_in=1` 后请求该接口（带 `private, no-store`）按需渲染 `[私密抽屉 · 仅自己可见]`，且服务端缓存 HTML 零登录态污染；验证 `authors.allow_robots_index` 开关正确控制 `noindex`/`index` 输出。
- [ ] 书房 `IndexTab` 五签切换（总览默认精选前 `6` 条并支持一键切入单区全表）及四分区空状态正常呈现排印占位文案，且切换过程不破坏服务端 `'use cache'`；移动端（`< 640px`）Bangumi 点格子阅读墙交互项触控热区均 `≥ 44×44px`。
- [ ] 未登录访问 `/inbox` 或 `/desk/drawer` 页面请求返回 HTTP `307` 重定向至 `/login?next=...`（已登录但越权访问 `/desk/admin` 返回真实 HTTP `403`），访问 `/api/private/*` 接口请求返回 HTTP `401` JSON，响应头均符合 `withPrivateNoStore()`。
- [ ] 在隔离马甲作品下使用同账号主笔名发表评论或评议附言，确认界面与接口均未被打上 `(作者)` 徽标；未揭面作品的提问箱回答在揭面前绝不出现在个人书房（D48）；关闭 `askbox_enabled` 或 `askbox_allow_anonymous` 后 `06` 提问箱按开关生效（D55）。
- [ ] 分别触发评议、引述、附言、提问、气泡回应后，目标账号 `/inbox` 均生成对应通知（库内 `excerpt ≤ 100` 字、列表端截断 `50` 字），未读数准确更新，个人 RSS 端点可拉取且带 `noindex`；`POST /api/internal/cleanup-expired（统一含备份门闩分批清理通知）` 仅接受合法 `CRON_SECRET` 并按 `LIMIT 500` 分批清理。

## 9. 相对 V4 的变更

1. **新增站内信箱 `notifications` 与个人通知 RSS（D10）**：补齐 V4 互动流缺乏触达机制的空白，同时严格约束隔离马甲在通知中的名义分组与匿名提问脱敏。
2. **默认 `noindex` 反转（D05）**：`authors.allow_robots_index` 默认值由公开索引改为 `false`（关闭），需作者按笔名主动开启。
3. **表结构规整**：`invite_codes` 补齐 ULID 主键（与全库一致），`sessions` 明确使用 `token_hash` 存储，`users` 补充 `inbox_rss_token_hash` 与停用清理逻辑。
4. **明确 13 个马甲隔离暴露面**：将 V4 笼统的“零字节暴露”细化为逐项可测的接口、缓存与 UI 约束（含 `(作者)` 徽标防反向推断）。
5. **V5.6 修订要点（D55 等）**：
   - `/authors/[slug]` 公开 4 分区保持纯无状态 `'use cache'`，右上角 `[私密抽屉 · 仅自己可见]` 微签改由客户端挂载后调用 `GET /api/private/author-ownership/[slug]`（`withPrivateNoStore()`）按需渲染，杜绝缓存污染；
   - 邀请码核销改为单条条件原子更新（校验 `rowsAffected === 1`）；`pen_name_claims` 新增部分唯一索引 `(user_id, author_id) WHERE status = 'pending'`，核准采用 `WHERE id = ? AND claimed_by_user_id IS NULL` 条件更新并自动驳回同笔名其余 `pending` 申请；
   - 停用事务补齐清空 `reset_token_hash` / `reset_expires_at` 与驳回全部 `pending` 认领，新增成员自助改密（吊销除当前外全量 `sessions`）及软注销/匿名化边界，并在 §5 全表 FK 显式标注 `ON DELETE` 策略；
   - 个人通知 RSS 默认排除 `strictly_isolated` 马甲通知（支持单笔名独立令牌 `authors.inbox_rss_token_hash`），输出前剥离 `members_only` / 已删对象摘要；每日清理改由 Vercel Cron 触发 `POST /api/internal/cleanup-expired（统一含备份门闩分批清理通知）` 按 `LIMIT 500` 分批循环删除；
   - `authors` 表新增 `askbox_enabled` 与 `askbox_allow_anonymous` 支撑 `06` 提问箱防骚扰开关（D55）。

### 相对 V5.6 的变更（V5.7 修订要点）

1. **账号状态机与退社匿名化归属加固（P1-4）**：`users` 补齐 `status`（`active | suspended | deactivated`）三态枚举，明确封禁（可逆）立即踢出会话、清空重置口令/RSS 令牌与驳回待审认领，以及退社软注销（`deactivated`）的脱敏占位与历史归档归属边界。
2. **历史笔名认领隔离预选与书房缓存联动失效（P1-4）**：`pen_name_claims` 新增 `requested_link_visibility`，认领表单支持预选“认领后设为 `strictly_isolated`”，防止获批瞬间暴露主号关联；切换 `link_visibility` 或认领获批时联动失效同账号其余 `public_grouped` 书房的 `author:{other_slug}` 缓存标签。
3. **书房归属检查降本优化与字段统一（P1-4）**：`/authors/[slug]` 客户端先检测轻量非敏感存在标志 Cookie（`ps_logged_in=1`），仅已登录用户才请求 `GET /api/private/author-ownership/[slug]`，省去 95%+ 匿名访客的无效 Serverless 调用；全篇将书房收录字段名统一为 `allow_robots_index`（与 `09` 对齐）。
4. **信箱摘要口径与书房交互补完（P1-4）**：明确站内信箱摘要“库存 ≤ 100 字、列表端截断 50 字”；补全书房四分区空状态排印规范及移动端 Bangumi 点格子阅读墙 `44×44px` 触控热区规范。

### 相对 V5.7 的变更（V5.8 修订要点）

1. **视觉令牌与全站壳层基线同步（D57）**：个人书房、书桌与站内信箱内书画布同步对齐 `02` V5.8 纸层对比度令牌（`--bg-washi-frame`、`--bg-book-page`、`--border-control`）与跨系统 `--font-ui` 控件字体栈。

### 相对 V5.8 的变更（V5.9 修订要点）

1. **个人书房五签分栏防长屏疲劳、开本留白与校验/顶栏对齐（D59、D63–D65）**：`/authors/[slug]` 对齐内书文库本开本留白，并在刊头下增设无状态 `IndexTab` 五签导航（`总览 / 作品年表 / 评议专栏 / 阅读档案 / 提问箱`，总览态每区默认展示前 `6` 条，零破坏 `'use cache'`）；登录/注册表单错误与成功反馈对齐 `！` 朱砂墨 / `✓` 主墨规范；顶栏信箱入口对齐外刊主报头右侧纯排印高频三项 `[ 检索 ⌘K ] · [ 信箱 ] · [ 书桌 ]`。
