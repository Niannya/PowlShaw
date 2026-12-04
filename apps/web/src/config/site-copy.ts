import {
  isCopyOverrideKey,
  MAX_COPY_OVERRIDE_LENGTH,
  type CopyOverrideKey,
  type CopyOverridesMap,
  type DotLeafPaths,
  type SiteCopyCatalog,
} from "@powlshaw/contracts";

/**
 * D66 门廊扉页初始随机短句抽取池（15 条，每条严格控制在 18–36 字，双行 2 --lh 内从容折行）。
 * 运行时优先读取 `site_settings['prologue.epigraph_pool']`，为空或未初始化时回退至此池。
 */
export const DEFAULT_EPIGRAPH_POOL = Object.freeze([
  "长夜尚未退尽之前，总有人先在素纸上拨亮一豆灯火。",
  "我们在虚构的星图里辨认潮汐，也为旧年的雪命名归途。",
  "字句如晨雾初散时的飞鸟，掠过纸页便留下了刻度。",
  "十载光阴收进薄薄的折页，翻开时仍有初稿微温的墨香。",
  "奇想生于荒原深处，而精密的齿轮仍在安静丈量黎明。",
  "每一篇未署名的来稿，都是一封寄往未知岸线的瓶中信。",
  "白昼将喧嚣归还街巷，夜灯把未写完的宇宙留给书桌。",
  "不必追问风从哪一页吹起，展卷之人自会听见回响。",
  "有人用刻度尺描摹星轨，有人在页边记下一瞬的微光。",
  "旧事与新篇并排安放，像冬夜屋檐下次第结成的冰棱。",
  "故事并非为了抵达终局，而是让同行者在途中彼此认出。",
  "当钟摆停在破晓前的一刻，万物都还保有尚未定型的名字。",
  "纸页很轻，却足以承住一整季的雨水、星辰与长谈。",
  "在尚未命名的岛屿登陆之前，先借一行引语校准罗盘。",
  "墨迹干透之后，那些深夜推敲的停顿便成了书页的呼吸。",
] as const);

/**
 * 00-master.md 附录 B：《破晓旧制》默认 Markdown 种子（挂载于 `/about`，支持管理员在后台修订）。
 */
export const DEFAULT_CHARTER_MD = `## 破晓旧制

- **组织与评议**：写作组分为写作组本体和评委组。评委组由写作组组员自愿报名参加，负责对每一次写作活动进行评议（交稿截止后 1–2 周内），评议完成后视安排于周末线上或线下举行创作谈。
- **正赛与外场**：破晓正赛分为奇幻组与科幻组，采用关键词抽签写作形式（写作期通常 3–4 周）；错过截稿时间的投稿计入「破晓外场」，评委自由决定是否对外场作品进行评议。
- **三代赛制演进**：第 1–3 届采用随机分组双败淘汰制；第 4 届定型为一轮—二轮—决赛三段，前两轮分组获至少一胜即获决赛门票；第 5 届及以后取消分组，前两轮由评委投票判定作品是否通过，取得至少一次通过即获决赛门票。
- **学年自然节律与特殊活动**：正赛避开期中期末，秋季招新后开启一轮，春季期末月前举行决赛；寒暑假及学期空档自由举办冬活、夏活与穿插实验活动（交换写作、二段渐进作战、危机合约/人月计划/舒适圈破壁机/异世界转生、双阵营 Tag BP 对决〔如 pawlkmon 对决〕、虚构写作、中秋合写、沙盒写作、文学地图等），由每年策划人自由沿袭优化或开创全新交互形式。
`;

/**
 * D67 全站集中结构化微文案词典（当代东亚独立文学季刊 · 克制温润的纸本文学气质）。
 * 覆盖 prologue / chrome / pages / desk / empty / errors 六大命名空间，零散落硬编码。
 */
