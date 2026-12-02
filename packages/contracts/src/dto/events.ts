import type {
  EventAccentKey,
  EventEmblemAssetKey,
  FactionKey,
  TrackVariant,
  WorkVisibility,
} from "../constants.js";
import type {
  EventAdvancementStatus,
  EventCategory,
  EventJudgeRow,
  EventMatchGroupRow,
  EventRow,
  EventStatus,
  EventSubmissionRow,
  EventTrackRow,
  RuleSnapshotRow,
} from "../entities/events.js";

const internalCollectionLabel = "[内部馆藏篇目 · 受邀登录后可见]";
const ulid = /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function isFactionKey(value: unknown): value is FactionKey {
  return value === "faction_a" || value === "faction_b";
}

export interface EventErratumDto {
  reason: string;
  changesSummary: string;
}

function toErrataDtos(text: string): EventErratumDto[] {
  const entries = readJson(text);
  if (!Array.isArray(entries)) return [];

  const result: EventErratumDto[] = [];
  for (const entry of entries) {
    if (
      isRecord(entry) &&
      typeof entry.reason === "string" &&
      typeof entry.changesSummary === "string"
    ) {
      result.push({ reason: entry.reason, changesSummary: entry.changesSummary });
    }
  }
  return result;
}

export interface EventDto {
  slug: string;
  title: string;
  category: EventCategory;
  editionNumber: number | null;
  roundCode: string | null;
  status: EventStatus;
  manifestoMarkdown: string;
  writingDeadlineAt: string | null;
  reviewDeadlineAt: string | null;
  emblemAssetKey: EventEmblemAssetKey | null;
  accentKey: EventAccentKey | null;
  coverNumeral: string | null;
  errata: EventErratumDto[];
}

export function toEventDto(row: EventRow): EventDto {
  return {
    slug: row.slug,
    title: row.title,
    category: row.category,
    editionNumber: row.edition_number,
    roundCode: row.round_code,
    status: row.status,
    manifestoMarkdown: row.manifesto_markdown,
    writingDeadlineAt: row.writing_deadline_at,
    reviewDeadlineAt: row.review_deadline_at,
    emblemAssetKey: row.emblem_asset_key,
    accentKey: row.accent_key,
    coverNumeral: row.cover_numeral,
    errata: row.status === "archived" ? toErrataDtos(row.errata_log_json) : [],
  };
}

export interface EventTrackDto {
  slug: string;
  name: string;
  variant: TrackVariant;
  isTeaRoom: boolean;
}

export function toEventTrackDto(row: EventTrackRow): EventTrackDto {
  return {
    slug: row.slug,
    name: row.name,
    variant: row.track_variant,
    isTeaRoom: row.is_tea_room === 1,
  };
}

export interface EventJudgeDto {
  judgePersonaAlias: string;
}

export function toEventJudgeDto(row: EventJudgeRow): EventJudgeDto {
  return { judgePersonaAlias: row.judge_persona_alias };
}

export type EventListingAudience = "guest" | "member";

/** Visibility of a joined work as checked on the server, not a request-provided value. */
export interface EventListingWork {
  slug: string;
  visibility: WorkVisibility;
}

export interface EventInternalWorkPlaceholderDto {
  kind: "internal_collection";
  label: typeof internalCollectionLabel;
}

function listingAccess(
  visibility: WorkVisibility,
  audience: EventListingAudience,
): "visible" | "internal_collection" | "hidden" {
  if (visibility === "published") return "visible";
  if (visibility === "members_only") {
    return audience === "member" ? "visible" : "internal_collection";
  }
  // Sealed and nonpublished drafts are absent, not denormalized into placeholders.
  return "hidden";
}

export type EventSubmissionDto =
  | EventInternalWorkPlaceholderDto
  | {
      kind: "work";
      workSlug: string;
      title: string;
      advancementStatus: Exclude<EventAdvancementStatus, "withdrawn">;
      resultLabel: string | null;
      settlement?: {
        factionKey: FactionKey | null;
        isCoachAmbush: boolean;
        awardedPoints: number | null;
      };
    };

/** The caller filters and stably shuffles blind rows by the required hash, never by time. */
export function toEventSubmissionDto(
  row: EventSubmissionRow,
  work: EventListingWork & { title: string; isRevealed: boolean; isMatchSettled: boolean },
  audience: EventListingAudience,
): EventSubmissionDto | null {
  const access = listingAccess(work.visibility, audience);
  if (row.advancement_status === "withdrawn" || access === "hidden") return null;
  if (access === "internal_collection") {
    return { kind: "internal_collection", label: internalCollectionLabel };
  }
  // Work slugs come from the route contract; never let a raw ULID stand in as a fallback.
  if (work.slug.length === 0 || ulid.test(work.slug)) return null;

  const dto: Extract<EventSubmissionDto, { kind: "work" }> = {
    kind: "work",
    workSlug: work.slug,
    title: work.title,
    advancementStatus: work.isRevealed ? row.advancement_status : "none",
    resultLabel: work.isRevealed ? row.manual_result_label : null,
  };
  if (work.isRevealed && work.isMatchSettled) {
    dto.settlement = {
      factionKey: row.faction_key,
      isCoachAmbush: row.is_coach_ambush === 1,
      awardedPoints: row.awarded_points,
    };
  }
  return dto;
}

