import { z } from "zod";
import type {
  EmblemAssetKey,
  EventAccentKey,
  FactionKey,
  FactionPalettePair,
  TrackVariant,
} from "../constants.ts";
import type { SiteCopyCatalog } from "../site-copy-schema.ts";
import type { NotificationRow } from "../entities/identity.ts";
import type { WorkMarkRow, WorkRow } from "../entities/works.ts";
import type { EventAdvancementStatus, EventCategory, EventStatus } from "../entities/events.ts";
import type { ReviewPassVote } from "../entities/reviews.ts";
import type { ReadingBookRow } from "../entities/reading.ts";
import type { LoreEntryRow, LoreUniverseRow, SalonPostRow } from "../entities/salon-lore.ts";
import type { PublicAuthorDto, PublicAuthorLinkDto } from "./identity.ts";
import type {
  PublicCommentDto,
  PublicWorkBylinesDto,
  PublicWorkDto,
  PublicWorkMarkDto,
  PublicWorkReadingDto,
  PublicWorkSidenoteDto,
} from "./works.ts";
import type {
  EventBpLogDto,
  EventDto,
  EventInternalWorkPlaceholderDto,
  EventMatchVoteCountDto,
  EventRosterSlotDto,
} from "./events.ts";
import type {
  AskboxItemDto,
  ReviewCitationDto,
  ReviewPostscriptDto,
  ReviewSecondDto,
} from "./reviews.ts";
import type { PublicReadingBookDto, PublicReadingEssayDto } from "./reading.ts";
import type { PublicLoreEntryDto, PublicSalonPostDto, PublicSalonReplyDto } from "./salon-lore.ts";
import type { PublicBulletinDto } from "./discovery.ts";

const ulidPattern = /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/i;
const internalCollectionPlaceholderLabel = "[内部馆藏篇目 · 受邀登录后可见]" as const;

// ---------------------------------------------------------------------------
// 09 · Prologue, Home, Wander, Archive, Search & Literary Clock Composite DTOs
// ---------------------------------------------------------------------------

/**
 * Cached payload for `/` Prologue (`09 §3.0`, `P0-04`, `D66`).
 * Random epigraph draw happens strictly outside `'use cache'` in the client boundary.
 */
export interface ProloguePayloadDto {
  readonly epigraphPool: readonly string[];
  readonly publishedWorkCount: number;
  readonly copy: SiteCopyCatalog["prologue"];
}
export type ProloguePayloadDTO = ProloguePayloadDto;

/**
 * Response shape for `GET /api/literary-clock` (`09 §4 R1`).
 */
export interface LiteraryClockQuoteDto {
  readonly kind: "matched" | "fallback";
  readonly timeLabel: string;
  readonly quoteBefore: string;
  readonly matchedTimePhrase: string;
  readonly quoteAfter: string;
  readonly workTitle: string | null;
  readonly workSlug: string | null;
  readonly authorDisplayText: string | null;
}
export type LiteraryClockQuoteDTO = LiteraryClockQuoteDto;

/**
 * Sanitized row item for `<WorkIndexRow />` across all public/editorial directories (`02 §R4`).
 * Never contains `work.id` (ULID), `user_id`, `created_at`, or blind-phase timestamps/stamps.
 */
export interface WorkIndexItemDto {
  readonly indexLabel: string;
  readonly slug: string;
  readonly title: string;
  readonly subtitleHook: string;
  readonly trackVariant: TrackVariant;
  readonly trackName: string | null;
  readonly bylines: PublicWorkBylinesDto;
  readonly wordCount: number;
  readonly publishedDateLabel: string | null;
  readonly stampBadge: "new" | "updated" | null;
  readonly isFinalist: boolean;
  readonly eventBadge: {
    readonly slug: string;
    readonly title: string;
    readonly editionNumber: number | null;
    readonly roundCode: string | null;
  } | null;
  readonly tags: readonly string[];
}
export type WorkIndexItemDTO = WorkIndexItemDto;

export type WorkIndexListEntryDto = EventInternalWorkPlaceholderDto | WorkIndexItemDto;
export type WorkIndexListEntryDTO = WorkIndexListEntryDto;

export interface WorkIndexProjectionInput {
  readonly indexLabel: string;
  readonly work: WorkRow;
  readonly bylines: PublicWorkBylinesDto;
  readonly trackVariant: TrackVariant;
  readonly trackName?: string | null | undefined;
  readonly publishedDateLabel?: string | null | undefined;
  readonly stampBadge?: "new" | "updated" | null | undefined;
  readonly isFinalist?: boolean | undefined;
  readonly eventBadge?: WorkIndexItemDto["eventBadge"] | undefined;
  readonly tags?: readonly string[] | undefined;
  readonly audience?: "guest" | "member" | undefined;
}

/**
 * Safe projector for `<WorkIndexRow />` enforcing P0-06 (no ULID slug) and D54 (no timestamps or
 * NEW/UPD stamps while `bylines.kind === "anonymous"`, plus D22 placeholder for guests).
 */
