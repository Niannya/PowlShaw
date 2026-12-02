import type { AuthorRow } from "../entities/identity";
import type {
  CommentRow,
  WorkAuthorRow,
  WorkChapterRow,
  WorkMarkRow,
  WorkRow,
} from "../entities/works";

export interface PublicWorkDto {
  slug: string;
  title: string;
  subtitleHook: string;
  structureMode: WorkRow["structure_mode"];
  wordCount: number;
  layoutPreset: WorkRow["layout_preset"];
  allowRobotsIndex: boolean;
}

export function toPublicWorkDto(work: WorkRow): PublicWorkDto | null {
  if (work.visibility !== "published") return null;
  return {
    slug: work.slug,
    title: work.title,
    subtitleHook: work.subtitle_hook,
    structureMode: work.structure_mode,
    wordCount: work.word_count,
    layoutPreset: work.layout_preset,
    allowRobotsIndex: work.allow_robots_index === 1,
  };
}

export type PublicWorkBylinesDto =
  | { kind: "anonymous"; stageAliasCode: string }
  | {
      kind: "signed";
      authors: { slug: string; displayName: string; postscriptMarkdown: string }[];
    };

type WorkAuthorJoin = { credit: WorkAuthorRow; author: AuthorRow };

function hasOnlyRevealedCredits(work: WorkRow, credits: readonly WorkAuthorRow[]): boolean {
  return (
    credits.length > 0 &&
    credits.every((credit) => credit.work_id === work.id && credit.is_revealed === 1)
  );
}

/** Supply the complete byline set for this work, including unrevealed credits. */
export function toPublicWorkBylinesDto(
  work: WorkRow,
  bylines: readonly WorkAuthorJoin[],
): PublicWorkBylinesDto | null {
  if (work.visibility !== "published" || bylines.length === 0) return null;
  const credits = bylines.map(({ credit }) => credit);
  if (credits.some((credit) => credit.work_id !== work.id)) return null;
  if (credits.some((credit) => credit.is_revealed !== 1)) {
    const stageAliasCode = credits[0]?.stage_alias_code;
    if (!stageAliasCode || !credits.every((credit) => credit.stage_alias_code === stageAliasCode)) {
      return null;
    }
    return { kind: "anonymous", stageAliasCode };
  }
  if (bylines.some(({ credit, author }) => credit.author_id !== author.id)) return null;
  return {
    kind: "signed",
    authors: [...bylines]
      .sort((a, b) => a.credit.sort_order - b.credit.sort_order)
      .map(({ author, credit }) => ({
        slug: author.slug,
        displayName: author.display_name,
        postscriptMarkdown: credit.coauthor_postscript_md,
      })),
  };
}

export interface PublicWorkSidenoteDto {
  id: string;
  index: number;
  label: string;
  contentHtml: string;
}

export interface PublicWorkBgmDto {
  title: string;
  artist: string;
  lyricQuote: string;
}

export interface PublicWorkReadingDto {
  contentHtml: string;
  sidenotes: PublicWorkSidenoteDto[];
  bgm: PublicWorkBgmDto | null;
}

