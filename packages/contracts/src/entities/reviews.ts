/** Storage rows for 06 §5, before any visibility filtering. */
export type ReviewPassVote = "pass" | "fail" | "abstain";
export type AskboxScopeType = "event_talk" | "author_room";
export type AskboxStatus =
  "pending_private" | "answered_held" | "answered_public" | "archived_hidden" | "reported";

/** reviews — actor identity is represented only by the event-scoped judge. */
export interface ReviewRow {
  id: string;
  event_id: string;
  track_id: string;
  submission_id: string | null;
  judge_id: string;
  body_markdown: string;
  body_html: string;
  pass_vote: ReviewPassVote | null;
  is_long_review: 0 | 1;
  import_dedup_hash: string | null;
  version: number;
  deleted_at: string | null;
  updated_at: string;
  created_at: string;
}

/** review_citations */
export interface ReviewCitationRow {
  id: string;
  from_review_id: string;
  to_review_id: string | null;
  quoted_excerpt: string;
  quote_prefix: string;
  quote_suffix: string;
  target_paragraph_index: number;
  created_at: string;
}

/** review_postscripts */
export interface ReviewPostscriptRow {
  id: string;
  review_id: string;
  user_id: string | null;
  author_id: string | null;
  display_alias: string;
  is_work_author: 0 | 1;
  content_text: string;
  created_at: string;
}

/** askbox_items */
export interface AskboxItemRow {
  id: string;
  scope_type: AskboxScopeType;
  target_event_id: string | null;
  target_author_id: string | null;
  target_work_id: string | null;
  sender_user_id: string;
  sender_display_name: string | null;
  is_anonymous: 0 | 1;
  question_text: string;
  answer_markdown: string | null;
  answer_html: string | null;
  answered_by_id: string | null;
  version: number;
  status: AskboxStatus;
  answered_at: string | null;
  created_at: string;
}

/** review_seconds — composite key (review_id, judge_id). */
export interface ReviewSecondRow {
  review_id: string;
  judge_id: string;
  created_at: string;
}

/** askbox_mutes — strictly internal, composite key (author_id, muted_user_id). */
export interface AskboxMuteRow {
  author_id: string;
  muted_user_id: string;
  created_at: string;
}
