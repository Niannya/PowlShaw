import type {
  LoreEntryRow,
  LoreRevisionRow,
  LoreUniverseRow,
  SalonPostRow,
  SalonReplyRow,
} from "../entities/salon-lore";

export interface PublicSalonQuoteDto {
  slug: string;
  title: string;
  quoteText: string;
  authorDisplayName: string;
  chapterIndex?: number;
}

/** Current source and attributed quote from a server-side join, not a decoded storage snapshot. */
export interface PublicSalonQuoteSource extends PublicSalonQuoteDto {
  workId: string;
  visibility: "published";
  isRevealed: true;
}

export interface PublicSalonPostDto {
  prefixTag: SalonPostRow["prefix_tag"];
  proposalStatus: SalonPostRow["proposal_status"];
  title: string | null;
  displayName: string;
  postedOn: string;
  bodyHtml: string | null;
  quote: PublicSalonQuoteDto | null;
  isPinned: boolean;
  isCollapsed: boolean;
  isDeleted: boolean;
  wasEdited: boolean;
  repliesCount: number;
}

function isPublicSalonPost(row: SalonPostRow, source?: PublicSalonQuoteSource): boolean {
  return (
    row.visibility === "public" &&
    (row.prefix_tag !== "摘句" ||
      (source !== undefined &&
        row.source_work_id !== null &&
        row.source_work_id === source.workId &&
        source.visibility === "published" &&
        source.isRevealed === true))
  );
}

export function toPublicSalonPostDto(
  row: SalonPostRow,
  source?: PublicSalonQuoteSource,
): PublicSalonPostDto | null {
  if (!isPublicSalonPost(row, source)) return null;

  const isDeleted = row.deleted_at !== null;
  const isCollapsed = row.is_collapsed === 1;
  const hideBody = isDeleted || isCollapsed;
  let quote: PublicSalonQuoteDto | null = null;
  if (!hideBody && row.prefix_tag === "摘句" && source !== undefined) {
    quote = {
      slug: source.slug,
      title: source.title,
      quoteText: source.quoteText,
      authorDisplayName: source.authorDisplayName,
    };
    if (source.chapterIndex !== undefined) quote.chapterIndex = source.chapterIndex;
  }

  return {
    prefixTag: row.prefix_tag,
    proposalStatus: row.prefix_tag === "提案" ? row.proposal_status : null,
    title: hideBody ? null : row.title,
    displayName: row.display_name,
    postedOn: row.created_at.slice(0, 10),
    bodyHtml: hideBody || row.prefix_tag === "摘句" ? null : row.body_html,
    quote,
    isPinned: row.is_pinned === 1,
    isCollapsed,
    isDeleted,
    wasEdited: row.updated_at !== null,
    repliesCount: row.replies_count,
  };
}

export interface PublicSalonReplyDto {
  displayName: string;
  contentHtml: string;
}

export function toPublicSalonReplyDto(
  row: SalonReplyRow,
  post: SalonPostRow,
  source?: PublicSalonQuoteSource,
): PublicSalonReplyDto | null {
  if (row.post_id !== post.id || !isPublicSalonPost(post, source) || post.is_collapsed === 1) {
    return null;
  }
  return { displayName: row.display_name, contentHtml: row.content_html };
}

type LoreMode = "hidden" | "teaser_gray_test" | "public_open";
type PublicLoreState = Extract<
  LoreUniverseRow["visibility_state"],
  "public_open" | "archived_readonly"
>;

function isPublicLoreState(
  mode: LoreMode,
  state: LoreUniverseRow["visibility_state"],
): state is PublicLoreState {
  return mode === "public_open" && (state === "public_open" || state === "archived_readonly");
}

export interface PublicLoreUniverseDto {
  slug: string;
  name: string;
  descriptionMarkdown: string;
  visibilityState: PublicLoreState;
}

export function toPublicLoreUniverseDto(
  row: LoreUniverseRow,
  mode: LoreMode,
): PublicLoreUniverseDto | null {
  if (!isPublicLoreState(mode, row.visibility_state)) return null;
  return {
    slug: row.slug,
    name: row.name,
    descriptionMarkdown: row.description_md,
    visibilityState: row.visibility_state,
  };
}

export interface LoreInfoboxItemDto {
  key: string;
  value: string;
}

function readLoreInfobox(json: string): LoreInfoboxItemDto[] {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];

  const items: LoreInfoboxItemDto[] = [];
  for (const item of data as unknown[]) {
    if (typeof item !== "object" || item === null) continue;
    const { key, value } = item as Record<string, unknown>;
    if (typeof key === "string" && typeof value === "string") items.push({ key, value });
  }
  return items;
}

export interface PublicLoreEntryDto {
  slug: string;
  title: string;
  canonTier: LoreEntryRow["canon_tier"];
  infobox: LoreInfoboxItemDto[];
}

/** Public metadata only. The renderer must gate linked previews, images, and spoiler HTML. */
export function toPublicLoreEntryDto(
  row: LoreEntryRow,
  universe: Pick<LoreUniverseRow, "id" | "visibility_state">,
  mode: LoreMode,
): PublicLoreEntryDto | null {
  if (row.universe_id !== universe.id || !isPublicLoreState(mode, universe.visibility_state)) {
    return null;
  }
  return {
    slug: row.slug,
    title: row.title,
    canonTier: row.canon_tier,
    infobox: readLoreInfobox(row.infobox_json),
  };
}

export interface PublicLoreRevisionDto {
  editorDisplayName: string;
  title: string;
  canonTier: LoreRevisionRow["snapshot_canon_tier"];
  revisionNote: string;
}

/** Public history metadata is distinct from rollback snapshots and their edit-source contents. */
export function toPublicLoreRevisionDto(
  row: LoreRevisionRow,
  entry: Pick<LoreEntryRow, "id" | "universe_id">,
  universe: Pick<LoreUniverseRow, "id" | "visibility_state">,
  mode: LoreMode,
): PublicLoreRevisionDto | null {
  if (
    row.entry_id !== entry.id ||
    entry.universe_id !== universe.id ||
    !isPublicLoreState(mode, universe.visibility_state)
  ) {
    return null;
  }
  return {
    editorDisplayName: row.editor_display_name,
    title: row.snapshot_title,
    canonTier: row.snapshot_canon_tier,
    revisionNote: row.revision_note,
  };
}
