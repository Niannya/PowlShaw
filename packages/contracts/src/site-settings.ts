import { z } from "zod";
import { isCacheTag, type CacheTag } from "./cache-tags.ts";
import {
  COPY_OVERRIDE_KEYS,
  isCopyOverrideKey,
  MAX_COPY_OVERRIDE_LENGTH,
  type CopyOverrideKey,
} from "./site-copy-schema.ts";

export { COPY_OVERRIDE_KEYS, isCopyOverrideKey, MAX_COPY_OVERRIDE_LENGTH, type CopyOverrideKey };

export const LORE_MODES = ["hidden", "teaser_gray_test", "public_open"] as const;
export type LoreMode = (typeof LORE_MODES)[number];
export const MIGRATION_PHASES = ["works", "reviews", "events"] as const;
export type MigrationPhase = (typeof MIGRATION_PHASES)[number];

export type CopyOverridesMap = Partial<Readonly<Record<CopyOverrideKey, string>>>;

export const copyOverridesSchema = z.custom<CopyOverridesMap>((value) => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  if (Object.getPrototypeOf(value) !== Object.prototype) return false;
  for (const [key, entry] of Object.entries(value)) {
    if (!isCopyOverrideKey(key)) return false;
    if (
      typeof entry !== "string" ||
      entry.length === 0 ||
      entry.length > MAX_COPY_OVERRIDE_LENGTH
    ) {
      return false;
    }
  }
  return true;
}, "Invalid site.copy_overrides map: keys must match CopyOverrideKey whitelist and values must be 1..500 chars");

export const siteSettingSchemas = Object.freeze({
  "lore.mode": z.enum(LORE_MODES),
  "home.featured_event_id": z.string().min(1).nullable(),
  "cache.pending_tags": z.array(z.custom<CacheTag>(isCacheTag, "Unregistered cache tag")),
  "clock.excluded_work_ids": z.array(z.string().min(1)),
  "about.charter_md": z.string(),
  "backup.last_verified_at": z.iso.datetime({ precision: 3 }).nullable(),
  "migration.frozen_phases": z.array(z.enum(MIGRATION_PHASES)),
  "wander.almanac_seed": z.string().min(1),
  "prologue.epigraph_pool": z.array(z.string().min(1).max(200)),
  "site.copy_overrides": copyOverridesSchema,
});

export const SITE_SETTINGS = siteSettingSchemas;
export const SITE_SETTING_KEYS = Object.freeze(Object.keys(siteSettingSchemas) as SiteSettingKey[]);

export type SiteSettingKey = keyof typeof siteSettingSchemas;
export type SiteSettingValue<K extends SiteSettingKey> = z.output<(typeof siteSettingSchemas)[K]>;

export function isSiteSettingKey(key: unknown): key is SiteSettingKey {
  return typeof key === "string" && Object.hasOwn(siteSettingSchemas, key);
}