export function toWorkIndexListEntryDto(
  input: WorkIndexProjectionInput,
): WorkIndexListEntryDto | null {
  const audience = input.audience ?? "guest";
  const { work, bylines } = input;
  if (work.visibility === "members_only") {
    if (audience === "guest") {
      return { kind: "internal_collection", label: internalCollectionPlaceholderLabel };
    }
  } else if (work.visibility !== "published") {
    return null;
  }

  if (work.slug.length === 0 || ulidPattern.test(work.slug)) {
    return null;
  }

  const isRevealed = bylines.kind === "signed";
  return {
    indexLabel: input.indexLabel,
    slug: work.slug,
    title: work.title,
    subtitleHook: work.subtitle_hook,
    trackVariant: input.trackVariant,
    trackName: input.trackName ?? null,
    bylines,
    wordCount: work.word_count,
    publishedDateLabel: isRevealed ? (input.publishedDateLabel ?? null) : null,
    stampBadge: isRevealed ? (input.stampBadge ?? null) : null,
    isFinalist: isRevealed ? Boolean(input.isFinalist) : false,
    eventBadge: input.eventBadge ?? null,
    tags: input.tags ? [...input.tags] : [],
  };
}

export interface HomeCoverViewDto {
  readonly kind: "main_event" | "special_event" | "offseason_archive";
  readonly numeral: string;
  readonly etchingKey: EmblemAssetKey;
  readonly accentKey: EventAccentKey | null;
  readonly eyebrow: string;
  readonly title: string;
  readonly keywords: readonly string[];
  readonly links: readonly { readonly label: string; readonly href: string }[];
  readonly eventSlug: string | null;
}
export type HomeCoverViewDTO = HomeCoverViewDto;

export interface HomePageViewDto {
  readonly cover: HomeCoverViewDto;
  readonly recentWorks: readonly WorkIndexItemDto[];
  readonly chronicleEditions: readonly {
    readonly editionNumber: number;
    readonly title: string;
    readonly href: string;
    readonly year: number;
  }[];
  readonly chronicleSpecialYears: readonly {
    readonly year: number;
    readonly eventCount: number;
    readonly href: string;
  }[];
  readonly bulletins: readonly PublicBulletinDto[];
  readonly colophonStats: {
    readonly publishedWorkCount: number;
    readonly totalNetWords: number;
    readonly foundedYear: number;
  };
}
export type HomePageViewDTO = HomePageViewDto;

export const WANDER_FILTER_KEYS = [
  "all",
  "short",
  "medium_long",
  "fantasy",
  "scifi",
  "special",
] as const;
export type WanderFilterKey = (typeof WANDER_FILTER_KEYS)[number];

/**
 * Candidate card in `/wander` (`09 §3.2`, `09 §4 R1`).
 * Restricted to `published` AND `is_revealed = 1` text works; hides title and author on the card face.
 */
export interface WanderCandidateDto {
  readonly callNumber: string;
  readonly workSlug: string;
  readonly trackVariant: TrackVariant;
  readonly sourceLabel: string;
  readonly wordCount: number;
  readonly lengthBucket: "short" | "medium_long";
  readonly openingExcerpt120: string;
}
export type WanderCandidateDTO = WanderCandidateDto;

export interface WanderAlmanacDto {
  readonly dateKey: string;
  readonly dateDisplayLabel: string;
  readonly suitable: readonly string[];
  readonly avoid: readonly string[];
  readonly practiceKeywordsPool: readonly string[];
}
export type WanderAlmanacDTO = WanderAlmanacDto;

export interface WanderPageViewDto {
  readonly candidates: readonly WanderCandidateDto[];
  readonly almanac: WanderAlmanacDto;
}
export type WanderPageViewDTO = WanderPageViewDto;

export const ARCHIVE_SORT_KEYS = [
  "published_desc",
  "published_asc",
  "words_desc",
  "words_asc",
  "edition_desc",
  "edition_asc",
] as const;
export type ArchiveSortKey = (typeof ARCHIVE_SORT_KEYS)[number];

export const ARCHIVE_VIEW_MODES = ["table", "timeline"] as const;
export type ArchiveViewMode = (typeof ARCHIVE_VIEW_MODES)[number];

export interface ArchiveFilterQueryDto {
  readonly includeTracks: readonly TrackVariant[];
  readonly excludeTracks: readonly TrackVariant[];
  readonly includeAuthorSlugs: readonly string[];
  readonly excludeAuthorSlugs: readonly string[];
  readonly includeTags: readonly string[];
  readonly excludeTags: readonly string[];
  readonly editions: readonly number[];
  readonly eventCategories: readonly EventCategory[];
  readonly minWords: number | null;
  readonly maxWords: number | null;
  readonly sort: ArchiveSortKey;
  readonly view: ArchiveViewMode;
  readonly page: number;
}
export type ArchiveFilterQueryDTO = ArchiveFilterQueryDto;

export interface ArchivePageViewDto {
  readonly query: ArchiveFilterQueryDto;
  readonly hasIncludeExcludeConflict: boolean;
  readonly totalCount: number;
  readonly pageSize: number;
  readonly groups: readonly {
    readonly groupKey: string;
    readonly groupLabel: string;
    readonly items: readonly WorkIndexItemDto[];
  }[];
  readonly facets: {
    readonly editions: readonly number[];
    readonly authors: readonly PublicAuthorLinkDto[];
    readonly tags: readonly string[];
  };
}
export type ArchivePageViewDTO = ArchivePageViewDto;

