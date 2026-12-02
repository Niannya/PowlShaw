import type { SiteSettingKey } from "../site-settings";

type SqlFlag = 0 | 1;

export interface SiteSettingRow {
  key: SiteSettingKey;
  value_json: string;
  updated_by_id: string | null;
  updated_at: string;
}

export interface LegacyRedirectRow {
  old_path: string;
  new_path: string;
  status_code: 301 | 308;
  created_at: string;
}

export interface AuthRateLimitRow {
  scope_key: string;
  failure_count: number;
  window_started_at: string;
  locked_until: string | null;
  updated_at: string;
}

export interface UploadJobRow {
  id: string;
  uploader_user_id: string | null;
  purpose: "work_docx" | "work_media" | "work_pdf" | "lore_media" | "reading_book" | "reviews_xlsx";
  target_entity_id: string | null;
  staging_key: string;
  expected_mime: string;
  declared_bytes: number;
  max_bytes: number;
  status: "pending_upload" | "processing" | "committed" | "failed";
  processing_started_at: string | null;
  attempt_count: number;
  progress_json: string | null;
  staged_media_keys_json: string | null;
  result_json: string | null;
  error_message: string | null;
  expires_at: string;
  updated_at: string;
  created_at: string;
}

export interface SearchDocumentRow {
  rowid: number;
  doc_type: "work" | "work_chapter" | "review" | "essay" | "lore" | "salon" | "book_chapter";
  entity_id: string;
  related_work_id: string | null;
  visibility_scope: "public" | "members_only" | `reading_chapter:${string}` | `lore_gray:${string}`;
  is_spoiler_zone: SqlFlag;
  plain_excerpt_text: string;
  updated_at: string;
}

export interface SearchDocumentFtsRow {
  rowid: number;
  title_seg_tokens: string | null;
  title_bigram_tokens: string | null;
  body_seg_tokens: string | null;
  body_bigram_tokens: string | null;
}

export interface MediaAssetRow {
  id: string;
  owner_type: "work" | "lore" | "reading_book" | "private_drawer";
  owner_id: string;
  file_name: string;
  storage_key: string;
  mime_type: string;
  byte_size: number;
  sha256: string;
  scope: "published" | "draft_only";
  chapter_index: number | null;
  is_bright: SqlFlag;
  status: "staged" | "active";
  uploaded_by_user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActionRateLimitRow {
  scope_key: string;
  action_type:
    | "askbox_submit"
    | "askbox_submit_target"
    | "askbox_reply"
    | "comment_create"
    | "review_write"
    | "postscript_create"
    | "bubble_write"
    | "salon_write"
    | "work_save"
    | "work_draft_save"
    | "upload_presign"
    | "work_mark"
    | "vote_cast"
    | "report_submit";
  hit_count: number;
  window_started_at: string;
  expires_at: string;
  updated_at: string;
}