function readJson(text: string | null): unknown {
  if (text === null) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function projectSidenotes(text: string): PublicWorkSidenoteDto[] {
  const notes = readJson(text);
  if (!Array.isArray(notes)) return [];
  const result: PublicWorkSidenoteDto[] = [];
  for (const note of notes) {
    if (
      isRecord(note) &&
      typeof note.id === "string" &&
      note.id !== "" &&
      typeof note.index === "number" &&
      Number.isSafeInteger(note.index) &&
      typeof note.label === "string" &&
      typeof note.contentHtml === "string"
    ) {
      result.push({
        id: note.id,
        index: note.index,
        label: note.label,
        contentHtml: note.contentHtml,
      });
    }
  }
  return result;
}

function projectBgm(text: string | null): PublicWorkBgmDto | null {
  const bgm = readJson(text);
  if (
    !isRecord(bgm) ||
    typeof bgm.title !== "string" ||
    typeof bgm.artist !== "string" ||
    typeof bgm.lyricQuote !== "string"
  ) {
    return null;
  }
  return { title: bgm.title, artist: bgm.artist, lyricQuote: bgm.lyricQuote };
}

/** HTML is already sanitized by the writing pipeline; this projector only selects fields. */
export function toPublicWorkReadingDto(work: WorkRow): PublicWorkReadingDto | null {
  if (work.visibility !== "published") return null;
  return {
    contentHtml: work.content_html,
    sidenotes: projectSidenotes(work.sidenotes_json),
    bgm: projectBgm(work.bgm_meta_json),
  };
}

export interface PublicWorkChapterDto {
  slug: string;
  title: string;
  contentHtml: string;
  sidenotes: PublicWorkSidenoteDto[];
  wordCount: number;
}

export function toPublicWorkChapterDto(
  work: WorkRow,
  chapter: WorkChapterRow,
): PublicWorkChapterDto | null {
  if (
    work.visibility !== "published" ||
    work.structure_mode !== "multi_chapter" ||
    chapter.work_id !== work.id ||
    chapter.visibility !== "published"
  ) {
    return null;
  }
  return {
    slug: chapter.slug,
    title: chapter.title,
    contentHtml: chapter.content_html,
    sidenotes: projectSidenotes(chapter.sidenotes_json),
    wordCount: chapter.word_count,
  };
}

export interface PublicWorkMarkDto {
  readStatus: NonNullable<WorkMarkRow["read_status"]>;
  tags: string[];
  shortMemo: string;
}

/** Public book-mark visibility also needs the reading module's access checks. */
export function toPublicWorkMarkDto(
  row: WorkMarkRow,
  author: AuthorRow,
  work: WorkRow,
  credits: readonly WorkAuthorRow[],
): PublicWorkMarkDto | null {
  if (
    row.is_public !== 1 ||
    row.author_id !== author.id ||
    row.target_type !== "work" ||
    row.target_id !== work.id ||
    row.read_status === null ||
    work.visibility !== "published" ||
    !hasOnlyRevealedCredits(work, credits)
  ) {
    return null;
  }
  const tags = readJson(row.tags_json);
  return {
    readStatus: row.read_status,
    tags: Array.isArray(tags)
      ? tags.filter((tag): tag is string => typeof tag === "string" && tag.length <= 24).slice(0, 5)
      : [],
    shortMemo: row.short_memo,
  };
}

export type PublicCommentDto =
  | { kind: "removed" }
  | {
      kind: "comment";
      displayName: string;
      contentHtml: string;
      isWorkAuthor: boolean;
      hasHeimuSpoiler: boolean;
    };

/** Group one-level replies on the server, without returning the internal comment IDs. */
export function toPublicCommentDto(
  row: CommentRow,
  work: WorkRow,
  credits: readonly WorkAuthorRow[],
): PublicCommentDto | null {
  if (work.visibility !== "published" || row.work_id !== work.id) return null;
  if (row.deleted_at !== null) return { kind: "removed" };
  if (credits.some((credit) => credit.work_id !== work.id)) return null;
  const isAnonymous = row.is_work_author_anon === 1;
  if (
    isAnonymous &&
    (row.author_id !== null ||
      !row.display_name ||
      credits.length === 0 ||
      !credits.every((credit) => credit.stage_alias_code === row.display_name))
  ) {
    return null;
  }
  const isWorkAuthor =
    isAnonymous ||
    (row.author_id !== null &&
      hasOnlyRevealedCredits(work, credits) &&
      credits.some((credit) => credit.author_id === row.author_id));
  return {
    kind: "comment",
    displayName: row.display_name,
    contentHtml: row.content_html,
    isWorkAuthor,
    hasHeimuSpoiler: row.has_heimu_spoiler === 1,
  };
}