export interface AnthologyExportWorkDto {
  readonly slug: string;
  readonly title: string;
  readonly bylineText: string;
  readonly normalizedHorizontalHtml: string;
  readonly sidenotes: readonly PublicWorkSidenoteDto[];
  readonly wordCount: number;
  readonly publishedYearMonth: string | null;
}
export type AnthologyExportWorkDTO = AnthologyExportWorkDto;

export interface AnthologyBundleDto {
  readonly works: readonly AnthologyExportWorkDto[];
  readonly skippedSlugs: readonly string[];
  readonly estimatedA5Pages: number;
}
export type AnthologyBundleDTO = AnthologyBundleDto;

export const SEARCH_PUBLIC_GROUPS = [
  "works",
  "authors",
  "reviews",
  "essays",
  "lore",
  "salon",
  "book_chapters",
] as const;
export type SearchPublicGroupKey = (typeof SEARCH_PUBLIC_GROUPS)[number];
export type SearchPrivateGroupKey = "my_bubbles";

export interface SearchHitDto {
  readonly group: SearchPublicGroupKey | SearchPrivateGroupKey;
  readonly title: string;
  readonly href: string;
  readonly subtitleMeta: string | null;
  readonly trackVariant: TrackVariant | null;
  readonly isSpoilerZone: boolean;
  readonly excerptSegments: readonly {
    readonly text: string;
    readonly highlighted: boolean;
  }[];
}
export type SearchHitDTO = SearchHitDto;

export interface SearchResponseDto {
  readonly query: string;
  readonly totalCount: number;
  readonly groups: Readonly<Record<SearchPublicGroupKey, readonly SearchHitDto[]>>;
  readonly myBubbles: readonly SearchHitDto[] | null;
}
export type SearchResponseDTO = SearchResponseDto;

// ---------------------------------------------------------------------------
// 03 · Author Study, Ownership Check & Inbox Composite DTOs
// ---------------------------------------------------------------------------

export interface AuthorStudyViewDto {
  readonly author: PublicAuthorDto;
  readonly relatedAuthors: readonly PublicAuthorLinkDto[];
  readonly works: readonly WorkIndexItemDto[];
  readonly reviews: readonly {
    readonly eventSlug: string;
    readonly eventTitle: string;
    readonly trackVariant: TrackVariant;
    readonly workTitle: string;
    readonly workSlug: string | null;
    readonly judgePersonaAlias: string;
    readonly excerptText: string;
    readonly isLongReview: boolean;
    readonly publishedYear: string;
  }[];
  readonly readingMarks: readonly {
    readonly targetType: "work" | "reading_book";
    readonly slug: string;
    readonly title: string;
    readonly readStatus: "wish" | "reading" | "done";
    readonly tags: readonly string[];
    readonly shortMemo: string;
    readonly updatedDateLabel: string;
  }[];
  readonly readingEssays: readonly {
    readonly bookSlug: string;
    readonly bookTitle: string;
    readonly essayRef: string;
    readonly title: string;
    readonly hasSpoilerWarning: boolean;
    readonly maxSpoilerChapterIndex: number | null;
    readonly likesCount: number;
    readonly publishedDateLabel: string;
  }[];
  readonly askboxItems: readonly AskboxItemDto[];
}
export type AuthorStudyViewDTO = AuthorStudyViewDto;

export interface AuthorOwnershipDto {
  readonly isOwner: boolean;
  readonly drawerHref: string | null;
}
export type AuthorOwnershipDTO = AuthorOwnershipDto;

export interface InboxSummaryDto {
  readonly unreadCount: number;
}
export type InboxSummaryDTO = InboxSummaryDto;

export interface InboxNotificationItemDto {
  readonly notificationRef: string;
  readonly type: NotificationRow["type"];
  readonly actorDisplay: string;
  readonly targetType: NotificationRow["target_type"];
  readonly targetUrl: string;
  readonly excerpt50: string;
  readonly recipientAuthor: PublicAuthorLinkDto | null;
  readonly createdAt: string;
  readonly isRead: boolean;
}
export type InboxNotificationItemDTO = InboxNotificationItemDto;

export interface InboxPageViewDto {
  readonly filter: "all" | "unread";
  readonly selectedAuthorSlug: string | null;
  readonly ownAuthors: readonly PublicAuthorLinkDto[];
  readonly unreadCount: number;
  readonly items: readonly InboxNotificationItemDto[];
  readonly hasAccountRssToken: boolean;
}
export type InboxPageViewDTO = InboxPageViewDto;

// ---------------------------------------------------------------------------
// 04 · Works, Typography Config, CSS Sandbox & Single-Work Space Composite DTOs
// ---------------------------------------------------------------------------

export const SELF_HOSTED_FONTS = [
  "genryumin",
  "source_han_serif",
  "lxgw_wenkai",
  "newsreader",
  "jetbrains_mono",
] as const;
export type SelfHostedFontKey = (typeof SELF_HOSTED_FONTS)[number];

export const INDENT_MODES = ["cjk_indent", "modern_block"] as const;
export type IndentMode = (typeof INDENT_MODES)[number];