export const SITE_COPY = {
  prologue: {
    brandTitle: "破晓",
    brandLatin: "PowlShaw",
    brandSubtitle: "破晓写作组文学季刊与十年作品馆藏",
    sealAriaLabel: "破晓阴刻飞鸟圆印",
    primaryActionLabel: "展卷入馆",
    secondaryActionLabel: "随机翻页",
    colophonTemplate: "POWLSHAW · EST. 2018 · {count} 篇",
    themeLightLabel: "昼",
    themeDarkLabel: "夜",
    themeSwitchAriaLabel: "切换昼间清润和纸与夜间灯下墨纸",
  },
  chrome: {
    siteTitle: "破晓 · PowlShaw",
    siteDescription: "破晓写作组十年文学档案馆、当期赛制舞台与共同体阅读客厅。",
    eyebrow: {
      activeEventPrefix: "当期企划",
      offseasonTemplate: "二〇一八年创社 · 馆藏公开 {count} 篇",
      wanderLink: "漫游",
      themeToggle: "昼 / 夜",
      themeLightFull: "昼 · 清润和纸",
      themeDarkFull: "夜 · 灯下墨纸",
    },
    nav: {
      brandHomeAriaLabel: "返回破晓季刊首页",
      powlshaw: "正赛",
      events: "特活",
      reading: "共读",
      salon: "讨论室",
      lore: "世界观",
      archive: "归档",
      search: "检索 ⌘K",
      searchCompact: "⌘K",
      inbox: "信箱",
      inboxUnreadTemplate: "信箱 {count}",
      desk: "书桌",
      login: "入馆",
      logout: "离席",
      mobileDrawerOpen: "目录",
      mobileDrawerClose: "收卷",
      mobileDrawerTitle: "馆藏目录与工具",
    },
    readerBar: {
      back: "← 返回",
      backCompact: "←",
      standardPaper: "标准纸本",
      standardPaperCompact: "纸本",
      originalSkin: "原装版式",
      toc: "目录",
      bubblesToggle: "共读气泡",
      coReadingMode: "共读模式",
      spoilerLockOn: "防剧透锁 · 开",
      spoilerLockOff: "防剧透锁 · 关",
      fontDecrease: "A-",
      fontIncrease: "A+",
      fontDecreaseAria: "缩小正文字号",
      fontIncreaseAria: "放大正文字号",
      mobileToolsTrigger: "⋯ 工具与导航",
      lightOnlyNotice: "作者设为仅日间配色 · 可切换标准纸本视图",
      customOnlyNotice: "本篇采用独立装帧配色 · 可切换标准纸本视图",
    },
    status: {
      loadingDelayed: "正在取卷……",
      offlineBanner: "网络暂断 · 当前草稿已安妥暂存本地",
      onlineRestored: "连线已恢复，本地暂存可正常同步",
      successPrefix: "✓",
      errorPrefix: "！",
      dangerPrefix: "✕",
    },
    glyphs: {
      trackFantasy: "奇幻",
      trackScifi: "科幻",
      trackOutOfComp: "破晓外场",
      trackSpecial: "特活",
      trackTeaRoom: "茶水间",
      trackAriaTemplate: "{name}赛道",
      factionAriaTemplate: "{name}阵营",
      stampNew: "NEW",
      stampUpdated: "UPD",
      stampFinalist: "◉ 决赛入围",
      stampCanon: "〔正典〕",
      stampApocrypha: "〔演绎〕",
    },
    colophon: {
      foundedLabel: "破晓写作组 · 创社于二〇一八年秋",
      statsTemplate: "现存公开馆藏 {works} 篇 · 累计 {words} 字",
      acknowledgementNote: "谨致历届执笔作者、审稿评委与策划同人",
      rssLabel: "RSS 订阅",
      aboutLabel: "馆藏导览与旧制",
      backToPrologue: "返扉页",
    },
    searchModal: {
      dialogTitle: "全馆检索",
      inputPlaceholder: "输入篇名、笔名、评议、设定词或文中原句……",
      quickLinksHeading: "馆内常设直达",
      groupWorks: "作品",
      groupAuthors: "作者书房",
      groupReviews: "活动评议",
      groupEssays: "共读书评",
      groupLore: "世界观词条",
      groupSalon: "公共讨论",
      groupBookChapters: "共读章节",
      groupMyBubbles: "我的气泡与笔记",
      spoilerFoldLabel: "[含剧透讨论摘要 · 点击展开]",
      keyboardHint: "↑↓ 移动 · Space/→ 展开剧透 · Enter 直达 · Esc 关闭",
      closeLabel: "关闭检索",
    },
  },
  pages: {
    home: {
      mainEventEyebrow: "破晓正赛 · 当期卷",
      specialEventEyebrow: "特殊企划 · 当期卷",
      offseasonEyebrow: "破晓文学档案馆 · 常设卷",
      offseasonTitle: "十年纸墨，静候新篇",
      offseasonLead: "正赛与特活休整期间，历届馆藏、共读研读台与公共讨论室照常敞开。",
      keywordsLabel: "本期词池",
      enterDirectoryLink: "作品目录 →",
      enterReviewsLink: "评议长卷 →",
      enterAskboxLink: "创作谈提问箱 →",
      clockLabel: "封底引语",
      clockFallbackQuote: "夜色将尽未尽之时，字句在纸上先一步醒来。",
      recentWorksEyebrow: "近期新作",
      viewAllWorksLink: "查阅全部馆藏 →",
      chronicleEyebrow: "十年编年",
      chronicleEditionSuffix: "届正赛",
      chronicleSpecialLabel: "2018–2026 历年特活集",
      bulletinsEyebrow: "编辑室简讯",
      bulletinPinnedBadge: "〔置顶〕",
    },
    wander: {
      eyebrow: "漫游 · 盲抽与练笔",
      title: "随机漫游",
      lead: "隐去篇名与署名，仅凭开篇百二十字择书展读；或自十年词库拈取数枚旧签试笔。",
      callSlipHeader: "破晓馆藏借阅索书卡",
      openFullWork: "翻开全文 →",
      drawNextCard: "再抽一张 (Space)",
      filterAll: "不限",
      filterShort: "短篇(<5千字)",
      filterMediumLong: "中长篇",
      filterFantasy: "仅奇幻",
      filterScifi: "仅科幻",
      filterSpecial: "仅特活",
      deckReshuffledNotice: "当前筛选范围内的馆藏已尽数翻阅一轮，洗牌袋已重新归位。",
      almanacTitle: "今日写作黄历",
      suitableLabel: "宜",
      avoidLabel: "忌",
      practicePromptLabel: "往届词签练笔",
      drawPracticeWords: "重拈三枚词签",
    },
    archive: {
      eyebrow: "馆藏总目 · 检索与合订",
      title: "总归档",
      lead: "收录历届正赛、外场、寒暑特活与日常自由创作；支持包含与排除筛选，并可自选篇目装订合订本。",
      tabTable: "全量细线总表",
      tabTimeline: "十年编年时间轴",
      sortLabel: "排序",
      sortPublishedDesc: "首发时间 · 由近及远",
      sortPublishedAsc: "首发时间 · 由远及近",
      sortWordsDesc: "净字数 · 由长及短",
      sortWordsAsc: "净字数 · 由短及长",
      sortEditionDesc: "正赛届次 · 由近及远",
      sortEditionAsc: "正赛届次 · 由远及近",
      includeFilterLabel: "包含条件",
      excludeFilterLabel: "排除条件",
      resetFilters: "重置全部条件",
      conflictExcludeWinsNotice: "同一筛选维度同时传入了包含与排除参数，已按排除条件优先过滤。",
      loadMore: "续展更多卷目",
      addToBasket: "收入建书篮",
      removeFromBasket: "移出建书篮",
      basketStatusTemplate: "合订本建书篮 · 已选 {count} / 50 篇",
      basketClearDanger: "✕ 清空",
      exportEpubAction: "导出 EPUB 3.0",
      printA5Action: "打印 / 另存 A5 阅读 PDF",
      openSaddleStitchTool: "A4 骑马钉拼版重排工具",
      saddleStitchTitle: "A4 横向双面骑马钉拼版器",
      saddleStitchDropHint: "拖入刚另存的顺序 A5 阅读版 PDF，纯本地重排页序，文件不上传服务器。",
      overPageLimitWarning: "当前选篇预估超过 200 页 A5，建议分册装订以免移动设备内存吃紧。",
      skippedUnavailableWorksNotice: "部分篇目已转为内部馆藏或暂不可公开导出，装订时已自动略去。",
    },
    about: {
      eyebrow: "导览 · 沿革与宪章",
      title: "馆藏导览与破晓旧制",
      lead: "自二〇一八年秋结社以来，破晓在四季更迭中维持着写作、评议与夜谈的朴素节律。",
      floorplanTitle: "破晓文学馆 · 空间平面案内图",
      floorplanAccessibleHeading: "馆内各室空间索引（无障碍纯文本目录）",
      charterEyebrow: "破晓旧制",
      evolutionEyebrow: "十年三代赛制沿革",
      evolutionSummary:
        "自初创期双败淘汰、第四届分组一胜制，至第五届起沿用至今的无分组通过票人工确认制。",
    },
    auth: {
      loginEyebrow: "受邀门禁 · 成员入席",
      loginTitle: "登录破晓",
      loginLead: "馆藏公开卷目无需登录即可展阅；受邀社团成员登录后可执笔交稿、参与共读与审稿评议。",
      usernameLabel: "登录账号",
      passwordLabel: "通行口令",
      loginSubmit: "验证入席",
      goRegisterLink: "持招新邀请码注册账号",
      goResetPasswordLink: "使用一次性重置口令",
      registerEyebrow: "社团招新 · 凭码入册",
      registerTitle: "受邀成员注册",
      registerLead: "破晓不设开放注册。请填写当季招新邀请码，并立定您的首个公开书房笔名。",
      inviteCodeLabel: "招新邀请码",
      initialPenNameLabel: "初始公开笔名",
      registerSubmit: "成册入馆",
      resetEyebrow: "口令重设 · 离线核验",
      resetTitle: "重设通行口令",
      resetLead:
        "请输入账号名称与管理员线下签发的十五分钟一次性重置口令，重立新密后旧设备会话将同步作废。",
      resetTokenLabel: "一次性重置口令",
      newPasswordLabel: "新设通行口令",
      resetSubmit: "确认重设",
    },
    authorStudy: {
      eyebrow: "破晓书房",
      tabOverview: "总览",
      tabWorks: "作品年表",
      tabReviews: "评议专栏",
      tabReading: "阅读档案",
      tabAskbox: "提问箱",
      expandAllTemplate: "展开全部 {count} 条 →",
      relatedAuthorsLabel: "同源公开笔名",
      privateDrawerEntry: "私密抽屉 · 仅自己可见",
      viewGridWall: "方格墙",
      viewTextList: "细线列表",
    },
    work: {
      wordCountTemplate: "{words} 字",
      bgmBoxTrigger: "伴读题记",
      prevChapter: "← 上一章",
      chapterDirectory: "卷目",
      nextChapter: "下一章 →",
      likeAction: "赞赏印记",
      markWish: "想读",
      markReading: "在读",
      markDone: "已读",
      markDrawerTitle: "收录至书房阅读档案",
      markTagsPlaceholder: "添置短签（最多 5 枚，回车分隔）",
      markMemoPlaceholder: "记一笔百四十字以内的读后短笺……",
      markPublicLabel: "公开陈列于个人书房阅读档案墙",
      markSaveAction: "保存印记",
      eventReviewsBanner: "本篇为当期活动参评稿件 · 前往评议长卷通览众评 →",
      commentsHeading: "卷末留笺",
      commentPlaceholder: "写下读后回响（可使用 /heimu 遮蔽关键情节）……",
      commentSubmit: "落笔留笺",
      replyAction: "回复",
      deleteCommentDanger: "✕ 移除",
      authorBadge: "(作者)",
      blindAuthorOptInTemplate: "以匿名作者 ({alias}) 身份回复",
      blindAuthorTimingHint: "提示：实时回复的时间与语气可能被熟人认出",
      removedCommentPlaceholder: "[该评论已移除]",
      internalCollectionPlaceholder: "[内部馆藏篇目 · 受邀登录后可见]",
    },
    powlshaw: {
      eyebrow: "正赛馆 · 十届卷宗",
      title: "破晓正赛",
      lead: "分设奇幻与科幻双主赛道，辅以破晓外场；春冬两季抽签命题，一页长卷留存历届交锋。",
      currentRoundHeading: "当届进行轮次",
      ruleGen1To3: "第一至三届 · 随机分组双败淘汰制",
      ruleGen4: "第四届 · 三段轮次分组一胜门票制",
      ruleGen5Plus: "第五届至今 · 无分组评委通过票与人工确认入围制",
      enterReviewsLink: "进入本轮评议板块 →",
      enterAskboxLink: "创作谈提问箱 →",
      addEditionToBasket: "整届公开作品加入建书篮",
    },
    events: {
      eyebrow: "特殊企划 · 实验写作微站",
      title: "特殊活动集",
      lead: "寒暑空档自由生长的文学实验：交换改写、危机合约、双阵营 Tag BP 对决、合写与虚构考据。",
      statusPrep: "筹备中",
      statusWriting: "写作交稿期",
      statusReview: "评议与投票期",
      statusTalk: "创作谈与揭面结算",
      statusArchived: "已结项归档",
      overviewAndPoolTab: "企划总览 & 词池",
      sandboxModeToggle: "单机试玩模式",
      sandboxReadonlyNotice:
        "当前为纯浏览器本地沙盒试玩，词条构筑、抽卡与揭晓演练均不产生服务器写入。",
      sandboxReplayReveal: "单机试玩揭晓",
      errataSectionTitle: "结项勘误记录",
      blindImmediateDisclaimer:
        "系统保证零账号、时间、排序与阵营数据披露，但随交随公开模式下可见篇目增量与个人文风本身不承诺熟人不可猜测。",
      probeReferenceHint: "[参考数值 · 请作者人工核验]",
      bpPendingRevealScore: "[本轮待揭面翻牌]",
      bpTagPoolTrigger: "BP 词池状态",
      bpTagAvailable: "可用",
      bpTagExhausted: "已消耗",
      bpVoteApprove: "赞同",
      bpVotesReadonlySuffix: "票",
      bpCoachAmbushStamp: "〔教练突袭〕",
      cowritePostscriptsHeading: "合写同人分栏后记",
      parallelReaderHeading: "双稿逐段锁步对照",
    },
    reviews: {
      eyebrow: "审稿长卷 · 众评与互文",
      titleSuffix: "评议板块",
      matrixDrawerTrigger: "全景审稿交叉点阵盘",
      matrixStatsTemplate: "{works} 篇作品 × {judges} 位评委 · {reviews} 则主评",
      viewByWork: "按作品聚合",
      viewByJudge: "按评委专栏",
      viewWideTable: "冻结表头宽表",
      filterAll: "全部",
      filterLongOnly: "仅看长评 ◉",
      filterCitedOrSeconded: "被引述 / 附议",
      filterUnreviewedByMe: "仅看我未评",
      votePass: "通过",
      voteFail: "不通过",
      voteAbstain: "不表态",
      secondAction: "附议",
      secondedLabel: "已附议",
      citeSelectionAction: "引述至我的主评",
      citedByCountTemplate: "↳ 被 {count} 位评委引述",
      addPostscriptAction: "+ 添加单层附言",
      expandMorePostscriptsTemplate: "展开其余 {count} 条附言",
      quoteRevisedBadge: "(原文已修订)",
      removedReviewPlaceholder: "[原评议已移除]",
      archivedRemovedFoldTitle: "历史已移除评议",
      exportPublicWorkbook: "导出纯净阅览表 (.xlsx)",
      askboxTitle: "原生和纸提问箱",
      askboxRealNameOption: "实名署名",
      askboxAnonymousOption: "匿名读者",
      askboxAnonymousDisplayName: "匿名读者",
      askboxQuestionPlaceholder: "写下想在创作谈或书房请教的问题（上限 1000 字，先答后公开）……",
      askboxLimitHint: "问题上限 1000 字 · 作者作答后公开陈列",
      askboxSubmitAction: "投递信笺",
      askboxClosedNotice: "主人暂歇收信，既有公开问答仍可展阅。",
      askboxHeldForRevealNotice:
        "作品尚处隐名期，答复已妥存为待揭面状态，揭面结算时将自动公开上墙。",
      askboxExportCardsAction: "导出创作谈现场提问单",
    },
    reading: {
      eyebrow: "双轨共读 · 分章批注与书评",
      title: "共读书目",
      lead: "择书结伴慢读，开启防剧透章节锁，在页边留下轻便笺，读罢成文归入长篇书评。",
      statusRecruiting: "招募中",
      statusActive: "共读中",
      statusConcluded: "已结营",
      enrollAction: "报名参与共读",
      continueReadingAction: "续读上次章节 →",
      publicEnrolledCountTemplate: "当前 {count} 位成员共读中",
      scheduleHeading: "周度共读日程",
      progressMatrixTitle: "周度分章进度矩阵",
      essaysHeading: "长篇书评专栏",
      writeEssayAction: "撰写长篇书评",
      essaySpoilerFoldTemplate: "含第 {chapter} 章剧透 · 点击展开",
      tabNotesOnDemand: "按需对齐便笺",
      tabNotesStream: "常驻批注流",
      filterAllPartners: "全部伙伴",
      filterMineOnly: "仅看自己",
      bubbleSharedOption: "共读伙伴可见",
      bubblePrivateOption: "仅存本人私密笔记",
      reactionClever: "〔妙批〕",
      reactionAgree: "〔同感〕",
      withdrawnBubblePlaceholder: "[批注已撤回]",
      orphanedBubblesFoldTitle: "历史段落留批",
      finishBookMarkPrompt: "已读毕全书末章，是否在个人书房将本书点亮为「已读」？",
      essayTitleLabel: "书评标题",
      essayPublicQuoteLimitHint:
        "公开书评引用原书原文累计不得逾 1000 字；若需长段引述请改设为仅成员可见。",
      essayNotesDrawerTitle: "本书个人划线与气泡抽屉",
    },
    salon: {
      eyebrow: "共同体客厅 · 纯文字时间流",
      title: "公共讨论室",
      lead: "技法漫谈、日常写作手账、馆藏佳句拔萃与新企划提案，单层往复，静水流深。",
      tabAll: "全部",
      tabChat: "漫谈",
      tabJournal: "手账",
      tabQuote: "摘句",
      tabProposal: "提案",
      sortByActivity: "按近期活跃",
      sortByCreated: "按发帖时间",
      newPostAction: "发新帖",
      proposalOpenBadge: "〔征集中〕",
      proposalAdoptedBadge: "〔已立项〕",
      proposalArchivedBadge: "〔已归档〕",
      pinnedBadge: "〔置顶〕",
      editedSuffix: "（已编辑）",
      collapsedExpandAction: "展开已折叠正文",
      quoteOpenWorkAction: "展卷 →",
      deletePostDanger: "✕ 删除",
      deletedPostPlaceholder: "[帖主已移除正文]",
    },
    lore: {
      eyebrow: "多宇宙设定档案 · 正典与演绎",
      title: "世界观共创馆",
      lead: "锚定正典骨架，生长同人演绎词条，使每一座虚构城邦与小说篇章彼此呼应。",
      teaserEyebrow: "世界观共创企划 · 闭门勘校期",
      teaserTitle: "弦月未满，疆域尚在编修",
      teaserDescription: "本架空宇宙正由白名单共建成员先行整理核心正典，待卷帙齐备后正式开馆迎客。",
      teaserBackHome: "返回季刊首页 →",
      archivedReadonlyBadge: "〔已完结归档 · 只读〕",
      infoboxHeading: "馆藏设定速览",
      revisionsTrigger: "修订历史",
      backlinksHeading: "关联小说卷目",
      missingWikilinkHint: "词条尚待编修",
      previewSpoilerFold: "词条摘要含关键剧透，进入词条页后可展阅",
    },
    inbox: {
      eyebrow: "尺素往来 · 馆内回响",
      title: "站内信箱",
      tabAll: "全部",
      tabUnread: "未读",
      markAllReadAction: "全部标为已读",
      rssSettingsTrigger: "个人通知 RSS",
      rssGenerateAction: "生成通知订阅密钥",
      rssResetDanger: "✕ 重置密钥",
      rssOneTimeSecretHint: "订阅链接密钥仅在生成此刻明文展示一次，隔离马甲可单独签发独立订阅源。",
    },
  },
  desk: {
    eyebrow: "受邀工作台 · 写作与治理",
    title: "写作者书桌",
    navDraftsAndWorks: "作品与草稿",
    navNewWork: "新建稿件",
    navPrivateDrawer: "本人私密抽屉",
    navPenNames: "笔名与隔离马甲",
    navHistoricalClaims: "历史笔名认领",
    navAccountSettings: "账号与口令",
    navCuratorConsole: "策划人编务台",
    navAdminConsole: "全馆站务治理",
    editor: {
      modeZen: "单栏禅定",
      modeSplit: "左编右览",
      structureSingle: "单篇成卷",
      structureMultiChapter: "多章长篇",
      autosaveSavedHint: "已暂存草稿 · 不影响线上正文",
      autosaveSavingHint: "正在同步草稿副本……",
      importDocxOrMdHint: "拖入 .docx 或 .md 文稿，自动保留段落层次、斜体与脚注旁注",
      markEnglishAction: "标记外文语境 [En]",
      imageDimAuto: "夜间降亮 · 自动识别白底亮图",
      imageDimForce: "夜间降亮 · 强制柔化",
      imageDimExempt: "夜间降亮 · 原貌保留",
      imagePaperizeLabel: "黑白线稿融入昼夜纸色",
      panePresets: "装帧模板",
      paneCustomCss: "自由 CSS",
      paneAttachments: "旁注与附件",
      paneRevisions: "历史快照",
      colorFollowSite: "跟随全站昼夜纸墨",
      colorLightOnly: "仅日间配色（夜读提示标准纸本）",
      colorCustomOnly: "固定自定义装帧配色",
      indentCjk: "首行缩进二字 · 零段距（中文铅印默认）",
      indentModern: "段首齐平 · 空一行段距（现代随笔/译文）",
      saveDraftAction: "保存草稿",
      publishAction: "定稿发布",
      publishUpdateAction: "发布更新",
      withdrawToDraftDanger: "✕ 撤回草稿",
      deleteDraftDanger: "✕ 删除草稿",
      cssColorOnlyWarning:
        "检测到自由 CSS 仅固定了文字色而未声明配套背景底色，跟随昼夜模式下可能影响夜间可读性。",
    },
    drawer: {
      title: "本人私密抽屉",
      tabDrafts: "未发布草稿",
      tabHighlights: "全站划线与气泡笔记",
      tabAskboxQueue: "提问箱待答队列",
      pauseAskboxToggle: "暂停接收新提问",
      batchArchiveAction: "批量归档选中信笺",
      silentMuteSenderDanger: "✕ 静默屏蔽该提问者",
      reportQuestionDanger: "✕ 举报违规提问",
      coauthorMuteNotice: "提示：本篇合写伙伴中有人已静默屏蔽该提问来源，公开上墙前请彼此确认。",
    },
    claims: {
      title: "历史笔名自助认领",
      lead: "往届老成员可检索迁移入库的未认领笔名，勾选代表作并附简短说明，亦可预先指定认领后设为严格隔离马甲。",
      searchPlaceholder: "检索未认领的历史笔名……",
      isolateOnApproveLabel: "核准后直接设为「严格隔离马甲」（不在主号书房公开关联）",
      proofNoteLabel: "认领佐证说明",
      submitClaimAction: "提交认领申请",
    },
    curator: {
      title: "策划人编务台",
      conflictOfInterestBanner:
        "您已参与本届活动，揭面前已自动屏蔽真实笔名与暗牌信息，复核揭面请由非参赛托管结算人操作",
      exportEditorWorkbook: "导出编务互导工作簿 (.xlsx)",
      importEditorWorkbook: "导入编务评议工作簿 (.xlsx)",
      confirmAdvancementTitle: "正赛票型汇总与人工入围确认",
      bpSettlementTitle: "阵营对决得票复核与揭面翻牌",
      tieOrWalkoverBadge: "〔平票/轮空待裁定〕",
      confirmRevealAndSettleDanger: "✕ 确认复核分值并揭面入账",
    },
    admin: {
      title: "全馆站务治理台",
      invitesHeading: "招新邀请码签发",
      usersHeading: "成员账号、先审与状态治理",
      issueResetTokenAction: "签发十五分钟一次性重置口令",
      claimsApprovalHeading: "历史笔名认领审批",
      workTakedownAction: "转为内部馆藏（下架公开分发）",
      workTakedownConfirmNotice:
        "下架立即停止本站一切匿名公开分发，但此前已被外部读者另存的 RSS、合订本或图片副本无法远程追回。",
      readingAdminHeading: "共读书籍上传拆章与版权台账",
      readingCopyrightNotice:
        "上传前须如实登记传播依据；站内报名门禁与禁搜索引擎收录不替代外部著作权授权。",
      readingEmergencyTakedownDanger: "✕ 紧急版权撤书下线",
      copyOverridesHeading: "全站微文案词典热覆写",
      epigraphPoolHeading: "门廊扉页随机短句抽取库",
      bulletinsAndCharterHeading: "首页简讯与《破晓旧制》修订",
      loreGovernanceHeading: "世界观全局三态与白名单治理",
    },
  },
  empty: {
    authorStudyPreparing: "书房尚在整理中",
    authorWorks: "暂无已揭面公开作品",
    authorReviews: "尚未留下公开评议",
    authorReading: "暂无阅读记录",
    authorAskbox: "提问箱暂未收到公开答复",
    homeRecentWorks: "馆藏卷目尚在编次入册",
    homeBulletins: "编辑室近期暂无新简讯",
    wanderFiltered: "该筛选组合暂无馆藏，点击重置过滤条件",
    archiveFiltered: "未寻获契合当前筛选条件的篇目",
    searchNoResultsTemplate: "未寻获与「{query}」相关的馆藏",
    searchGoArchiveAction: "前往总归档筛选 →",
    searchClearAction: "清空检索",
    workComments: "卷末尚无留笺，静候第一行回响",
    eventTrackSubmissions: "本赛道暂未收录公开稿件",
    reviewsFiltered: "当前筛选条件下暂无匹配评议",
    askboxPublic: "暂未陈列已公开答复的信笺",
    readingBooks: "共读书目尚在筹备之中",
    readingEssays: "本书暂未收录公开长篇书评",
    readingChapterBubbles: "本章尚无共享批注，划选文句即可落笔",
    salonFeed: "讨论室此刻静谧，不妨写下第一则漫谈或手账",
    loreUniverseEntries: "该宇宙尚未编入公开词条",
    loreEntryBacklinks: "暂无关联本词条的公开小说",
    inboxNotifications: "信箱清净，暂无未读书简",
    drawerDrafts: "抽屉中暂无未发布草稿",
    drawerHighlights: "尚未在单篇或共读章节留下划线与气泡笔记",
    drawerAskboxQueue: "待答队列清净，暂无新投递提问",
  },
  errors: {
    notFoundEyebrow: "404 · 卷帙阙如",
    notFoundTitle: "未寻获此卷",
    notFoundDescription: "所访书页或已迁址、尚未刊印，抑或隐入旧档深处。",
    notFoundWanderAction: "前往随机漫游",
    notFoundHomeAction: "返回季刊首页",
    forbiddenEyebrow: "403 · 馆藏门禁",
    forbiddenTitle: "内部馆藏需受邀凭证",
    forbiddenDescription:
      "此卷属社团内部馆藏、共读进度受限或尚处盲审封存期，需持相应受邀身份方可展阅。",
    forbiddenLoginAction: "受邀成员登录",
    forbiddenHomeAction: "返回季刊首页",
    readingTakenDownTitle: "该共读书目已下线",
    readingTakenDownDescription: "应版权治理或馆务审校要求，本书章节与研读资料已停止访问。",
    serviceUnavailableTitle: "书库暂忙，请稍候展卷",
    serviceUnavailableDescription:
      "数据校验连接偶有迟滞，为确保私密馆藏安全已暂缓放行，请稍后刷新。",
    unexpectedErrorTitle: "纸页排印偶生舛误",
    unexpectedErrorDescription: "当前视图渲染未能顺利完成，您可重试加载或先行返回季刊首页。",
    retryAction: "重新展卷",
    unauthorized: "登录会话已过期或失效，请重新验证入席。",
    rateLimited: "操作过于频密，请稍歇片刻再试。",
    versionConflict: "卷面已被另一窗口先行更新（409），请核对最新内容后再行保存。",
    inviteCodeInvalid: "邀请码无效、已过期或可用次数已尽。",
    resetTokenExpired: "一次性重置口令无效或已逾十五分钟有效期，请联系管理员重新签发。",
    capabilityMatrixInvalid: "所选活动五维原子能力组合存在互斥或缺失前置条件，请核对配置说明。",
    missingNonCompetingTrustee:
      "启用隐名或阵营对决的活动启动前，须至少保留一名未参赛、不在名册且非主教练的托管结算人。",
    selfPassVoteBlocked: "该稿件不开放当前账号提交通过票表态。",
    coachAmbushQuotaExceeded: "主教练跨轮暗牌突袭次数已达本届企划上限。",
    probeTimeout: "正则文本探针运行逾两秒已安全熔断，请简化规则表达式。",
    publicEssayQuoteLimitExceeded:
      "公开长篇书评引用原书原文累计已逾 1000 字上限，请精简引文或改设为仅成员可见。",
    salonEditWindowExpired: "讨论室主帖仅支持在发布后三十分钟内且无回复前修订。",
    blindWorkPublicQuoteBlocked: "未揭面阶段的作品暂不可发布为公开讨论室摘句。",
    readingBookPublicQuoteBlocked:
      "共读书籍章节摘句受版权隔离约束，仅可存入私密抽屉或设为仅成员可见。",
  },
} as const satisfies SiteCopyCatalog;

