import { z } from "zod";
import {
  EVENT_ACCENT_KEYS,
  EVENT_EMBLEM_ASSET_KEYS,
  LAYOUT_PRESETS,
  MULTIMODAL_LAYOUTS,
  ROLES,
  WORK_VISIBILITIES,
} from "../constants.ts";
import { copyOverridesSchema, LORE_MODES } from "../site-settings.ts";
import {
  eventCapabilitiesConfigSchema,
  workTypographyConfigSchema,
  type CssSandboxWarningDto,
} from "./views.ts";

export const ASKBOX_MAX_QUESTION_LENGTH = 1000;
export const READING_ESSAY_MAX_PUBLIC_QUOTE_WORDS = 1000;
export const WORK_MARK_MAX_TAGS = 5;
export const WORK_MARK_MAX_TAG_LENGTH = 24;
export const WORK_MARK_MAX_MEMO_LENGTH = 140;
export const WORK_CUSTOM_CSS_MAX_BYTES = 65_536;
export const SALON_EDIT_WINDOW_MINUTES = 30;
export const WORK_SELF_WITHDRAW_WINDOW_MINUTES = 15;

/** Safe internal redirect path guard (`01 §4 R6`: rejects `//evil.com`, `/\evil.com`, external URLs). */
export const SAFE_INTERNAL_PATH_REGEX = /^\/(?!\/|\\)/;

export function normalizeSafeNextPath(next: string | null | undefined, fallback = "/home"): string {
  if (typeof next !== "string" || !SAFE_INTERNAL_PATH_REGEX.test(next)) {
    return fallback;
  }
  return next;
}

// ---------------------------------------------------------------------------
// 03 · Auth, Pen Names, Claims & Admin User Governance Schemas
// ---------------------------------------------------------------------------

export const loginInputSchema = z.object({
  username: z.string().min(2).max(64),
  password: z.string().min(8).max(256),
  nextPath: z.string().optional(),
});
export type LoginInput = z.input<typeof loginInputSchema>;

export const registerWithInviteInputSchema = z.object({
  inviteCode: z.string().min(4).max(64),
  username: z
    .string()
    .min(2)
    .max(32)
    .regex(/^[a-z0-9_-]+$/, "Username must be lowercase alphanumeric, underscore, or hyphen"),
  password: z.string().min(8).max(256),
  initialDisplayName: z.string().min(1).max(48),
  initialAuthorSlug: z
    .string()
    .min(2)
    .max(48)
    .regex(/^[a-z0-9-]+$/),
});
export type RegisterWithInviteInput = z.input<typeof registerWithInviteInputSchema>;

export const resetPasswordInputSchema = z.object({
  username: z.string().min(2).max(64),
  resetToken: z.string().min(8).max(64),
  newPassword: z.string().min(8).max(256),
});
export type ResetPasswordInput = z.input<typeof resetPasswordInputSchema>;

export const changePasswordInputSchema = z.object({
  currentPassword: z.string().min(1).max(256),
  newPassword: z.string().min(8).max(256),
});
export type ChangePasswordInput = z.input<typeof changePasswordInputSchema>;

export const upsertAuthorProfileInputSchema = z.object({
  authorSlug: z.string().min(2).max(64),
  displayName: z.string().min(1).max(48),
  bioMarkdown: z.string().max(4000),
  linkVisibility: z.enum(["public_grouped", "strictly_isolated"]),
  allowRobotsIndex: z.boolean(),
  askboxEnabled: z.boolean(),
  askboxAllowAnonymous: z.boolean(),
});
export type UpsertAuthorProfileInput = z.input<typeof upsertAuthorProfileInputSchema>;

export const submitPenNameClaimInputSchema = z.object({
  authorSlug: z.string().min(1).max(64),
  targetWorkSlugs: z.array(z.string().min(1)).max(100),
  requestedLinkVisibility: z
    .enum(["public_grouped", "strictly_isolated"])
    .default("public_grouped"),
  proofNote: z.string().min(1).max(2000),
});
export type SubmitPenNameClaimInput = z.input<typeof submitPenNameClaimInputSchema>;