export const FLEURON_STYLES = ["ivy", "asterism", "triple_zero"] as const;
export type FleuronStyle = (typeof FLEURON_STYLES)[number];

export const workTypographyConfigSchema = z.object({
  displayFont: z.enum(SELF_HOSTED_FONTS).default("genryumin"),
  bodyFont: z.enum(SELF_HOSTED_FONTS).default("source_han_serif"),
  measureWidth: z.enum(["narrow_32", "standard_40", "wide_44"]).default("standard_40"),
  indentMode: z.enum(INDENT_MODES).default("cjk_indent"),
  fleuronStyle: z.enum(FLEURON_STYLES).default("ivy"),
});

export type WorkTypographyConfigDto = z.output<typeof workTypographyConfigSchema>;
export type WorkTypographyConfigDTO = WorkTypographyConfigDto;

export interface WorkTocItemDto {
  readonly id: string;
  readonly chapterSlug: string | null;
  readonly title: string;
  readonly level: 1 | 2 | 3;
  readonly wordCount: number | null;
}
export type WorkTocItemDTO = WorkTocItemDto;

export interface WorkRuleCredentialCardDto {
  readonly eventSlug: string;
  readonly eventTitle: string;
  readonly trackVariant: TrackVariant;
  readonly trackName: string;
  readonly kind: "keywords" | "kv_card" | "crisis_traits" | "bp_tags";
  readonly keywords: readonly string[];
  readonly kvPairs: readonly { readonly key: string; readonly value: string }[];
  readonly crisisScore: {
    readonly totalScore: number;
    readonly traits: readonly {
      readonly name: string;
      readonly pointsLabel: string;
      readonly doubled: boolean;
    }[];
  } | null;
  readonly bpLockedTags: readonly {
    readonly name: string;
    readonly description: string;
  }[];
}
export type WorkRuleCredentialCardDTO = WorkRuleCredentialCardDto;

export interface CssSandboxWarningDto {
  readonly code: string;
  readonly severity: "warning" | "stripped" | "error";
  readonly line: number | null;
  readonly column: number | null;
  readonly message: string;
}
export type CssSandboxWarningDTO = CssSandboxWarningDto;

export interface WorkCommentThreadDto {
  readonly floorNumber: number;
  readonly commentRef: string;
  readonly entry: PublicCommentDto;
  readonly dateLabel: string | null;
  readonly replies: readonly {
    readonly commentRef: string;
    readonly entry: Extract<PublicCommentDto, { readonly kind: "comment" }>;
    readonly dateLabel: string | null;
  }[];
}
export type WorkCommentThreadDTO = WorkCommentThreadDto;

export interface WorkReadingViewDto {
  readonly work: PublicWorkDto;
  readonly colorSchemePolicy: WorkRow["color_scheme_policy"];
  readonly compiledScopedCss: string;
  readonly typography: WorkTypographyConfigDto;
  readonly bylines: PublicWorkBylinesDto;
  readonly publishedDateLabel: string | null;
  readonly updatedStampLabel: string | null;
  readonly toc: readonly WorkTocItemDto[];
  readonly currentChapter: {
    readonly slug: string;
    readonly title: string;
    readonly prevChapterSlug: string | null;
    readonly nextChapterSlug: string | null;
  } | null;
  readonly reading: PublicWorkReadingDto;
  readonly attachments: readonly {
    readonly fileName: string;
    readonly kind: "pdf" | "gallery_image" | "attachment";
    readonly mimeType: string;
    readonly pageCount: number | null;
  }[];
  readonly credentialCard: WorkRuleCredentialCardDto | null;
  readonly parallelRelation: {
    readonly partnerWorkSlug: string;
    readonly partnerTitle: string;
    readonly alignment: readonly {
      readonly rowIndex: number;
      readonly sourceParagraphs: readonly number[];
      readonly derivedParagraphs: readonly number[];
    }[];
  } | null;
  readonly loreUniverse: {
    readonly slug: string;
    readonly name: string;
  } | null;
  readonly markSummary: {
    readonly likesCount: number;
    readonly wishCount: number;
    readonly readingCount: number;
    readonly doneCount: number;
    readonly topTags: readonly { readonly tag: string; readonly count: number }[];
    readonly recentMemos: readonly {
      readonly author: PublicAuthorLinkDto;
      readonly mark: PublicWorkMarkDto;
    }[];
  };
  readonly eventReviewsHref: string | null;
  readonly comments: readonly WorkCommentThreadDto[];
}
export type WorkReadingViewDTO = WorkReadingViewDto;

/**
 * Private viewer state from `GET /api/private/work-state/[slug]` (`P0-06`: strictly keyed by `works.slug`).
 */
export interface PrivateWorkViewerStateDto {
  readonly workSlug: string;
  readonly isWorkAuthor: boolean;
  readonly canSelfWithdrawToDraft: boolean;
  readonly blindStageAliasCode: string | null;
  readonly ownAuthors: readonly PublicAuthorLinkDto[];
  readonly myMark: {
    readonly liked: boolean;
    readonly readStatus: WorkMarkRow["read_status"];
    readonly tags: readonly string[];
    readonly shortMemo: string;
    readonly isPublic: boolean;
    readonly authorSlug: string | null;
  } | null;
  readonly bubbles: readonly MarginBubbleViewDto[];
}
export type PrivateWorkViewerStateDTO = PrivateWorkViewerStateDto;

