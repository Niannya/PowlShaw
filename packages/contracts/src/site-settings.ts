import { z } from "zod";
import { isCacheTag, type CacheTag } from "./cache-tags.ts";

export const LORE_MODES = ["hidden", "teaser_gray_test", "public_open"] as const;
export type LoreMode = (typeof LORE_MODES)[number];
export const MIGRATION_PHASES = ["works", "reviews", "events"] as const;

// Phase 0b derives this from site-copy.ts; until that catalog exists, reject all overrides.
export const COPY_OVERRIDE_KEYS = [] as const;
export type CopyOverrideKey = (typeof COPY_OVERRIDE_KEYS)[number];
export const copyOverridesSchema = z.record(z.never(), z.string());

export const siteSettingSchemas = Object.freeze({
  "lore.mode": z.enum(LORE_MODES),
  "home.featured_event_id": z.string().min(1).nullable(),
  "cache.pending_tags": z.array(z.custom<CacheTag>(isCacheTag, "Unregistered cache tag")),
  "clock.excluded_work_ids": z.array(z.string().min(1)),
  "about.charter_md": z.string(),
  "backup.last_verified_at": z.iso.datetime({ precision: 3 }).nullable(),
  "migration.frozen_phases": z.array(z.enum(MIGRATION_PHASES)),
  "wander.almanac_seed": z.string(),
  "prologue.epigraph_pool": z.array(z.string()),
  "site.copy_overrides": copyOverridesSchema,
});

export type SiteSettingKey = keyof typeof siteSettingSchemas;
export type SiteSettingValue<K extends SiteSettingKey> = z.output<(typeof siteSettingSchemas)[K]>;

export function isSiteSettingKey(key: unknown): key is SiteSettingKey {
  return typeof key === "string" && Object.hasOwn(siteSettingSchemas, key);
}
