/**
 * Canonical schema for D67 two-layer site copy dictionary (`apps/web/src/config/site-copy.ts`
 * + `site_settings['site.copy_overrides']`).
 *
 * `CopyOverrideKey` is strictly auto-derived from the leaf dot-paths of `SiteCopyCatalog`.
 */

export interface SiteCopyCatalog {
  readonly prologue: {
    readonly brandTitle: string;
    readonly brandLatin: string;
    readonly brandSubtitle: string;
    readonly sealAriaLabel: string;
    readonly primaryActionLabel: string;
    readonly secondaryActionLabel: string;
    readonly colophonTemplate: string;
    readonly themeLightLabel: string;
    readonly themeDarkLabel: string;
    readonly themeSwitchAriaLabel: string;
  };
  readonly chrome: {
    readonly siteTitle: string;
    readonly siteDescription: string;
    readonly eyebrow: {
      readonly activeEventPrefix: string;
      readonly offseasonTemplate: string;
      readonly wanderLink: string;
      readonly themeToggle: string;
      readonly themeLightFull: string;
      readonly themeDarkFull: string;
    };
    readonly nav: {
      readonly brandHomeAriaLabel: string;
      readonly powlshaw: string;
      readonly events: string;
      readonly reading: string;
      readonly salon: string;
      readonly lore: string;
      readonly archive: string;
      readonly search: string;
      readonly searchCompact: string;
      readonly inbox: string;
      readonly inboxUnreadTemplate: string;
      readonly desk: string;
      readonly login: string;
      readonly logout: string;
      readonly mobileDrawerOpen: string;
      readonly mobileDrawerClose: string;
      readonly mobileDrawerTitle: string;
    };
    readonly readerBar: {
      readonly back: string;
      readonly backCompact: string;
      readonly standardPaper: string;
      readonly standardPaperCompact: string;
      readonly originalSkin: string;
      readonly toc: string;
      readonly bubblesToggle: string;
      readonly coReadingMode: string;
      readonly spoilerLockOn: string;
      readonly spoilerLockOff: string;
      readonly fontDecrease: string;
      readonly fontIncrease: string;
      readonly fontDecreaseAria: string;
      readonly fontIncreaseAria: string;
      readonly mobileToolsTrigger: string;
      readonly lightOnlyNotice: string;
      readonly customOnlyNotice: string;
    };
    readonly status: {
      readonly loadingDelayed: string;
      readonly offlineBanner: string;
      readonly onlineRestored: string;
      readonly successPrefix: string;
      readonly errorPrefix: string;
      readonly dangerPrefix: string;
    };
    readonly glyphs: {
      readonly trackFantasy: string;
      readonly trackScifi: string;
      readonly trackOutOfComp: string;
      readonly trackSpecial: string;
      readonly trackTeaRoom: string;
      readonly trackAriaTemplate: string;
      readonly factionAriaTemplate: string;
      readonly stampNew: string;
      readonly stampUpdated: string;
      readonly stampFinalist: string;
      readonly stampCanon: string;
      readonly stampApocrypha: string;
    };
    readonly colophon: {
      readonly foundedLabel: string;
      readonly statsTemplate: string;
      readonly acknowledgementNote: string;
      readonly rssLabel: string;
      readonly aboutLabel: string;
      readonly backToPrologue: string;
    };
    readonly searchModal: {
      readonly dialogTitle: string;
      readonly inputPlaceholder: string;
      readonly quickLinksHeading: string;
      readonly groupWorks: string;
      readonly groupAuthors: string;
      readonly groupReviews: string;
      readonly groupEssays: string;
      readonly groupLore: string;
      readonly groupSalon: string;
      readonly groupBookChapters: string;
      readonly groupMyBubbles: string;
      readonly spoilerFoldLabel: string;
      readonly keyboardHint: string;
      readonly closeLabel: string;
    };
  };
  readonly pages: {
    readonly home: {
      readonly mainEventEyebrow: string;
      readonly specialEventEyebrow: string;
      readonly offseasonEyebrow: string;
      readonly offseasonTitle: string;
      readonly offseasonLead: string;
      readonly keywordsLabel: string;
      readonly enterDirectoryLink: string;
      readonly enterReviewsLink: string;
      readonly enterAskboxLink: string;
      readonly clockLabel: string;
      readonly clockFallbackQuote: string;
      readonly recentWorksEyebrow: string;
      readonly viewAllWorksLink: string;
      readonly chronicleEyebrow: string;
      readonly chronicleEditionSuffix: string;
      readonly chronicleSpecialLabel: string;
      readonly bulletinsEyebrow: string;
      readonly bulletinPinnedBadge: string;
    };
    readonly wander: {
      readonly eyebrow: string;
      readonly title: string;
      readonly lead: string;
      readonly callSlipHeader: string;
      readonly openFullWork: string;
      readonly drawNextCard: string;
      readonly filterAll: string;
      readonly filterShort: string;
      readonly filterMediumLong: string;
      readonly filterFantasy: string;
      readonly filterScifi: string;
      readonly filterSpecial: string;
      readonly deckReshuffledNotice: string;
      readonly almanacTitle: string;
      readonly suitableLabel: string;
      readonly avoidLabel: string;
      readonly practicePromptLabel: string;
      readonly drawPracticeWords: string;
    };
    readonly archive: {
      readonly eyebrow: string;
      readonly title: string;
      readonly lead: string;
      readonly tabTable: string;
      readonly tabTimeline: string;
      readonly sortLabel: string;
      readonly sortPublishedDesc: string;
      readonly sortPublishedAsc: string;
      readonly sortWordsDesc: string;
      readonly sortWordsAsc: string;
      readonly sortEditionDesc: string;
      readonly sortEditionAsc: string;
      readonly includeFilterLabel: string;
      readonly excludeFilterLabel: string;
      readonly resetFilters: string;
      readonly conflictExcludeWinsNotice: string;
      readonly loadMore: string;
      readonly addToBasket: string;
      readonly removeFromBasket: string;
      readonly basketStatusTemplate: string;
      readonly basketClearDanger: string;
      readonly exportEpubAction: string;
      readonly printA5Action: string;
      readonly openSaddleStitchTool: string;
      readonly saddleStitchTitle: string;
      readonly saddleStitchDropHint: string;
      readonly overPageLimitWarning: string;
      readonly skippedUnavailableWorksNotice: string;
    };
    readonly about: {
      readonly eyebrow: string;
      readonly title: string;
      readonly lead: string;
      readonly floorplanTitle: string;
      readonly floorplanAccessibleHeading: string;
      readonly charterEyebrow: string;
      readonly evolutionEyebrow: string;
      readonly evolutionSummary: string;
    };
    readonly auth: {
      readonly loginEyebrow: string;
      readonly loginTitle: string;
      readonly loginLead: string;
      readonly usernameLabel: string;
      readonly passwordLabel: string;
      readonly loginSubmit: string;
      readonly goRegisterLink: string;
      readonly goResetPasswordLink: string;
      readonly registerEyebrow: string;
      readonly registerTitle: string;
      readonly registerLead: string;
      readonly inviteCodeLabel: string;
      readonly initialPenNameLabel: string;
      readonly registerSubmit: string;
      readonly resetEyebrow: string;
      readonly resetTitle: string;
      readonly resetLead: string;
      readonly resetTokenLabel: string;
      readonly newPasswordLabel: string;
      readonly resetSubmit: string;
    };
    readonly authorStudy: {
      readonly eyebrow: string;
      readonly tabOverview: string;
      readonly tabWorks: string;
      readonly tabReviews: string;
      readonly tabReading: string;
      readonly tabAskbox: string;
      readonly expandAllTemplate: string;
      readonly relatedAuthorsLabel: string;
      readonly privateDrawerEntry: string;
      readonly viewGridWall: string;
      readonly viewTextList: string;
    };
    readonly work: {
      readonly wordCountTemplate: string;
      readonly bgmBoxTrigger: string;
      readonly prevChapter: string;
      readonly chapterDirectory: string;
      readonly nextChapter: string;
      readonly likeAction: string;
      readonly markWish: string;
      readonly markReading: string;
      readonly markDone: string;
      readonly markDrawerTitle: string;
      readonly markTagsPlaceholder: string;
      readonly markMemoPlaceholder: string;
      readonly markPublicLabel: string;
      readonly markSaveAction: string;
      readonly eventReviewsBanner: string;
      readonly commentsHeading: string;
      readonly commentPlaceholder: string;
      readonly commentSubmit: string;
      readonly replyAction: string;
      readonly deleteCommentDanger: string;
      readonly authorBadge: string;
      readonly blindAuthorOptInTemplate: string;
      readonly blindAuthorTimingHint: string;
      readonly removedCommentPlaceholder: string;
      readonly internalCollectionPlaceholder: string;
    };
    readonly powlshaw: {
      readonly eyebrow: string;
      readonly title: string;
      readonly lead: string;
      readonly currentRoundHeading: string;
      readonly ruleGen1To3: string;
      readonly ruleGen4: string;
      readonly ruleGen5Plus: string;
      readonly enterReviewsLink: string;
      readonly enterAskboxLink: string;
      readonly addEditionToBasket: string;
    };
    readonly events: {
      readonly eyebrow: string;
      readonly title: string;
      readonly lead: string;
      readonly statusPrep: string;
      readonly statusWriting: string;
      readonly statusReview: string;
      readonly statusTalk: string;
      readonly statusArchived: string;
      readonly overviewAndPoolTab: string;
      readonly sandboxModeToggle: string;
      readonly sandboxReadonlyNotice: string;
      readonly sandboxReplayReveal: string;
      readonly errataSectionTitle: string;
      readonly blindImmediateDisclaimer: string;
      readonly probeReferenceHint: string;
      readonly bpPendingRevealScore: string;
      readonly bpTagPoolTrigger: string;
      readonly bpTagAvailable: string;
      readonly bpTagExhausted: string;
      readonly bpVoteApprove: string;
      readonly bpVotesReadonlySuffix: string;
      readonly bpCoachAmbushStamp: string;
      readonly cowritePostscriptsHeading: string;
      readonly parallelReaderHeading: string;
    };
    readonly reviews: {
      readonly eyebrow: string;
      readonly titleSuffix: string;
      readonly matrixDrawerTrigger: string;
      readonly matrixStatsTemplate: string;
      readonly viewByWork: string;
      readonly viewByJudge: string;
      readonly viewWideTable: string;
      readonly filterAll: string;
      readonly filterLongOnly: string;
      readonly filterCitedOrSeconded: string;
      readonly filterUnreviewedByMe: string;
      readonly votePass: string;
      readonly voteFail: string;
      readonly voteAbstain: string;
      readonly secondAction: string;
      readonly secondedLabel: string;
      readonly citeSelectionAction: string;
      readonly citedByCountTemplate: string;
      readonly addPostscriptAction: string;
      readonly expandMorePostscriptsTemplate: string;
      readonly quoteRevisedBadge: string;
      readonly removedReviewPlaceholder: string;
      readonly archivedRemovedFoldTitle: string;
      readonly exportPublicWorkbook: string;
      readonly askboxTitle: string;
      readonly askboxRealNameOption: string;
      readonly askboxAnonymousOption: string;
      readonly askboxAnonymousDisplayName: string;
      readonly askboxQuestionPlaceholder: string;
      readonly askboxLimitHint: string;
      readonly askboxSubmitAction: string;
      readonly askboxClosedNotice: string;
      readonly askboxHeldForRevealNotice: string;
      readonly askboxExportCardsAction: string;
    };
    readonly reading: {
      readonly eyebrow: string;
      readonly title: string;
      readonly lead: string;
      readonly statusRecruiting: string;
      readonly statusActive: string;
      readonly statusConcluded: string;
      readonly enrollAction: string;
      readonly continueReadingAction: string;
      readonly publicEnrolledCountTemplate: string;
      readonly scheduleHeading: string;
      readonly progressMatrixTitle: string;
      readonly essaysHeading: string;
      readonly writeEssayAction: string;
      readonly essaySpoilerFoldTemplate: string;
      readonly tabNotesOnDemand: string;
      readonly tabNotesStream: string;
      readonly filterAllPartners: string;
      readonly filterMineOnly: string;
      readonly bubbleSharedOption: string;
      readonly bubblePrivateOption: string;
      readonly reactionClever: string;
      readonly reactionAgree: string;
      readonly withdrawnBubblePlaceholder: string;
      readonly orphanedBubblesFoldTitle: string;
      readonly finishBookMarkPrompt: string;
      readonly essayTitleLabel: string;
      readonly essayPublicQuoteLimitHint: string;
      readonly essayNotesDrawerTitle: string;
    };
    readonly salon: {
      readonly eyebrow: string;
      readonly title: string;
      readonly lead: string;
      readonly tabAll: string;
      readonly tabChat: string;
      readonly tabJournal: string;
      readonly tabQuote: string;
      readonly tabProposal: string;
      readonly sortByActivity: string;
      readonly sortByCreated: string;
      readonly newPostAction: string;
      readonly proposalOpenBadge: string;
      readonly proposalAdoptedBadge: string;
      readonly proposalArchivedBadge: string;
      readonly pinnedBadge: string;
      readonly editedSuffix: string;
      readonly collapsedExpandAction: string;
      readonly quoteOpenWorkAction: string;
      readonly deletePostDanger: string;
      readonly deletedPostPlaceholder: string;
    };
    readonly lore: {
      readonly eyebrow: string;
      readonly title: string;
      readonly lead: string;
      readonly teaserEyebrow: string;
      readonly teaserTitle: string;
      readonly teaserDescription: string;
      readonly teaserBackHome: string;
      readonly archivedReadonlyBadge: string;
      readonly infoboxHeading: string;
      readonly revisionsTrigger: string;
      readonly backlinksHeading: string;
      readonly missingWikilinkHint: string;
      readonly previewSpoilerFold: string;
    };
    readonly inbox: {
      readonly eyebrow: string;
      readonly title: string;
      readonly tabAll: string;
      readonly tabUnread: string;
      readonly markAllReadAction: string;
      readonly rssSettingsTrigger: string;
      readonly rssGenerateAction: string;
      readonly rssResetDanger: string;
      readonly rssOneTimeSecretHint: string;
    };
  };
  readonly desk: {
    readonly eyebrow: string;
    readonly title: string;
    readonly navDraftsAndWorks: string;
    readonly navNewWork: string;
    readonly navPrivateDrawer: string;
    readonly navPenNames: string;
    readonly navHistoricalClaims: string;
    readonly navAccountSettings: string;
    readonly navCuratorConsole: string;
    readonly navAdminConsole: string;
    readonly editor: {
      readonly modeZen: string;
      readonly modeSplit: string;
      readonly structureSingle: string;
      readonly structureMultiChapter: string;
      readonly autosaveSavedHint: string;
      readonly autosaveSavingHint: string;
      readonly importDocxOrMdHint: string;
      readonly markEnglishAction: string;
      readonly imageDimAuto: string;
      readonly imageDimForce: string;
      readonly imageDimExempt: string;
      readonly imagePaperizeLabel: string;
      readonly panePresets: string;
      readonly paneCustomCss: string;
      readonly paneAttachments: string;
      readonly paneRevisions: string;
      readonly colorFollowSite: string;
      readonly colorLightOnly: string;
      readonly colorCustomOnly: string;
      readonly indentCjk: string;
      readonly indentModern: string;
      readonly saveDraftAction: string;
      readonly publishAction: string;
      readonly publishUpdateAction: string;
      readonly withdrawToDraftDanger: string;
      readonly deleteDraftDanger: string;
      readonly cssColorOnlyWarning: string;
    };
    readonly drawer: {
      readonly title: string;
      readonly tabDrafts: string;
      readonly tabHighlights: string;
      readonly tabAskboxQueue: string;
      readonly pauseAskboxToggle: string;
      readonly batchArchiveAction: string;
      readonly silentMuteSenderDanger: string;
      readonly reportQuestionDanger: string;
      readonly coauthorMuteNotice: string;
    };
    readonly claims: {
      readonly title: string;
      readonly lead: string;
      readonly searchPlaceholder: string;
      readonly isolateOnApproveLabel: string;
      readonly proofNoteLabel: string;
      readonly submitClaimAction: string;
    };
    readonly curator: {
      readonly title: string;
      readonly conflictOfInterestBanner: string;
      readonly exportEditorWorkbook: string;
      readonly importEditorWorkbook: string;
      readonly confirmAdvancementTitle: string;
      readonly bpSettlementTitle: string;
      readonly tieOrWalkoverBadge: string;
      readonly confirmRevealAndSettleDanger: string;
    };
    readonly admin: {
      readonly title: string;
      readonly invitesHeading: string;
      readonly usersHeading: string;
      readonly issueResetTokenAction: string;
      readonly claimsApprovalHeading: string;
      readonly workTakedownAction: string;
      readonly workTakedownConfirmNotice: string;
      readonly readingAdminHeading: string;
      readonly readingCopyrightNotice: string;
      readonly readingEmergencyTakedownDanger: string;
      readonly copyOverridesHeading: string;
      readonly epigraphPoolHeading: string;
      readonly bulletinsAndCharterHeading: string;
      readonly loreGovernanceHeading: string;
    };
  };
  readonly empty: {
    readonly authorStudyPreparing: string;
    readonly authorWorks: string;
    readonly authorReviews: string;
    readonly authorReading: string;
    readonly authorAskbox: string;
    readonly homeRecentWorks: string;
    readonly homeBulletins: string;
    readonly wanderFiltered: string;
    readonly archiveFiltered: string;
    readonly searchNoResultsTemplate: string;
    readonly searchGoArchiveAction: string;
    readonly searchClearAction: string;
    readonly workComments: string;
    readonly eventTrackSubmissions: string;
    readonly reviewsFiltered: string;
    readonly askboxPublic: string;
    readonly readingBooks: string;
    readonly readingEssays: string;
    readonly readingChapterBubbles: string;
    readonly salonFeed: string;
    readonly loreUniverseEntries: string;
    readonly loreEntryBacklinks: string;
    readonly inboxNotifications: string;
    readonly drawerDrafts: string;
    readonly drawerHighlights: string;
    readonly drawerAskboxQueue: string;
  };
  readonly errors: {
    readonly notFoundEyebrow: string;
    readonly notFoundTitle: string;
    readonly notFoundDescription: string;
    readonly notFoundWanderAction: string;
    readonly notFoundHomeAction: string;
    readonly forbiddenEyebrow: string;
    readonly forbiddenTitle: string;
    readonly forbiddenDescription: string;
    readonly forbiddenLoginAction: string;
    readonly forbiddenHomeAction: string;
    readonly readingTakenDownTitle: string;
    readonly readingTakenDownDescription: string;
    readonly serviceUnavailableTitle: string;
    readonly serviceUnavailableDescription: string;
    readonly unexpectedErrorTitle: string;
    readonly unexpectedErrorDescription: string;
    readonly retryAction: string;
    readonly unauthorized: string;
    readonly rateLimited: string;
    readonly versionConflict: string;
    readonly inviteCodeInvalid: string;
    readonly resetTokenExpired: string;
    readonly capabilityMatrixInvalid: string;
    readonly missingNonCompetingTrustee: string;
    readonly selfPassVoteBlocked: string;
    readonly coachAmbushQuotaExceeded: string;
    readonly probeTimeout: string;
    readonly publicEssayQuoteLimitExceeded: string;
    readonly salonEditWindowExpired: string;
    readonly blindWorkPublicQuoteBlocked: string;
    readonly readingBookPublicQuoteBlocked: string;
  };
}

