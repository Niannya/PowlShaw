export const ROLES = ["guest", "member", "curator", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const WORK_VISIBILITIES = [
  "draft",
  "pending_review",
  "submitted_sealed",
  "published",
  "members_only",
] as const;
export type WorkVisibility = (typeof WORK_VISIBILITIES)[number];

// The track entity and visual specification (05 §5.2 / 02 §R1) use out_of_comp.
export const TRACK_VARIANTS = ["fantasy", "scifi", "out_of_comp", "special"] as const;
export type TrackVariant = (typeof TRACK_VARIANTS)[number];

export const FACTION_KEYS = ["faction_a", "faction_b"] as const;
export type FactionKey = (typeof FACTION_KEYS)[number];
export const FACTION_PALETTE_PAIRS = ["canglv_jiangzi", "jiangzi_tenghuang"] as const;
export type FactionPalettePair = (typeof FACTION_PALETTE_PAIRS)[number];
export const EVENT_ACCENT_KEYS = [
  "shiqing",
  "tenghuang",
  "tuorong",
  "canglv",
  "jiangzi",
  "zheshi",
] as const;
export type EventAccentKey = (typeof EVENT_ACCENT_KEYS)[number];

export const EVENT_EMBLEM_ASSET_KEYS = [
  "armillary",
  "fern-moon",
  "orrery",
  "owl",
  "compass",
  "reserve-shiqing",
  "reserve-tenghuang",
  "reserve-tuorong",
  "reserve-canglv",
  "reserve-jiangzi",
  "reserve-zheshi",
] as const;
export const EMBLEM_ASSET_KEYS = [
  ...EVENT_EMBLEM_ASSET_KEYS,
  "herbarium",
  "alembic",
  "cabinet",
  "hourglass",
  "comet",
] as const;
export type EventEmblemAssetKey = (typeof EVENT_EMBLEM_ASSET_KEYS)[number];
export type EmblemAssetKey = (typeof EMBLEM_ASSET_KEYS)[number];

export const LAYOUT_PRESETS = [
  "classic_book",
  "ancient_sidenotes",
  "quiet_poetry",
  "dossier_archive",
  "typewriter_mono",
  "red_hash_manuscript",
  "stage_script",
  "parallel_columns",
] as const;
export type LayoutPreset = (typeof LAYOUT_PRESETS)[number];
export const MULTIMODAL_LAYOUTS = ["pdf_spread", "long_gallery"] as const;
export type MultimodalLayout = (typeof MULTIMODAL_LAYOUTS)[number];
export const EXPERIMENTAL_BLOCK_TYPES = [
  "sidenote",
  "heimu",
  "fold",
  "archive-card",
  "chat",
  "typo-art",
] as const;
export type ExperimentalBlockType = (typeof EXPERIMENTAL_BLOCK_TYPES)[number];

export const THEME_STORAGE_KEY = "ps-theme" as const;

/**
 * Deterministic synchronous `<head>` theme initializer (`02 §R1.1`).
 * Authorized by exact SHA-256 hash in `apps/web/scripts/phase0-csp.mjs`.
 */
export const THEME_INIT_SCRIPT =
  '(function(){try{var s=localStorage.getItem("ps-theme");var t=s==="light"||s==="dark"?s:window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";var d=document.documentElement;d.setAttribute("data-theme",t);d.style.colorScheme=t;var m=document.querySelector(\'meta[name="color-scheme"]\');if(m)m.setAttribute("content",t)}catch(e){}})();';