type ExactEqual<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

/**
 * Compile-time guarantee that `SITE_COPY` leaf keys and `@powlshaw/contracts` `CopyOverrideKey`
 * stay 1:1 identical with zero drift.
 */
export type SiteCopyLeafKey = DotLeafPaths<typeof SITE_COPY>;
const _assertCopyOverrideKeysExact: ExactEqual<SiteCopyLeafKey, CopyOverrideKey> = true;
void _assertCopyOverrideKeysExact;

function cloneDeepCatalog<T>(value: T): T {
  if (value === null || typeof value !== "object") {
    return value;
  }
  const copy: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    copy[key] = cloneDeepCatalog(child);
  }
  return copy as T;
}

function setLeafAtPath(target: Record<string, unknown>, path: CopyOverrideKey, text: string): void {
  const segments = path.split(".");
  let cursor: Record<string, unknown> = target;
  for (let i = 0; i < segments.length - 1; i += 1) {
    const seg = segments[i];
    if (!seg) return;
    const next = cursor[seg];
    if (next === null || typeof next !== "object") return;
    cursor = next as Record<string, unknown>;
  }
  const leaf = segments[segments.length - 1];
  if (leaf && typeof cursor[leaf] === "string") {
    cursor[leaf] = text;
  }
}

/**
 * Merges runtime `site_settings['site.copy_overrides']` onto `SITE_COPY` safely (`D67`).
 * Unknown keys, empty strings, or values exceeding `MAX_COPY_OVERRIDE_LENGTH` are ignored.
 */