export type DotLeafPaths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${DotLeafPaths<T[K]>}`;
}[keyof T & string];

/**
 * Strictly auto-derived union of every overridable leaf dot-path in `SiteCopyCatalog`.
 */
export type CopyOverrideKey = DotLeafPaths<SiteCopyCatalog>;

type KeyShape<T> = {
  readonly [K in keyof T]: T[K] extends string ? true : KeyShape<T[K]>;
};

const SITE_COPY_KEY_SHAPE = {
  prologue: {
    brandTitle: true,
    brandLatin: true,
    brandSubtitle: true,
    sealAriaLabel: true,
    primaryActionLabel: true,
    secondaryActionLabel: true,
    colophonTemplate: true,
    themeLightLabel: true,
    themeDarkLabel: true,
    themeSwitchAriaLabel: true,
  },
  chrome: {
    siteTitle: true,
    siteDescription: true,
    eyebrow: {
      activeEventPrefix: true,
      offseasonTemplate: true,
      wanderLink: true,
      themeToggle: true,
      themeLightFull: true,
      themeDarkFull: true,
    },
    nav: {
      brandHomeAriaLabel: true,
      powlshaw: true,
      events: true,
      reading: true,
      salon: true,
      lore: true,
      archive: true,
      search: true,
      searchCompact: true,
      inbox: true,
      inboxUnreadTemplate: true,
      desk: true,
      login: true,
      logout: true,
      mobileDrawerOpen: true,
      mobileDrawerClose: true,
      mobileDrawerTitle: true,
    },
    readerBar: {
      back: true,
      backCompact: true,
      standardPaper: true,
      standardPaperCompact: true,
      originalSkin: true,
      toc: true,
      bubblesToggle: true,
      coReadingMode: true,
      spoilerLockOn: true,
      spoilerLockOff: true,
      fontDecrease: true,
      fontIncrease: true,
      fontDecreaseAria: true,
      fontIncreaseAria: true,
      mobileToolsTrigger: true,
      lightOnlyNotice: true,
      customOnlyNotice: true,
    },
    status: {
      loadingDelayed: true,
      offlineBanner: true,
      onlineRestored: true,
      successPrefix: true,
      errorPrefix: true,
      dangerPrefix: true,
    },
    glyphs: {
      trackFantasy: true,
      trackScifi: true,
      trackOutOfComp: true,
      trackSpecial: true,
      trackTeaRoom: true,
      trackAriaTemplate: true,
      factionAriaTemplate: true,
      stampNew: true,
      stampUpdated: true,
      stampFinalist: true,
      stampCanon: true,
      stampApocrypha: true,
    },
    colophon: {
      foundedLabel: true,
      statsTemplate: true,
      acknowledgementNote: true,
      rssLabel: true,
      aboutLabel: true,
      backToPrologue: true,
    },
    searchModal: {
      dialogTitle: true,
      inputPlaceholder: true,
      quickLinksHeading: true,
      groupWorks: true,
      groupAuthors: true,
      groupReviews: true,
      groupEssays: true,
      groupLore: true,
      groupSalon: true,
      groupBookChapters: true,
      groupMyBubbles: true,
      spoilerFoldLabel: true,
      keyboardHint: true,
      closeLabel: true,
    },
  },
  pages: {
    home: {
      mainEventEyebrow: true,
      specialEventEyebrow: true,
      offseasonEyebrow: true,
      offseasonTitle: true,
      offseasonLead: true,
      keywordsLabel: true,
      enterDirectoryLink: true,
      enterReviewsLink: true,
      enterAskboxLink: true,
      clockLabel: true,
      clockFallbackQuote: true,
      recentWorksEyebrow: true,
      viewAllWorksLink: true,
      chronicleEyebrow: true,
      chronicleEditionSuffix: true,
      chronicleSpecialLabel: true,
      bulletinsEyebrow: true,
      bulletinPinnedBadge: true,
    },
    wander: {
      eyebrow: true,
      title: true,
      lead: true,
      callSlipHeader: true,
      openFullWork: true,
      drawNextCard: true,
      filterAll: true,
      filterShort: true,
      filterMediumLong: true,
      filterFantasy: true,
      filterScifi: true,
      filterSpecial: true,
      deckReshuffledNotice: true,
      almanacTitle: true,
      suitableLabel: true,
      avoidLabel: true,
      practicePromptLabel: true,
      drawPracticeWords: true,
    },
    archive: {
      eyebrow: true,
      title: true,
      lead: true,
      tabTable: true,
      tabTimeline: true,
      sortLabel: true,
      sortPublishedDesc: true,
      sortPublishedAsc: true,
      sortWordsDesc: true,
      sortWordsAsc: true,
      sortEditionDesc: true,
      sortEditionAsc: true,
      includeFilterLabel: true,
      excludeFilterLabel: true,
      resetFilters: true,
      conflictExcludeWinsNotice: true,
      loadMore: true,
      addToBasket: true,
      removeFromBasket: true,
      basketStatusTemplate: true,
      basketClearDanger: true,
      exportEpubAction: true,
      printA5Action: true,
      openSaddleStitchTool: true,
      saddleStitchTitle: true,
      saddleStitchDropHint: true,
      overPageLimitWarning: true,
      skippedUnavailableWorksNotice: true,
    },
    about: {
      eyebrow: true,
      title: true,
      lead: true,
      floorplanTitle: true,
      floorplanAccessibleHeading: true,
      charterEyebrow: true,
      evolutionEyebrow: true,
      evolutionSummary: true,
    },
    auth: {
      loginEyebrow: true,
      loginTitle: true,
      loginLead: true,
      usernameLabel: true,
      passwordLabel: true,
      loginSubmit: true,
      goRegisterLink: true,
      goResetPasswordLink: true,
      registerEyebrow: true,
      registerTitle: true,
      registerLead: true,
      inviteCodeLabel: true,
      initialPenNameLabel: true,
      registerSubmit: true,
      resetEyebrow: true,
      resetTitle: true,
      resetLead: true,
      resetTokenLabel: true,
      newPasswordLabel: true,
      resetSubmit: true,
    },
    authorStudy: {
      eyebrow: true,
      tabOverview: true,
      tabWorks: true,
      tabReviews: true,
      tabReading: true,
      tabAskbox: true,
      expandAllTemplate: true,
      relatedAuthorsLabel: true,
      privateDrawerEntry: true,
      viewGridWall: true,
      viewTextList: true,
    },
    work: {
      wordCountTemplate: true,
      bgmBoxTrigger: true,
      prevChapter: true,
      chapterDirectory: true,
      nextChapter: true,
      likeAction: true,
      markWish: true,
      markReading: true,
      markDone: true,
      markDrawerTitle: true,
      markTagsPlaceholder: true,
      markMemoPlaceholder: true,
      markPublicLabel: true,
      markSaveAction: true,
      eventReviewsBanner: true,
      commentsHeading: true,
      commentPlaceholder: true,
      commentSubmit: true,
      replyAction: true,
      deleteCommentDanger: true,
      authorBadge: true,
      blindAuthorOptInTemplate: true,
      blindAuthorTimingHint: true,
      removedCommentPlaceholder: true,
      internalCollectionPlaceholder: true,
    },
    powlshaw: {
      eyebrow: true,
      title: true,
      lead: true,
      currentRoundHeading: true,
      ruleGen1To3: true,
      ruleGen4: true,
      ruleGen5Plus: true,
      enterReviewsLink: true,
      enterAskboxLink: true,
      addEditionToBasket: true,
    },
    events: {
      eyebrow: true,
      title: true,
      lead: true,
      statusPrep: true,
      statusWriting: true,
      statusReview: true,
      statusTalk: true,
      statusArchived: true,
      overviewAndPoolTab: true,
      sandboxModeToggle: true,
      sandboxReadonlyNotice: true,
      sandboxReplayReveal: true,
      errataSectionTitle: true,
      blindImmediateDisclaimer: true,
      probeReferenceHint: true,
      bpPendingRevealScore: true,
      bpTagPoolTrigger: true,
      bpTagAvailable: true,
      bpTagExhausted: true,
      bpVoteApprove: true,
      bpVotesReadonlySuffix: true,
      bpCoachAmbushStamp: true,
      cowritePostscriptsHeading: true,
      parallelReaderHeading: true,
    },
    reviews: {
      eyebrow: true,
      titleSuffix: true,
      matrixDrawerTrigger: true,
      matrixStatsTemplate: true,
      viewByWork: true,
      viewByJudge: true,
      viewWideTable: true,
      filterAll: true,
      filterLongOnly: true,
      filterCitedOrSeconded: true,
      filterUnreviewedByMe: true,
      votePass: true,
      voteFail: true,
      voteAbstain: true,
      secondAction: true,
      secondedLabel: true,
      citeSelectionAction: true,
      citedByCountTemplate: true,
      addPostscriptAction: true,
      expandMorePostscriptsTemplate: true,
      quoteRevisedBadge: true,
      removedReviewPlaceholder: true,
      archivedRemovedFoldTitle: true,
      exportPublicWorkbook: true,
      askboxTitle: true,
      askboxRealNameOption: true,
      askboxAnonymousOption: true,
      askboxAnonymousDisplayName: true,
      askboxQuestionPlaceholder: true,
      askboxLimitHint: true,
      askboxSubmitAction: true,
      askboxClosedNotice: true,
      askboxHeldForRevealNotice: true,
      askboxExportCardsAction: true,
    },
    reading: {
      eyebrow: true,
      title: true,
      lead: true,
      statusRecruiting: true,
      statusActive: true,
      statusConcluded: true,
      enrollAction: true,
      continueReadingAction: true,
      publicEnrolledCountTemplate: true,
      scheduleHeading: true,
      progressMatrixTitle: true,
      essaysHeading: true,
      writeEssayAction: true,
      essaySpoilerFoldTemplate: true,
      tabNotesOnDemand: true,
      tabNotesStream: true,
      filterAllPartners: true,
      filterMineOnly: true,
      bubbleSharedOption: true,
      bubblePrivateOption: true,
      reactionClever: true,
      reactionAgree: true,
      withdrawnBubblePlaceholder: true,
      orphanedBubblesFoldTitle: true,
      finishBookMarkPrompt: true,
      essayTitleLabel: true,
      essayPublicQuoteLimitHint: true,
      essayNotesDrawerTitle: true,
    },
    salon: {
      eyebrow: true,
      title: true,
      lead: true,
      tabAll: true,
      tabChat: true,
      tabJournal: true,
      tabQuote: true,
      tabProposal: true,
      sortByActivity: true,
      sortByCreated: true,
      newPostAction: true,
      proposalOpenBadge: true,
      proposalAdoptedBadge: true,
      proposalArchivedBadge: true,
      pinnedBadge: true,
      editedSuffix: true,
      collapsedExpandAction: true,
      quoteOpenWorkAction: true,
      deletePostDanger: true,
      deletedPostPlaceholder: true,
    },
    lore: {
      eyebrow: true,
      title: true,
      lead: true,
      teaserEyebrow: true,
      teaserTitle: true,
      teaserDescription: true,
      teaserBackHome: true,
      archivedReadonlyBadge: true,
      infoboxHeading: true,
      revisionsTrigger: true,
      backlinksHeading: true,
      missingWikilinkHint: true,
      previewSpoilerFold: true,
    },
    inbox: {
      eyebrow: true,
      title: true,
      tabAll: true,
      tabUnread: true,
      markAllReadAction: true,
      rssSettingsTrigger: true,
      rssGenerateAction: true,
      rssResetDanger: true,
      rssOneTimeSecretHint: true,
    },
  },
  desk: {
    eyebrow: true,
    title: true,
    navDraftsAndWorks: true,
    navNewWork: true,
    navPrivateDrawer: true,
    navPenNames: true,
    navHistoricalClaims: true,
    navAccountSettings: true,
    navCuratorConsole: true,
    navAdminConsole: true,
    editor: {
      modeZen: true,
      modeSplit: true,
      structureSingle: true,
      structureMultiChapter: true,
      autosaveSavedHint: true,
      autosaveSavingHint: true,
      importDocxOrMdHint: true,
      markEnglishAction: true,
      imageDimAuto: true,
      imageDimForce: true,
      imageDimExempt: true,
      imagePaperizeLabel: true,
      panePresets: true,
      paneCustomCss: true,
      paneAttachments: true,
      paneRevisions: true,
      colorFollowSite: true,
      colorLightOnly: true,
      colorCustomOnly: true,
      indentCjk: true,
      indentModern: true,
      saveDraftAction: true,
      publishAction: true,
      publishUpdateAction: true,
      withdrawToDraftDanger: true,
      deleteDraftDanger: true,
      cssColorOnlyWarning: true,
    },
    drawer: {
      title: true,
      tabDrafts: true,
      tabHighlights: true,
      tabAskboxQueue: true,
      pauseAskboxToggle: true,
      batchArchiveAction: true,
      silentMuteSenderDanger: true,
      reportQuestionDanger: true,
      coauthorMuteNotice: true,
    },
    claims: {
      title: true,
      lead: true,
      searchPlaceholder: true,
      isolateOnApproveLabel: true,
      proofNoteLabel: true,
      submitClaimAction: true,
    },
    curator: {
      title: true,
      conflictOfInterestBanner: true,
      exportEditorWorkbook: true,
      importEditorWorkbook: true,
      confirmAdvancementTitle: true,
      bpSettlementTitle: true,
      tieOrWalkoverBadge: true,
      confirmRevealAndSettleDanger: true,
    },
    admin: {
      title: true,
      invitesHeading: true,
      usersHeading: true,
      issueResetTokenAction: true,
      claimsApprovalHeading: true,
      workTakedownAction: true,
      workTakedownConfirmNotice: true,
      readingAdminHeading: true,
      readingCopyrightNotice: true,
      readingEmergencyTakedownDanger: true,
      copyOverridesHeading: true,
      epigraphPoolHeading: true,
      bulletinsAndCharterHeading: true,
      loreGovernanceHeading: true,
    },
  },
  empty: {
    authorStudyPreparing: true,
    authorWorks: true,
    authorReviews: true,
    authorReading: true,
    authorAskbox: true,
    homeRecentWorks: true,
    homeBulletins: true,
    wanderFiltered: true,
    archiveFiltered: true,
    searchNoResultsTemplate: true,
    searchGoArchiveAction: true,
    searchClearAction: true,
    workComments: true,
    eventTrackSubmissions: true,
    reviewsFiltered: true,
    askboxPublic: true,
    readingBooks: true,
    readingEssays: true,
    readingChapterBubbles: true,
    salonFeed: true,
    loreUniverseEntries: true,
    loreEntryBacklinks: true,
    inboxNotifications: true,
    drawerDrafts: true,
    drawerHighlights: true,
    drawerAskboxQueue: true,
  },
  errors: {
    notFoundEyebrow: true,
    notFoundTitle: true,
    notFoundDescription: true,
    notFoundWanderAction: true,
    notFoundHomeAction: true,
    forbiddenEyebrow: true,
    forbiddenTitle: true,
    forbiddenDescription: true,
    forbiddenLoginAction: true,
    forbiddenHomeAction: true,
    readingTakenDownTitle: true,
    readingTakenDownDescription: true,
    serviceUnavailableTitle: true,
    serviceUnavailableDescription: true,
    unexpectedErrorTitle: true,
    unexpectedErrorDescription: true,
    retryAction: true,
    unauthorized: true,
    rateLimited: true,
    versionConflict: true,
    inviteCodeInvalid: true,
    resetTokenExpired: true,
    capabilityMatrixInvalid: true,
    missingNonCompetingTrustee: true,
    selfPassVoteBlocked: true,
    coachAmbushQuotaExceeded: true,
    probeTimeout: true,
    publicEssayQuoteLimitExceeded: true,
    salonEditWindowExpired: true,
    blindWorkPublicQuoteBlocked: true,
    readingBookPublicQuoteBlocked: true,
  },
} as const satisfies KeyShape<SiteCopyCatalog>;

export function collectCopyLeafPaths(node: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(node)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      keys.push(...collectCopyLeafPaths(value as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys;
}

export const COPY_OVERRIDE_KEYS: readonly CopyOverrideKey[] = Object.freeze(
  collectCopyLeafPaths(SITE_COPY_KEY_SHAPE) as CopyOverrideKey[],
);

const copyOverrideKeySet: ReadonlySet<string> = new Set<string>(COPY_OVERRIDE_KEYS);

export const MAX_COPY_OVERRIDE_LENGTH = 500;
export const DEFAULT_EPIGRAPH_MIN_CHARS = 18;
export const DEFAULT_EPIGRAPH_MAX_CHARS = 36;

export function isCopyOverrideKey(value: unknown): value is CopyOverrideKey {
  return typeof value === "string" && copyOverrideKeySet.has(value);
}