// ---------------------------------------------------------------------------
// 05 · 5D Event Capabilities Validation & Faction BP Battle Board DTOs
// ---------------------------------------------------------------------------

export const EVENT_VISIBILITY_MODES = ["public_signed", "stage_anonymous"] as const;
export const EVENT_PAIRING_MODES = [
  "none",
  "keyword_pool",
  "derangement_blind_draw",
  "cowrite_pairing",
  "faction_bp_battle",
] as const;
export const EVENT_CREDENTIAL_MODES = ["none", "kv_card", "versioned_traits"] as const;
export const EVENT_READING_MODES = [
  "standard",
  "aquinas_parallel",
  "sandbox_tree",
  "literary_map",
  "cowrite_postscripts",
] as const;
export const EVENT_INTERACTION_MODES = [
  "none",
  "two_stage_prompt_vote",
  "guess_connections",
  "cowrite_glossary",
  "match_approval_vote",
] as const;

export interface EventCapabilitiesConfigDto {
  readonly visibilityMode: (typeof EVENT_VISIBILITY_MODES)[number];
  readonly pairingMode: (typeof EVENT_PAIRING_MODES)[number];
  readonly credentialMode: (typeof EVENT_CREDENTIAL_MODES)[number];
  readonly readingMode: (typeof EVENT_READING_MODES)[number];
  readonly interactionMode: (typeof EVENT_INTERACTION_MODES)[number];
  readonly allowMultiAuthorCowrite?: boolean | undefined;
  readonly hasManualWorkRelations?: boolean | undefined;
  readonly ruleSnapshotKind?: "crisis_traits" | "bp_tag_pool" | null | undefined;
}
export type EventCapabilitiesConfigDTO = EventCapabilitiesConfigDto;

/**
 * Enforces the 05 §4 R4 5D orthogonal capability matrix.
 */
export function validateEventCapabilities(
  config: EventCapabilitiesConfigDto,
): { readonly ok: true } | { readonly ok: false; readonly reason: string } {
  if (config.pairingMode === "faction_bp_battle") {
    if (
      config.visibilityMode !== "stage_anonymous" ||
      config.credentialMode !== "versioned_traits" ||
      config.interactionMode !== "match_approval_vote" ||
      config.ruleSnapshotKind === "crisis_traits" ||
      (config.ruleSnapshotKind !== undefined && config.ruleSnapshotKind !== "bp_tag_pool")
    ) {
      return {
        ok: false,
        reason:
          "faction_bp_battle requires stage_anonymous + versioned_traits (bp_tag_pool) + match_approval_vote",
      };
    }
  }

  if (
    config.interactionMode === "match_approval_vote" &&
    config.pairingMode !== "faction_bp_battle"
  ) {
    return {
      ok: false,
      reason: "match_approval_vote can only be enabled alongside faction_bp_battle",
    };
  }

  if (
    config.interactionMode === "guess_connections" &&
    config.visibilityMode !== "stage_anonymous"
  ) {
    return {
      ok: false,
      reason: "guess_connections requires stage_anonymous",
    };
  }

  if (
    (config.interactionMode === "cowrite_glossary" ||
      config.readingMode === "cowrite_postscripts") &&
    config.pairingMode !== "cowrite_pairing" &&
    !config.allowMultiAuthorCowrite
  ) {
    return {
      ok: false,
      reason:
        "cowrite_glossary and cowrite_postscripts require cowrite_pairing or allowMultiAuthorCowrite",
    };
  }

  if (
    config.readingMode === "aquinas_parallel" &&
    config.pairingMode !== "derangement_blind_draw" &&
    !config.hasManualWorkRelations
  ) {
    return {
      ok: false,
      reason: "aquinas_parallel requires derangement_blind_draw or manual work_relations",
    };
  }

  return { ok: true };
}

export const eventCapabilitiesConfigSchema = z
  .object({
    visibilityMode: z.enum(EVENT_VISIBILITY_MODES),
    pairingMode: z.enum(EVENT_PAIRING_MODES),
    credentialMode: z.enum(EVENT_CREDENTIAL_MODES),
    readingMode: z.enum(EVENT_READING_MODES),
    interactionMode: z.enum(EVENT_INTERACTION_MODES),
    allowMultiAuthorCowrite: z.boolean().optional(),
    hasManualWorkRelations: z.boolean().optional(),
    ruleSnapshotKind: z.enum(["crisis_traits", "bp_tag_pool"]).nullable().optional(),
  })
  .superRefine((val, ctx) => {
    const check = validateEventCapabilities(val);
    if (!check.ok) {
      ctx.addIssue({ code: "custom", message: check.reason });
    }
  });

export type EventBpSubmissionCardDto =
  | EventInternalWorkPlaceholderDto
  | {
      readonly kind: "work";
      readonly submissionRef: string;
      readonly workSlug: string;
      readonly title: string;
      readonly byline: PublicWorkBylinesDto;
      readonly wordCount: number;
      readonly lockedTagNames: readonly string[];
      readonly advancementStatus: Exclude<EventAdvancementStatus, "withdrawn">;
      readonly settlement: {
        readonly factionKey: FactionKey | null;
        readonly isCoachAmbush: boolean;
        readonly awardedPoints: number | null;
      } | null;
    };