export const adminIssueInviteInputSchema = z.object({
  batchLabel: z.string().min(1).max(64),
  maxUses: z.number().int().min(1).max(500),
  expiresAt: z.iso.datetime({ precision: 3 }).nullable(),
});
export type AdminIssueInviteInput = z.input<typeof adminIssueInviteInputSchema>;

export const adminUpdateUserStatusInputSchema = z.object({
  userId: z.string().min(1),
  status: z.enum(["active", "suspended", "deactivated"]),
  role: z.enum(["member", "curator", "admin"]).optional(),
  requirePreReview: z.boolean().optional(),
});
export type AdminUpdateUserStatusInput = z.input<typeof adminUpdateUserStatusInputSchema>;
export type RoleEditable = Exclude<(typeof ROLES)[number], "guest">;

// ---------------------------------------------------------------------------
// 04 · Studio Drafts, Publishing, Work Marks & Comments Schemas
// ---------------------------------------------------------------------------

export const ALL_WORK_LAYOUTS = [...LAYOUT_PRESETS, ...MULTIMODAL_LAYOUTS] as const;

export const saveWorkDraftInputSchema = z.object({
  workId: z.string().min(1),
  chapterId: z.string().min(1).nullable(),
  baseVersion: z.number().int().min(1),
  draftTitle: z.string().max(200),
  draftDocJson: z.string().nullable(),
  draftRawCss: z.string().max(WORK_CUSTOM_CSS_MAX_BYTES),
  draftSidenotesJson: z.string(),
});
export type SaveWorkDraftInput = z.input<typeof saveWorkDraftInputSchema>;

export const publishWorkInputSchema = z.object({
  workId: z.string().min(1).optional(),
  expectedVersion: z.number().int().min(1).optional(),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  title: z.string().min(1).max(200),
  subtitleHook: z.string().max(240).default(""),
  structureMode: z.enum(["single", "multi_chapter"]).default("single"),
  contentDocJson: z.string().nullable(),
  contentHtml: z.string(),
  rawCustomCss: z.string().max(WORK_CUSTOM_CSS_MAX_BYTES).default(""),
  layoutPreset: z.enum(ALL_WORK_LAYOUTS).default("classic_book"),
  typographyConfig: workTypographyConfigSchema,
  colorSchemePolicy: z.enum(["follow_site", "light_only", "custom_only"]).default("follow_site"),
  visibility: z.enum(WORK_VISIBILITIES),
  allowRobotsIndex: z.boolean().default(false),
  authorSlugs: z.array(z.string().min(1)).min(1).max(12),
  eventSlug: z.string().min(1).nullable().optional(),
  trackSlug: z.string().min(1).nullable().optional(),
  matchGroupCode: z.string().min(1).nullable().optional(),
  isCoachAmbush: z.boolean().optional(),
  selectedTraitIds: z.array(z.string().min(1)).optional(),
  isMilestone: z.boolean().default(false),
  changeNote: z.string().max(500).default(""),
});
export type PublishWorkInput = z.input<typeof publishWorkInputSchema>;

export interface PublishWorkResultDto {
  readonly workSlug: string;
  readonly version: number;
  readonly visibility: (typeof WORK_VISIBILITIES)[number];
  readonly isFirstEventSubmission: boolean;
  readonly assignedOutOfComp: boolean;
  readonly cssWarnings: readonly CssSandboxWarningDto[];
}
export type PublishWorkResultDTO = PublishWorkResultDto;

export const upsertWorkMarkInputSchema = z.object({
  targetType: z.enum(["work", "reading_book"]),
  targetSlug: z.string().min(1),
  authorSlug: z.string().min(1).nullable(),
  liked: z.boolean(),
  readStatus: z.enum(["wish", "reading", "done"]).nullable(),
  tags: z.array(z.string().min(1).max(WORK_MARK_MAX_TAG_LENGTH)).max(WORK_MARK_MAX_TAGS),
  shortMemo: z.string().max(WORK_MARK_MAX_MEMO_LENGTH),
  isPublic: z.boolean(),
});
export type UpsertWorkMarkInput = z.input<typeof upsertWorkMarkInputSchema>;