export type EventMatchVoteCountDto =
  EventInternalWorkPlaceholderDto | { kind: "work"; workSlug: string; approvalCount: number };

/** Accept only a visibility-checked work and a COUNT(*) aggregate, never a ballot row. */
export function toEventMatchVoteCountDto(
  work: EventListingWork,
  approvalCount: number,
  audience: EventListingAudience,
): EventMatchVoteCountDto | null {
  const access = listingAccess(work.visibility, audience);
  if (access === "internal_collection") {
    return { kind: "internal_collection", label: internalCollectionLabel };
  }
  if (access === "hidden" || work.slug.length === 0 || ulid.test(work.slug)) return null;
  return { kind: "work", workSlug: work.slug, approvalCount };
}

export interface EventRosterSlotDto {
  factionKey: FactionKey;
  displayAlias: string;
}

function toRosterSlots(text: string): EventRosterSlotDto[] {
  const entries = readJson(text);
  if (!Array.isArray(entries)) return [];

  const result: EventRosterSlotDto[] = [];
  for (const entry of entries) {
    if (
      isRecord(entry) &&
      isFactionKey(entry.factionKey) &&
      typeof entry.displayAlias === "string"
    ) {
      result.push({ factionKey: entry.factionKey, displayAlias: entry.displayAlias });
    }
  }
  return result;
}

export interface EventBpLogDto {
  drawnTagNames: string[];
  firstPickFaction: FactionKey | null;
  steps: { action: "pick" | "ban"; factionKey: FactionKey; tagName: string }[];
  lockedTagNames: string[];
}

function toTagNames(ids: unknown, publishedTagNames: ReadonlyMap<string, string>): string[] {
  if (!Array.isArray(ids)) return [];
  const names: string[] = [];
  for (const id of ids) {
    if (typeof id !== "string") continue;
    const name = publishedTagNames.get(id);
    if (name !== undefined) names.push(name);
  }
  return names;
}

function toBpLog(
  text: string,
  publishedTagNames: ReadonlyMap<string, string>,
): EventBpLogDto | null {
  const entry = readJson(text);
  // 05 R6 permits direct entry with no draw; a present draw still has to be an array.
  if (
    !isRecord(entry) ||
    !Array.isArray(entry.lockedTagIds) ||
    (entry.drawnTagIds !== undefined && !Array.isArray(entry.drawnTagIds))
  ) {
    return null;
  }

  const steps: EventBpLogDto["steps"] = [];
  if (Array.isArray(entry.steps)) {
    for (const step of entry.steps) {
      if (
        !isRecord(step) ||
        (step.action !== "pick" && step.action !== "ban") ||
        !isFactionKey(step.factionKey) ||
        typeof step.tagId !== "string"
      )
        continue;
      const tagName = publishedTagNames.get(step.tagId);
      if (tagName !== undefined) {
        steps.push({ action: step.action, factionKey: step.factionKey, tagName });
      }
    }
  }
  return {
    drawnTagNames: toTagNames(entry.drawnTagIds, publishedTagNames),
    firstPickFaction: isFactionKey(entry.firstPickFaction) ? entry.firstPickFaction : null,
    steps,
    lockedTagNames: toTagNames(entry.lockedTagIds, publishedTagNames),
  };
}

export interface RuleSnapshotDto {
  kind: "bp_tag_pool";
  versionTag: string;
  tags: { categoryName: string; name: string; description: string }[];
}

/** Expose the vocabulary of a selected public pool, not snapshot keys or the raw schema. */
export function toRuleSnapshotDto(
  row: RuleSnapshotRow,
  publishedCategoryNames: ReadonlyMap<string, string>,
): RuleSnapshotDto | null {
  const schema = readJson(row.schema_json);
  if (!isRecord(schema) || schema.kind !== "bp_tag_pool" || !Array.isArray(schema.tags))
    return null;

  const tags: RuleSnapshotDto["tags"] = [];
  for (const tag of schema.tags) {
    if (
      !isRecord(tag) ||
      typeof tag.categoryId !== "string" ||
      typeof tag.name !== "string" ||
      typeof tag.description !== "string"
    ) {
      continue;
    }
    const categoryName = publishedCategoryNames.get(tag.categoryId);
    if (categoryName !== undefined) {
      tags.push({ categoryName, name: tag.name, description: tag.description });
    }
  }
  return { kind: "bp_tag_pool", versionTag: row.version_tag, tags };
}

export interface EventMatchGroupDto {
  groupCode: string;
  title: string;
  isSettled: boolean;
  rosterSlots: EventRosterSlotDto[];
  bpLog: EventBpLogDto | null;
}

/** The roster stores public competitor seats only; tag references resolve to public labels. */
export function toEventMatchGroupDto(
  row: EventMatchGroupRow,
  publishedTagNames: ReadonlyMap<string, string>,
): EventMatchGroupDto {
  return {
    groupCode: row.group_code,
    title: row.title,
    isSettled: row.is_settled === 1,
    rosterSlots: toRosterSlots(row.roster_slots_json),
    bpLog: toBpLog(row.bp_log_json, publishedTagNames),
  };
}