export type EventBpSubmissionCardDTO = EventBpSubmissionCardDto;

/**
 * Full view payload for `/events/[slug]` dual-faction Tag BP battle board (`05 §3.2`, `D30`, `D39`, `D54`, `D59`).
 * Never exposes `voter_user_id`, blind `faction_key`, `is_coach_ambush`, `created_at`, or exact `initial_submitted_at`.
 */
export interface EventBpBoardDto {
  readonly event: EventDto;
  readonly parentEvent: { readonly slug: string; readonly title: string } | null;
  readonly siblingRounds: readonly {
    readonly slug: string;
    readonly roundCode: string | null;
    readonly title: string;
    readonly status: EventStatus;
  }[];
  readonly palettePair: FactionPalettePair;
  readonly factions: {
    readonly factionA: {
      readonly key: "faction_a";
      readonly name: string;
      readonly coachAliases: readonly string[];
      readonly memberAliases: readonly string[];
      readonly settledTotalScore: number;
    };
    readonly factionB: {
      readonly key: "faction_b";
      readonly name: string;
      readonly coachAliases: readonly string[];
      readonly memberAliases: readonly string[];
      readonly settledTotalScore: number;
    };
  };
  readonly hasUnsettledCurrentRound: boolean;
  readonly tagPool: {
    readonly versionTag: string;
    readonly categories: readonly {
      readonly name: string;
      readonly tags: readonly {
        readonly name: string;
        readonly description: string;
        readonly status: "available" | "exhausted" | "disabled";
        readonly consumedByGroupCode: string | null;
      }[];
    }[];
  } | null;
  readonly matchGroups: readonly {
    readonly groupCode: string;
    readonly title: string;
    readonly isSettled: boolean;
    readonly rosterSlots: readonly EventRosterSlotDto[];
    readonly bpLog: EventBpLogDto | null;
    readonly submissions: readonly EventBpSubmissionCardDto[];
  }[];
  readonly outOfCompEntries: readonly WorkIndexListEntryDto[];
  readonly ritualWindow: {
    readonly allowActiveRituals: boolean;
    readonly windowKey: string;
  };
}
export type EventBpBoardDTO = EventBpBoardDto;

export interface EventVoteCountsResponseDto {
  readonly eventSlug: string;
  readonly votingOpen: boolean;
  readonly counts: readonly EventMatchVoteCountDto[];
}
export type EventVoteCountsResponseDTO = EventVoteCountsResponseDto;

// ---------------------------------------------------------------------------
// 06 · Three-Perspective Review Matrix & Askbox Composite DTOs
// ---------------------------------------------------------------------------

export interface ReviewMatrixCellDto {
  readonly reviewRef: string;
  readonly density: "none" | "short" | "long";
  readonly passVote: ReviewPassVote | null;
  readonly excerpt120: string;
}
export type ReviewMatrixCellDTO = ReviewMatrixCellDto;

export interface ReviewMatrixRowDto {
  readonly rowKey: string;
  readonly entry:
    | EventInternalWorkPlaceholderDto
    | {
        readonly kind: "work";
        readonly indexLabel: string;
        readonly workSlug: string;
        readonly trackVariant: TrackVariant;
        readonly title: string;
        readonly byline: PublicWorkBylinesDto;
      };
  readonly cellsByJudgeRef: Readonly<Record<string, ReviewMatrixCellDto>>;
  readonly voteSummary: {
    readonly passCount: number;
    readonly failCount: number;
    readonly abstainCount: number;
  };
}
export type ReviewMatrixRowDTO = ReviewMatrixRowDto;

export interface ReviewEntryViewDto {
  readonly reviewRef: string;
  readonly judgeRef: string;
  readonly judgePersonaAlias: string;
  readonly judgeAuthorLink: PublicAuthorLinkDto | null;
  readonly publishedDateLabel: string;
  readonly bodyHtml: string;
  readonly isLongReview: boolean;
  readonly passVote: ReviewPassVote | null;
  readonly outgoingCitations: readonly {
    readonly citationRef: string;
    readonly targetReviewRef: string | null;
    readonly targetJudgeAlias: string | null;
    readonly targetWorkSlug: string | null;
    readonly targetWorkTitle: string | null;
    readonly citation: ReviewCitationDto;
  }[];
  readonly incomingCitations: readonly {
    readonly citationRef: string;
    readonly fromReviewRef: string;
    readonly fromJudgeAlias: string;
    readonly fromWorkSlug: string | null;
    readonly fromWorkTitle: string | null;
    readonly quotedExcerpt: string;
    readonly quotePrefix: string;
    readonly quoteSuffix: string;
    readonly targetParagraphIndex: number;
  }[];
  readonly seconds: readonly ReviewSecondDto[];
  readonly postscripts: readonly {
    readonly postscriptRef: string;
    readonly postscript: ReviewPostscriptDto;
    readonly createdDateLabel: string;
  }[];
  readonly archivedRemovedReviews: readonly {
    readonly reviewRef: string;
    readonly removedLabel: string;
    readonly postscripts: readonly ReviewPostscriptDto[];
    readonly incomingCitationCount: number;
  }[];
}
export type ReviewEntryViewDTO = ReviewEntryViewDto;

