import type {
  EventAccentKey,
  EventEmblemAssetKey,
  FactionKey,
  TrackVariant,
} from "../constants.js";

/** Storage rows for 05 §5, before any visibility filtering. JSON TEXT stays serialized. */
export type EventCategory = "powlshaw_main" | "special_event";
export type EventStatus = "prep" | "writing" | "review" | "talk" | "archived";
export type EventBlindReleaseMode = "immediate" | "at_deadline";
export type EventAdvancementStatus =
  "none" | "passed" | "finalist" | "loss_once" | "eliminated" | "withdrawn";
export type EventParticipationType =
  | "keyword_nomination"
  | "prompt_proposal"
  | "prompt_vote"
  | "blind_draw_assignment"
  | "author_homage_guess"
  | "cowrite_team_glossary";

/** events */
export interface EventRow {
  id: string;
  parent_event_id: string | null;
  slug: string;
  title: string;
  category: EventCategory;
  edition_number: number | null;
  round_code: string | null;
  status: EventStatus;
  version: number;
  cron_notified_flags: number;
  blind_release_mode: EventBlindReleaseMode;
  require_submission_audit: 0 | 1;
  enable_pass_ticket: 0 | 1;
  capabilities_config_json: string;
  active_rule_snapshot_id: string | null;
  manifesto_markdown: string;
  errata_log_json: string;
  writing_deadline_at: string | null;
  review_deadline_at: string | null;
  emblem_asset_key: EventEmblemAssetKey | null;
  accent_key: EventAccentKey | null;
  cover_numeral: string | null;
  sort_order: number;
  created_at: string;
}

/** event_tracks */
export interface EventTrackRow {
  id: string;
  event_id: string;
  slug: string;
  name: string;
  track_variant: TrackVariant;
  is_out_of_comp_bucket: 0 | 1;
  is_tea_room: 0 | 1;
  sort_order: number;
}

/** event_judges */
export interface EventJudgeRow {
  id: string;
  event_id: string;
  user_id: string | null;
  author_id: string | null;
  judge_persona_alias: string;
  sort_order: number;
  created_at: string;
}

/** event_submissions */
export interface EventSubmissionRow {
  id: string;
  event_id: string;
  track_id: string;
  match_group_id: string | null;
  work_id: string;
  initial_submitted_at: string;
  advancement_status: EventAdvancementStatus;
  faction_key: FactionKey | null;
  is_coach_ambush: 0 | 1;
  awarded_points: number | null;
  decided_by_id: string | null;
  decided_at: string | null;
  manual_result_label: string | null;
  selected_keywords_json: string;
  pinned_rule_snapshot_id: string | null;
  chosen_traits_result_json: string | null;
  map_or_sandbox_meta_json: string | null;
  sort_order: number;
}

/** event_participations */
export interface EventParticipationRow {
  id: string;
  event_id: string;
  user_id: string | null;
  author_id: string | null;
  display_alias: string;
  participation_type: EventParticipationType;
  payload_json: string;
  overridden_by_curator: 0 | 1;
  updated_at: string;
}

/** rule_snapshots */
export interface RuleSnapshotRow {
  id: string;
  event_id: string;
  version_tag: string;
  base_cloned_from_id: string | null;
  schema_json: string;
  created_at: string;
}

/** event_match_groups */
export interface EventMatchGroupRow {
  id: string;
  event_id: string;
  group_code: string;
  title: string;
  roster_slots_json: string;
  bp_log_json: string;
  is_settled: 0 | 1;
  overridden_by_curator: 0 | 1;
  sort_order: number;
  created_at: string;
}

/** event_match_votes — strictly internal, even for organizers. */
export interface EventMatchVoteRow {
  id: string;
  event_id: string;
  match_group_id: string;
  submission_id: string;
  voter_user_id: string;
  created_at: string;
}