export const createWorkCommentInputSchema = z.object({
  workSlug: z.string().min(1),
  parentCommentRef: z.string().min(1).nullable(),
  authorSlug: z.string().min(1).nullable(),
  asAnonymousWorkAuthor: z.boolean().default(false),
  contentMarkdown: z.string().min(1).max(4000),
});
export type CreateWorkCommentInput = z.input<typeof createWorkCommentInputSchema>;

// ---------------------------------------------------------------------------
// 05 · Events, Match Approval Votes & Curator Actions Schemas
// ---------------------------------------------------------------------------

export const upsertEventInputSchema = z.object({
  eventId: z.string().min(1).optional(),
  expectedVersion: z.number().int().min(1).optional(),
  parentEventSlug: z.string().min(1).nullable(),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  title: z.string().min(1).max(160),
  category: z.enum(["powlshaw_main", "special_event"]),
  editionNumber: z.number().int().min(1).max(999).nullable(),
  roundCode: z.string().max(32).nullable(),
  blindReleaseMode: z.enum(["immediate", "at_deadline"]).default("immediate"),
  requireSubmissionAudit: z.boolean().default(false),
  enablePassTicket: z.boolean().default(false),
  capabilities: eventCapabilitiesConfigSchema,
  manifestoMarkdown: z.string().max(20_000).default(""),
  writingDeadlineAt: z.iso.datetime({ precision: 3 }).nullable(),
  reviewDeadlineAt: z.iso.datetime({ precision: 3 }).nullable(),
  emblemAssetKey: z.enum(EVENT_EMBLEM_ASSET_KEYS).nullable(),
  accentKey: z.enum(EVENT_ACCENT_KEYS).nullable(),
  coverNumeral: z.string().max(8).nullable(),
});
export type UpsertEventInput = z.input<typeof upsertEventInputSchema>;

/**
 * Explicit idempotent match vote action (`05 §4 R6`: strictly `'add' | 'remove'`, never toggle).
 */
export const castMatchVoteInputSchema = z.object({
  eventSlug: z.string().min(1),
  workSlug: z.string().min(1),
  action: z.enum(["add", "remove"]),
});
export type CastMatchVoteInput = z.input<typeof castMatchVoteInputSchema>;

export const appendEventErratumInputSchema = z.object({
  eventSlug: z.string().min(1),
  expectedVersion: z.number().int().min(1),
  reason: z.string().min(2).max(500),
  changesSummary: z.string().min(2).max(1000),
  submissionAwardAdjustments: z
    .array(
      z.object({
        workSlug: z.string().min(1),
        awardedPoints: z.number().min(0).max(100),
      }),
    )
    .optional(),
});
export type AppendEventErratumInput = z.input<typeof appendEventErratumInputSchema>;

// ---------------------------------------------------------------------------
// 06 · Reviews, Seconds, Postscripts & Askbox Schemas
// ---------------------------------------------------------------------------

export const upsertReviewInputSchema = z.object({
  eventSlug: z.string().min(1),
  trackSlug: z.string().min(1),
  workSlug: z.string().min(1).nullable(),
  expectedVersion: z.number().int().min(1).optional(),
  bodyMarkdown: z.string().min(1).max(50_000),
  passVote: z.enum(["pass", "fail", "abstain"]).nullable(),
  citations: z
    .array(
      z.object({
        toReviewRef: z.string().min(1),
        quotedExcerpt: z.string().min(1).max(1000),
        quotePrefix: z.string().max(24),
        quoteSuffix: z.string().max(24),
        targetParagraphIndex: z.number().int().min(0),
      }),
    )
    .max(50)
    .default([]),
});
export type UpsertReviewInput = z.input<typeof upsertReviewInputSchema>;