export interface ReviewWorkGroupDto {
  readonly groupKey: string;
  readonly work:
    | EventInternalWorkPlaceholderDto
    | {
        readonly kind: "work";
        readonly indexLabel: string;
        readonly workSlug: string;
        readonly trackVariant: TrackVariant;
        readonly title: string;
        readonly byline: PublicWorkBylinesDto;
        readonly reviewCount: number;
      };
  readonly reviews: readonly ReviewEntryViewDto[];
}
export type ReviewWorkGroupDTO = ReviewWorkGroupDto;

/**
 * Composite view DTO for `/events/[slug]/reviews` (`06 §3.1`, `06 §6`).
 * Supports equal-height `<Suspense>` SSR merge for `members_only` items and grouped lazy loading (`< 4.5 MB`).
 */
export interface ReviewMatrixViewDto {
  readonly event: EventDto;
  readonly enablePassTicket: boolean;
  readonly tracks: readonly {
    readonly slug: string;
    readonly name: string;
    readonly variant: TrackVariant;
    readonly isTeaRoom: boolean;
    readonly workCount: number;
    readonly reviewCount: number;
  }[];
  readonly activeTrackSlug: string;
  readonly judges: readonly {
    readonly judgeRef: string;
    readonly judgePersonaAlias: string;
    readonly authorLink: PublicAuthorLinkDto | null;
    readonly reviewCount: number;
  }[];
  readonly matrixRows: readonly ReviewMatrixRowDto[];
  readonly workGroups: readonly ReviewWorkGroupDto[];
  readonly teaRoomReviews: readonly ReviewEntryViewDto[];
  readonly nextCursor: string | null;
  readonly viewerState: {
    readonly isEnrolledJudge: boolean;
    readonly myJudgeRef: string | null;
    readonly mySelfWorkSlugs: readonly string[];
    readonly mySecondedReviewRefs: readonly string[];
  } | null;
}
export type ReviewMatrixViewDTO = ReviewMatrixViewDto;

// ---------------------------------------------------------------------------
// 07 · Dual-Track Co-Reading & Three-Column Reading Workbench DTOs
// ---------------------------------------------------------------------------

export interface MarginBubbleViewDto {
  readonly bubbleRef: string;
  readonly displayName: string;
  readonly authorSlug: string | null;
  readonly isMine: boolean;
  readonly visibility: "co_reading_shared" | "private_self";
  readonly anchor: {
    readonly paragraphIndex: number;
    readonly start: number;
    readonly end: number;
    readonly exact: string;
    readonly prefix: string;
    readonly suffix: string;
  };
  readonly noteText: string;
  readonly isWithdrawnPlaceholder: boolean;
  readonly createdDateLabel: string;
  readonly updatedAt: string;
  readonly reactions: {
    readonly cleverCount: number;
    readonly cleverNames: readonly string[];
    readonly myClever: boolean;
    readonly agreeCount: number;
    readonly agreeNames: readonly string[];
    readonly myAgree: boolean;
  };
  readonly replies: readonly {
    readonly replyRef: string;
    readonly displayName: string;
    readonly authorSlug: string | null;
    readonly isMine: boolean;
    readonly contentText: string;
    readonly createdDateLabel: string;
  }[];
}
export type MarginBubbleViewDTO = MarginBubbleViewDto;

/**
 * Public cached overview for `/reading/[slug]` (`07 §3.2`, `07 §6`).
 * Strictly excludes member names and individual progress rows from public cache!
 */
export interface ReadingBookOverviewDto {
  readonly book: PublicReadingBookDto;
  readonly totalChapters: number;
  readonly enrolledMemberCount: number;
  readonly totalSharedBubblesCount: number;
  readonly essays: readonly {
    readonly essayRef: string;
    readonly author: PublicAuthorLinkDto;
    readonly essay: PublicReadingEssayDto;
    readonly publishedDateLabel: string;
  }[];
}
export type ReadingBookOverviewDTO = ReadingBookOverviewDto;

/**
 * Private `<Suspense>` / `no-store` progress matrix for enrolled members on `/reading/[slug]` (`07 §3.2`).
 */
export interface ReadingProgressMatrixPrivateDto {
  readonly myEnrollment: {
    readonly lastChapterIndex: number;
    readonly lastScrollParagraph: number;
    readonly completedChapterIndices: readonly number[];
    readonly spoilerLockEnabled: boolean;
  } | null;
  readonly memberProgressRows: readonly {
    readonly displayName: string;
    readonly authorSlug: string | null;
    readonly completedChapterIndices: readonly number[];
    readonly lastChapterIndex: number;
  }[];
}
export type ReadingProgressMatrixPrivateDTO = ReadingProgressMatrixPrivateDto;

export interface ReadingTocChapterDto {
  readonly chapterIndex: number;
  readonly title: string;
  readonly wordCount: number;
  readonly isCompleted: boolean;
  readonly isLockedBySpoiler: boolean;
  /** Must be `null` whenever `spoilerLockEnabled && chapterIndex > lastChapterIndex` (`07 §3.3`). */
  readonly bubbleDensityCount: number | null;
}
export type ReadingTocChapterDTO = ReadingTocChapterDto;

