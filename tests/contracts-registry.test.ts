import { describe, expect, it } from "vitest";
import { cacheLifeForTag, cacheTag, siteSettingSchemas, TABLE_NAMES } from "@powlshaw/contracts";

describe("cacheTag and cacheLifeForTag (01 R6)", () => {
  it.each([
    { tag: "prologue", build: () => cacheTag.prologue(), life: "hours" },
    { tag: "site-copy", build: () => cacheTag.siteCopy(), life: "days" },
    { tag: "site-copy:prologue", build: () => cacheTag.siteCopy("prologue"), life: "days" },
    { tag: "site-copy:chrome", build: () => cacheTag.siteCopy("chrome"), life: "days" },
    { tag: "site-copy:pages", build: () => cacheTag.siteCopy("pages"), life: "days" },
    { tag: "home", build: () => cacheTag.home(), life: "minutes" },
    { tag: "about", build: () => cacheTag.about(), life: "days" },
    { tag: "archive", build: () => cacheTag.archive(), life: "minutes" },
    { tag: "wander", build: () => cacheTag.wander(), life: "hours" },
    { tag: "feed", build: () => cacheTag.feed(), life: "minutes" },
    { tag: "events-index", build: () => cacheTag.eventsIndex(), life: "hours" },
    { tag: "salon", build: () => cacheTag.salon(), life: "minutes" },
    { tag: "legacy-redirects", build: () => cacheTag.legacyRedirects(), life: "days" },
    { tag: "work:night-train", build: () => cacheTag.work("night-train"), life: "hours" },
    { tag: "author:wood-ink", build: () => cacheTag.author("wood-ink"), life: "hours" },
    { tag: "event:autumn-2026", build: () => cacheTag.event("autumn-2026"), life: "minutes" },
    {
      tag: "reviews:01ARZ3NDEKTSV4RRFFQ69G5FAV",
      build: () => cacheTag.reviews("01ARZ3NDEKTSV4RRFFQ69G5FAV"),
      life: "minutes",
    },
    { tag: "reading:old-river", build: () => cacheTag.reading("old-river"), life: "hours" },
    { tag: "lore:paper-world", build: () => cacheTag.lore("paper-world"), life: "hours" },
  ])("builds $tag and maps it to $life", ({ tag, build, life }) => {
    const actual = build();
    expect(actual).toBe(tag);
    expect(cacheLifeForTag(actual)).toBe(life);
  });
});

describe("siteSettingSchemas (01 §5.1)", () => {
  it("registers exactly the ten original storage keys and no unknown keys", () => {
    expect(Object.keys(siteSettingSchemas).sort()).toEqual([
      "about.charter_md",
      "backup.last_verified_at",
      "cache.pending_tags",
      "clock.excluded_work_ids",
      "home.featured_event_id",
      "lore.mode",
      "migration.frozen_phases",
      "prologue.epigraph_pool",
      "site.copy_overrides",
      "wander.almanac_seed",
    ]);
    expect(siteSettingSchemas).not.toHaveProperty(["lore.visibility"]);
  });

  it.each([
    { key: "about.charter_md", accepted: ["# 破曉舊制"], rejected: [1, null] },
    {
      key: "cache.pending_tags",
      accepted: [[], ["home", "work:night-train"]],
      rejected: ["home", [1]],
    },
    {
      key: "clock.excluded_work_ids",
      accepted: [[], ["01ARZ3NDEKTSV4RRFFQ69G5FAV"]],
      rejected: [{}, [1]],
    },
    {
      key: "home.featured_event_id",
      accepted: [null, "01ARZ3NDEKTSV4RRFFQ69G5FAV"],
      rejected: [1, []],
    },
    {
      key: "migration.frozen_phases",
      accepted: [[], ["works", "reviews", "events"]],
      rejected: [["authors"], "works"],
    },
    { key: "prologue.epigraph_pool", accepted: [[], ["破曉", "遠岸"]], rejected: ["破曉", [null]] },
    { key: "site.copy_overrides", accepted: [{}], rejected: [[], "破曉", null] },
    { key: "wander.almanac_seed", accepted: ["almanac-v1"], rejected: [[], 1] },
  ] as const)("validates $key without coercion", ({ key, accepted, rejected }) => {
    const schema = siteSettingSchemas[key];
    for (const value of accepted) expect(schema.parse(value)).toEqual(value);
    for (const value of rejected) expect(schema.safeParse(value).success).toBe(false);
  });

  it("accepts precisely the three lore values without a fallback for unknown values", () => {
    const schema = siteSettingSchemas["lore.mode"];
    for (const mode of ["hidden", "teaser_gray_test", "public_open"]) {
      expect(schema.parse(mode)).toBe(mode);
    }
    for (const invalid of ["public", "teaser", "", true, null]) {
      expect(schema.safeParse(invalid).success).toBe(false);
    }
  });

  it("accepts only null or a canonical UTC ISO timestamp for the backup verification time", () => {
    const schema = siteSettingSchemas["backup.last_verified_at"];
    const verifiedAt = "2024-02-29T04:05:06.789Z";
    expect(schema.parse(verifiedAt)).toBe(verifiedAt);
    expect(schema.parse(null)).toBeNull();
    for (const invalid of [
      "2024-02-29",
      "2024-02-29T04:05:06.789",
      "2024-02-29T12:05:06.789+08:00",
      "2024-02-29T04:05:06.789+00:00",
      "2024-02-29T04:05:06Z",
      "2023-02-29T04:05:06.789Z",
      1709179506789,
    ]) {
      expect(schema.safeParse(invalid).success, String(invalid)).toBe(false);
    }
  });
});

describe("TABLE_NAMES (00 §5)", () => {
  it("matches all 50 table objects exactly, without omissions, extras, or duplicates", () => {
    const expected = [
      "users",
      "sessions",
      "invite_codes",
      "authors",
      "pen_name_claims",
      "notifications",
      "works",
      "work_authors",
      "work_chapters",
      "work_drafts",
      "work_revisions",
      "work_relations",
      "work_marks",
      "comments",
      "events",
      "event_tracks",
      "event_judges",
      "event_submissions",
      "event_participations",
      "rule_snapshots",
      "event_match_groups",
      "event_match_votes",
      "reviews",
      "review_seconds",
      "review_citations",
      "review_postscripts",
      "askbox_items",
      "askbox_mutes",
      "margin_bubbles",
      "margin_bubble_replies",
      "margin_bubble_reactions",
      "reading_books",
      "reading_chapters",
      "reading_enrollments",
      "reading_essays",
      "salon_posts",
      "salon_replies",
      "lore_universes",
      "lore_entries",
      "lore_revisions",
      "work_lore_links",
      "site_settings",
      "auth_rate_limits",
      "action_rate_limits",
      "upload_jobs",
      "media_assets",
      "bulletins",
      "legacy_redirects",
      "search_documents",
      "search_documents_fts",
    ];

    expect(TABLE_NAMES).toHaveLength(50);
    expect([...TABLE_NAMES].sort()).toEqual(expected.sort());
  });
});