export const toggleReviewSecondInputSchema = z.object({
  reviewRef: z.string().min(1),
  action: z.enum(["add", "remove"]),
});
export type ToggleReviewSecondInput = z.input<typeof toggleReviewSecondInputSchema>;

export const createReviewPostscriptInputSchema = z.object({
  reviewRef: z.string().min(1),
  authorSlug: z.string().min(1).nullable(),
  asAnonymousWorkAuthor: z.boolean().default(false),
  contentText: z.string().min(1).max(1500),
});
export type CreateReviewPostscriptInput = z.input<typeof createReviewPostscriptInputSchema>;

/**
 * Enforces P0-07 (member-only) and D55 (`event_talk` + `targetWorkSlug` strictly forbids `targetAuthorSlug`).
 */
export const submitAskboxQuestionInputSchema = z
  .object({
    scopeType: z.enum(["event_talk", "author_room"]),
    targetEventSlug: z.string().min(1).nullable(),
    targetAuthorSlug: z.string().min(1).nullable(),
    targetWorkSlug: z.string().min(1).nullable(),
    senderAuthorSlug: z.string().min(1).nullable(),
    isAnonymous: z.boolean(),
    questionText: z.string().min(1).max(ASKBOX_MAX_QUESTION_LENGTH),
  })
  .superRefine((val, ctx) => {
    if (
      val.scopeType === "event_talk" &&
      val.targetWorkSlug !== null &&
      val.targetAuthorSlug !== null
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["targetAuthorSlug"],
        message: "targetAuthorSlug must be null when asking a work in event_talk (D55)",
      });
    }
    if (val.scopeType === "author_room" && val.targetAuthorSlug === null) {
      ctx.addIssue({
        code: "custom",
        path: ["targetAuthorSlug"],
        message: "targetAuthorSlug is required for author_room askbox",
      });
    }
  });
export type SubmitAskboxQuestionInput = z.input<typeof submitAskboxQuestionInputSchema>;

export const answerAskboxItemInputSchema = z.object({
  itemRef: z.string().min(1),
  expectedVersion: z.number().int().min(1),
  answerMarkdown: z.string().min(1).max(20_000),
});
export type AnswerAskboxItemInput = z.input<typeof answerAskboxItemInputSchema>;

// ---------------------------------------------------------------------------
// 07 · Reading Progress, Margin Bubbles & Reading Essays Schemas
// ---------------------------------------------------------------------------

export const syncReadingProgressInputSchema = z.object({
  bookSlug: z.string().min(1),
  lastChapterIndex: z.number().int().min(1),
  lastScrollParagraph: z.number().int().min(0),
  completedChapterIndices: z.array(z.number().int().min(1)).max(2000),
  spoilerLockEnabled: z.boolean().optional(),
  clientRecordedAt: z.iso.datetime({ precision: 3 }).optional(),
});
export type SyncReadingProgressInput = z.input<typeof syncReadingProgressInputSchema>;

export const createMarginBubbleInputSchema = z.object({
  targetType: z.enum(["work", "work_chapter", "book_chapter"]),
  targetRef: z.string().min(1),
  authorSlug: z.string().min(1).nullable(),
  quoteExact: z.string().min(1).max(1000),
  quotePrefix: z.string().max(24),
  quoteSuffix: z.string().max(24),
  paragraphIndex: z.number().int().min(0),
  charOffsetStart: z.number().int().min(0),
  charOffsetEnd: z.number().int().min(1),
  noteText: z.string().max(2000),
  visibility: z.enum(["co_reading_shared", "private_self"]),
});
export type CreateMarginBubbleInput = z.input<typeof createMarginBubbleInputSchema>;

export const toggleBubbleReactionInputSchema = z.object({
  bubbleRef: z.string().min(1),
  kind: z.enum(["clever", "agree"]),
  action: z.enum(["add", "remove"]),
});
export type ToggleBubbleReactionInput = z.input<typeof toggleBubbleReactionInputSchema>;