export function resolveSiteCopy(overrides?: CopyOverridesMap | null): SiteCopyCatalog {
  if (!overrides || Object.keys(overrides).length === 0) {
    return SITE_COPY;
  }
  const merged = cloneDeepCatalog(SITE_COPY) as unknown as Record<string, unknown>;
  for (const [key, rawValue] of Object.entries(overrides)) {
    if (
      isCopyOverrideKey(key) &&
      typeof rawValue === "string" &&
      rawValue.length > 0 &&
      rawValue.length <= MAX_COPY_OVERRIDE_LENGTH
    ) {
      setLeafAtPath(merged, key, rawValue);
    }
  }
  return merged as unknown as SiteCopyCatalog;
}

/**
 * Reads a single string value from a `SiteCopyCatalog` by its typed `CopyOverrideKey` dot-path.
 */
export function getSiteCopyByKey(catalog: SiteCopyCatalog, key: CopyOverrideKey): string {
  const segments = key.split(".");
  let cursor: unknown = catalog;
  for (const seg of segments) {
    if (cursor === null || typeof cursor !== "object") {
      return "";
    }
    cursor = (cursor as Record<string, unknown>)[seg];
  }
  return typeof cursor === "string" ? cursor : "";
}

/**
 * Replaces `{token}` placeholders in a `SITE_COPY` template string without regex injection risk.
 */