/**
 * Composite view DTO for `/reading/[slug]/[chapter]` three-column workbench (`07 §3.3`, `P0-09`).
 */
export interface ReadingWorkbenchDto {
  readonly book: {
    readonly slug: string;
    readonly title: string;
    readonly bookAuthor: string;
    readonly accessMode: ReadingBookRow["access_mode"];
    readonly totalChapters: number;
  };
  readonly viewerEnrollment: {
    readonly isEnrolled: boolean;
    readonly canWriteBubbles: boolean;
    readonly lastChapterIndex: number;
    readonly lastScrollParagraph: number;
    readonly completedChapterIndices: readonly number[];
    readonly spoilerLockEnabled: boolean;
  };
  readonly tocChapters: readonly ReadingTocChapterDto[];
  readonly currentChapter: {
    readonly chapterIndex: number;
    readonly title: string;
    readonly sanitizedHtml: string;
    readonly wordCount: number;
    readonly prevChapterIndex: number | null;
    readonly nextChapterIndex: number | null;
    readonly isFinalChapter: boolean;
  };
  readonly bubbles: readonly MarginBubbleViewDto[];
  readonly coReaderOptions: readonly {
    readonly displayName: string;
    readonly count: number;
  }[];
}
export type ReadingWorkbenchDTO = ReadingWorkbenchDto;

/**
 * Helper to project TOC chapters while strictly masking future bubble density dots under spoiler lock (`07 §3.3`).
 */
export function maskSpoilerChapterDensity(
  chapters: readonly {
    readonly chapterIndex: number;
    readonly title: string;
    readonly wordCount: number;
    readonly bubbleCount: number;
  }[],
  enrollment: {
    readonly isEnrolled: boolean;
    readonly spoilerLockEnabled: boolean;
    readonly lastChapterIndex: number;
    readonly completedChapterIndices: readonly number[];
  },
): ReadingTocChapterDto[] {
  const completedSet = new Set<number>(enrollment.completedChapterIndices);
  return chapters.map((ch) => {
    const isLockedBySpoiler =
      enrollment.isEnrolled &&
      enrollment.spoilerLockEnabled &&
      ch.chapterIndex > enrollment.lastChapterIndex;
    return {
      chapterIndex: ch.chapterIndex,
      title: ch.title,
      wordCount: ch.wordCount,
      isCompleted: completedSet.has(ch.chapterIndex),
      isLockedBySpoiler,
      bubbleDensityCount: isLockedBySpoiler ? null : ch.bubbleCount,
    };
  });
}

// ---------------------------------------------------------------------------
// 08 · Salon Stream & Lore Co-Creation Hall Composite DTOs
// ---------------------------------------------------------------------------

export interface SalonFeedViewDto {
  readonly activePrefix: SalonPostRow["prefix_tag"] | "all";
  readonly sort: "activity" | "created";
  readonly items: readonly {
    readonly postRef: string;
    readonly visibility: SalonPostRow["visibility"];
    readonly post: PublicSalonPostDto;
    readonly collapsedReason: string | null;
    readonly canEdit: boolean;
    readonly canDelete: boolean;
    readonly replies: readonly {
      readonly replyRef: string;
      readonly reply: PublicSalonReplyDto;
      readonly postedOn: string;
      readonly canDelete: boolean;
    }[];
  }[];
  readonly nextCursor: string | null;
}
export type SalonFeedViewDTO = SalonFeedViewDto;

export interface LoreTreeItemDto {
  readonly slug: string;
  readonly title: string;
  readonly canonTier: LoreEntryRow["canon_tier"];
  readonly children: readonly LoreTreeItemDto[];
}
export type LoreTreeItemDTO = LoreTreeItemDto;

/**
 * Single-layer hover preview card for `[[词名]]` wikilinks (`08 §4 R3`).
 * Plain text excerpt only — never contains nested wikilinks to prevent mutual recursion.
 */
export interface LoreLinkPreviewDto {
  readonly slug: string;
  readonly title: string;
  readonly canonTier: LoreEntryRow["canon_tier"];
  readonly plainExcerpt120: string;
  readonly hasSpoilerFold: boolean;
}
export type LoreLinkPreviewDTO = LoreLinkPreviewDto;

export interface LoreEntryViewDto {
  readonly universe: {
    readonly slug: string;
    readonly name: string;
    readonly visibilityState: LoreUniverseRow["visibility_state"];
  };
  readonly tree: readonly LoreTreeItemDto[];
  readonly entry: PublicLoreEntryDto & {
    readonly contentHtml: string;
    readonly aliases: readonly string[];
    readonly editPolicy: LoreEntryRow["edit_policy"];
    readonly version: number;
    readonly updatedDateLabel: string;
    readonly allowCanonStampRitual: boolean;
  };
  readonly linkPreviews: Readonly<Record<string, LoreLinkPreviewDto>>;
  readonly backlinkWorks: readonly WorkIndexListEntryDto[];
  readonly canEdit: boolean;
}
export type LoreEntryViewDTO = LoreEntryViewDto;