export const upsertReadingEssayInputSchema = z
  .object({
    bookSlug: z.string().min(1),
    authorSlug: z.string().min(1),
    title: z.string().min(1).max(200),
    contentDocJson: z.string(),
    contentHtml: z.string(),
    quotedOriginalWordsCount: z.number().int().min(0),
    hasSpoilerWarning: z.boolean(),
    maxSpoilerChapterIndex: z.number().int().min(1).nullable(),
    visibility: z.enum(["public", "members_only"]),
  })
  .superRefine((val, ctx) => {
    if (
      val.visibility === "public" &&
      val.quotedOriginalWordsCount > READING_ESSAY_MAX_PUBLIC_QUOTE_WORDS
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["quotedOriginalWordsCount"],
        message: "Public reading essays cannot quote more than 1000 words from the book (07 §4 R4)",
      });
    }
  });
export type UpsertReadingEssayInput = z.input<typeof upsertReadingEssayInputSchema>;

// ---------------------------------------------------------------------------
// 08 · Salon & Lore Governance Schemas
// ---------------------------------------------------------------------------

export const createSalonPostInputSchema = z
  .object({
    authorSlug: z.string().min(1).nullable(),
    prefixTag: z.enum(["漫谈", "手账", "摘句", "提案"]),
    title: z.string().max(160).nullable(),
    bodyMarkdown: z.string().min(1).max(20_000),
    visibility: z.enum(["public", "members_only"]),
    quoteSource: z
      .object({
        targetType: z.enum(["work", "work_chapter", "book_chapter"]),
        slug: z.string().min(1),
        chapterIndex: z.number().int().min(1).optional(),
        quoteText: z.string().min(1).max(1000),
      })
      .nullable()
      .optional(),
  })
  .superRefine((val, ctx) => {
    if (val.quoteSource?.targetType === "book_chapter" && val.visibility === "public") {
      ctx.addIssue({
        code: "custom",
        path: ["visibility"],
        message:
          "Co-reading book chapter quotes cannot be posted to public salon stream (08 §4 R1)",
      });
    }
  });
export type CreateSalonPostInput = z.input<typeof createSalonPostInputSchema>;

export const upsertLoreEntryInputSchema = z.object({
  universeSlug: z.string().min(1),
  entrySlug: z
    .string()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  expectedVersion: z.number().int().min(1).optional(),
  parentEntrySlug: z.string().min(1).nullable(),
  title: z.string().min(1).max(120),
  aliases: z.array(z.string().min(1).max(64)).max(30),
  canonTier: z.enum(["canon", "apocrypha"]),
  editPolicy: z.enum(["curators_only", "all_members"]),
  infobox: z
    .array(z.object({ key: z.string().min(1).max(48), value: z.string().max(240) }))
    .max(30),
  contentMarkdown: z.string().max(50_000),
  revisionNote: z.string().max(240).default(""),
});
export type UpsertLoreEntryInput = z.input<typeof upsertLoreEntryInputSchema>;

// ---------------------------------------------------------------------------
// 01 / 09 · Admin Copy Overrides, Epigraph Pool, Charter & Lore Mode Schemas
// ---------------------------------------------------------------------------

export const updateSiteCopyOverridesInputSchema = z.object({
  overrides: copyOverridesSchema,
});
export type UpdateSiteCopyOverridesInput = z.input<typeof updateSiteCopyOverridesInputSchema>;

export const updateEpigraphPoolInputSchema = z.object({
  epigraphPool: z.array(z.string().min(1).max(200)).min(1).max(200),
});
export type UpdateEpigraphPoolInput = z.input<typeof updateEpigraphPoolInputSchema>;

export const updateGlobalLoreModeInputSchema = z.object({
  mode: z.enum(LORE_MODES),
});
export type UpdateGlobalLoreModeInput = z.input<typeof updateGlobalLoreModeInputSchema>;