export function formatSiteCopy(
  template: string,
  params: Readonly<Record<string, string | number>>,
): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (full, token: string) => {
    if (Object.hasOwn(params, token)) {
      const value = params[token];
      return value !== undefined ? String(value) : full;
    }
    return full;
  });
}

/**
 * D29 Visual Direction Specimen centralized copy (`02 §R3.3, §8`, `D29`, `D58–D67`).
 * Kept as a separate frozen export so `SITE_COPY` leaf keys remain 1:1 synchronized with `@powlshaw/contracts` `CopyOverrideKey`.
 */
export const SPECIMEN_COPY = Object.freeze({
  pageTitle: "D29 视觉定调样张",
  eyebrow: "P1 · 视觉定调与排印工程签收卷",
  heading: "破晓季刊排印规范与九项定调样张",
  lead: "本卷同屏陈列暖昼清润和纸与暖墨夜灯下墨纸、三档无缝纸纹、五级开源字体与全角标点挤压、十六枚公版博物铜版题饰、形色正交双编码、排印控件与四项仪式动效，供主创实机目视签收。",
  openBookWorkbenchLink: "进入内书三栏工作台样张（1280px [A+ 21px] 几何核验） →",
  backToEditorialSpecimen: "← 返回外刊九项总览样张",
  sections: {
    s1Eyebrow: "签收一 · 纸墨色板与 3+9 骨架",
    s1Title: "暖昼 / 暖墨夜四底三墨与旧版冷灰淘汰对照",
    s1Note: "全站取消冷蓝夜底与冷灰细线，微暖炭墨在昼夜四类底纸上全面达成 AAA 对比度。",
    warmInkLabel: "现行基线 · 微暖炭墨（#1A1916 / #3D3A34 / #5C5850）",
    legacyColdLabel: "淘汰参考 · 旧冷灰墨（#181A1F / #3A3F4A / #565B66 · 仅留样张对照）",
    s2Eyebrow: "签收二 · 内书和纸瓦片三档比对",
    s2Title: "256×256 预烘无缝 AVIF 纸纹不透明度实机校准",
    s2Note:
      "纸纹仅铺设于内书外框 --bg-washi-frame，浮动书页 --bg-book-page 与阅读眉栏 100% 零纹理。",
    grainTierLow: "浅档（昼 0.04 / 夜 0.03）",
    grainTierMid: "中档默认（昼 0.06 / 夜 0.04）",
    grainTierHigh: "深档（昼 0.08 / 夜 0.05）",
    floatingSheetSample: "浮动书页纯净无纹区（washi ↔ book ≥ 1.20:1）",
    s3Eyebrow: "签收三 · 三级线制与漫游索书卡",
    s3Title: "L1 栏头线自动消重、长短列表呼吸律与双层对战行",
    s3ShortListHeading: "短列表（≤ 8 行 · 自动隐藏行间线靠行距呼吸）",
    s3LongListHeading: "长列表（> 8 行 · L3 半透明细线 + 悬停左侧 2px 竖标）",
    s3CallSlipExcerpt:
      "冬至后第三场雪落下来的时候，旧天文台的铜浑仪还停在去岁春分的刻度上。守夜人把煤油灯拨低半寸，听见山谷尽头的铁轨传来一声极轻的震颤——那是十年才途经此地一次的夜间邮政列车。",
    s4Eyebrow: "签收四 · 字体栈与标点归位",
    s4Title: "源流明体 · 思源宋体 · 霞鹜文楷与 PS-CJK-Punct 连续标点挤压",
    s4PunctSampleZh:
      "中文语境（PS-CJK-Punct + chws）：他说：“破晓将至——你听见《星图》里的回响了吗？”（「正是此刻。」）《旧制》，卷一。",
    s4PunctSampleEn:
      "Latin Context (Newsreader Native — no PS-CJK-Punct): “Dawn breaks — ‘listen to the astrolabe’s quiet chime,’ she wrote in Vol. IX…”",
    s4IndentModeLabel: "中文铅印默认（cjk_indent · 首行缩进 2em + 零段距）",
    s4ModernModeLabel: "现代随笔块状（modern_block · 零缩进 + 空 1 --lh 段距）",
    s4SamplePara1:
      "纸页并非盛放字句的透明器皿，它本身便参与着每一次呼吸与停顿。当铅字以四十宇一行落定于清润和纸之上，行间的留白便成了读者目光驻足的回廊。",
    s4SamplePara2:
      "至于页边的批注与题记，则交由霞鹜文楷与 Newsreader Italic 斜体轻声唱和，去除博客时代粗重的侧边竖条，仅凭两字缩进维系古籍眉批的克制分寸。",
    s4Blockquote:
      "「凡百工之事，皆贵平直方正；唯字里行间留三分温润，夜读方不刺目。」——《破晓排印札记 · Appendix Typography》",
    s5Eyebrow: "签收五 · 品牌印与十六枚铜版题饰",
    s5Title: "单路径阴刻飞鸟圆印、16 枚公版博物题饰（98px）与封面防碰撞核验",
    s5CoreHeading: "核心页眉与异常页题饰（AST-05 至 AST-14 · 10 枚）",
    s5ReserveHeading: "特活六色储备题饰库（AST-R1 至 AST-R6 · 6 枚，含 4 枚东亚博物）",
    s5CoverCollisionLabel: "季刊封面黄金开本防碰撞实测（三位馆藏数 816 × 右上浑天仪题饰）",
    s6Eyebrow: "签收六 · 整像素形符与方头图标",
    s6Title: "赛道 / 阵营响应式内联 SVG（6px · 7px · 9px）与内书方头尖角图标",
    s6IconNotice:
      "红线声明：<Icon /> 覆写 square/miter 方头尖角，严格限定仅内书工具栏、眉栏与信箱调用；外刊层 100% 零图标。",
    s6MarkWallLabel: "书房点格子触控热区校准（≥ 44×44px 直角方格）",
    s7Eyebrow: "签收七 · 特活色库与色弱模拟",
    s7Title: "六组双令牌传统色与双阵营正交互补对（正常 / Protan / Deutan 实机滤镜）",
    s7PairDefault: "默认对 canglv_jiangzi（▲ 苍绿 vs ▼ 绛紫）",
    s7PairAlt: "备选对 jiangzi_tenghuang（▲ 绛紫 vs ▼ 藤黄）",
    s7VisionNormal: "正常色觉（OKLab ΔE ≥ 0.14）",
    s7VisionProtan: "红色弱模拟 Protan（ΔE ≥ 0.06）",
    s7VisionDeutan: "绿色弱模拟 Deutan（ΔE ≥ 0.06）",
    s8Eyebrow: "签收八 · 交互状态与四项仪式",
    s8Title: "排印式表单套件、形色正交反馈与四项受控仪式动效实验室",
    s8HeimuSample: "悬停或聚焦此处显影行内黑幕机密文字（未显影态零透字）",
    s8HighlightSample: "此句挂载固定藤黄派生高亮底 --hl-bg（昼 10.53:1 / 夜 8.04:1 AAA）",
    s8LinkSample: "中文超链接启用 skip-ink: none 不断裂底笔下划线",
    s8RitualTrigger: "重播当期三项事件仪式",
    s8ArchivedModeToggle: "切换已结项归档静默态（archived · 100% 零自动动画）",
    s9Eyebrow: "签收九 · 正文插图与迷你封面",
    s9Title: "ProseFigure 智能亮图夜间柔化、线稿纸色化与 OG 迷你排印封面",
    s9BrightCaption: "白底高亮度插图（is_bright=1 · 夜间自动施加 brightness(0.88) contrast(0.95)）",
    s9DarkCaption: "深色夜景原画（默认 100% 原貌保留，拒绝一刀切压暗）",
    s9PaperizeCaption:
      "黑白星图线稿（data-paperize · 昼 multiply 融纸 / 夜 invert+screen 化入墨纸）",
    s9OgPreviewLabel: "动态 OG 迷你排印封面（1200×630 比例与 300px 社交缩略图实测）",
  },
  bookWorkbench: {
    pageTitle: "内书三栏工作台几何样张",
    tocHeading: "卷目导航（固定 13.5rem）",
    tocToggleMobile: "展开卷目抽屉",
    chapters: [
      { index: "01", title: "第一章 · 子午线上的旧浑仪", words: 3420 },
      { index: "02", title: "第二章 · 压叶标本与冬夜来信", words: 4180 },
      { index: "03", title: "第三章 · 潮汐钟表匠的旁注", words: 3890 },
      { index: "04", title: "第四章 · 破晓前的最后一班列车", words: 5120 },
    ],
    workEyebrow: "第十届破晓正赛 · 科幻赛道参评卷",
    workTitle: "子午线上的旧浑仪与潮汐来信",
    workLead:
      "谨以此卷核验 1280px 视口下 [A+ 21px] 三栏全开零水平溢出，以及移动端 48px 单栏沉浸报头与底边常驻逃生角标。",
    workAuthor: "执笔：木墨 · 审校：破晓编委会",
    workCatalogSlip:
      "馆藏编目签 · 抽选词签：〔子午线〕〔压叶标本〕〔夜行列车〕 · 装帧策略：跟随全站昼夜纸墨",
    asideHeading: "页边原注与共读便笺（固定 15.5rem）",
    asideNote1:
      "〔原注一〕浑仪赤道环刻周天三百六十五又四分之一度，字号设下限 max(12.5px, 0.8em)，缩至 14px 亦不发虚。",
    asideNote2:
      "〔共读便笺 · 林深〕此处双破折号「——」经 PS-CJK-Punct 合字不断裂，右廊固定 248px 永不挤压中央四十宇版心。",
    asideNote3:
      "〔排版校记〕向下滚动逾一屏（100vh）后，键鼠桌面常驻 34px 护眼眉栏，触控与移动端浮现底边 [标准纸本] 逃生角标。",
  },
});
