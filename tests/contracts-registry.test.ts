import { describe, expect, it } from "vitest";
import {
  ACTIVE_TABLE_NAMES,
  cacheLifeForTag,
  cacheTag,
  DORMANT_TABLE_NAMES,
  isCacheTag,
  isDormantTableName,
  siteSettingSchemas,
  TABLE_NAMES,
} from "@powlshaw/contracts";

describe("V6 cacheTag and cacheLifeForTag (01 §4 R6)", () => {
  it.each([
    { tag: "prologue", build: () => cacheTag.prologue(), life: "hours" },
    { tag: "site-copy", build: () => cacheTag.siteCopy(), life: "days" },
    { tag: "site-copy:prologue", build: () => cacheTag.siteCopy("prologue"), life: "days" },
    { tag: "site-copy:chrome", build: () => cacheTag.siteCopy("chrome"), life: "days" },
    { tag: "site-copy:pages", build: () => cacheTag.siteCopy("pages"), life: "days" },
    { tag: "home", build: () => cacheTag.home(), life: "minutes" },
    { tag: "about", build: () => cacheTag.about(), life: "days" },
    { tag: "search-facets", build: () => cacheTag.searchFacets(), life: "minutes" },
    { tag: "wander", build: () => cacheTag.wander(), life: "hours" },
    { tag: "feed", build: () => cacheTag.feed(), life: "minutes" },
    { tag: "events-index", build: () => cacheTag.eventsIndex(), life: "hours" },
    { tag: "reviews-index", build: () => cacheTag.reviewsIndex(), life: "minutes" },
    { tag: "salon", build: () => cacheTag.salon(), life: "minutes" },
    { tag: "salon:notes", build: () => cacheTag.salon("notes"), life: "minutes" },
    { tag: "salon:threads", build: () => cacheTag.salon("threads"), life: "minutes" },
    { tag: "lab", build: () => cacheTag.lab(), life: "days" },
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
  ])("builds $tag and maps it to $life", ({ tag, build, life }) => {
    const actual = build();
    expect(actual).toBe(tag);
    expect(isCacheTag(actual)).toBe(true);
    expect(cacheLifeForTag(actual)).toBe(life);
  });

  it("rejects retired V5 archive and D73 lore cache tags", () => {
    expect(isCacheTag("archive")).toBe(false);
    expect(isCacheTag("lore:paper-world")).toBe(false);
    expect(cacheTag).not.toHaveProperty("archive");
    expect(cacheTag).not.toHaveProperty("lore");
  });
});

describe("V6 siteSettingSchemas (01 §5.1, D73)", () => {
  it("registers exactly the ten V6 storage keys and excludes retired lore.mode and wander.almanac_seed", () => {
    expect(Object.keys(siteSettingSchemas).sort()).toEqual([
      "about.charter_md",
      "backup.last_verified_at",
      "cache.pending_tags",
      "clock.excluded_work_ids",
      "home.featured_event_id",
      "migration.frozen_phases",
      "prologue.audio_asset_key",
      "prologue.epigraph_pool",
      "site.copy_overrides",
      "wander.etching_pool",
    ]);
    expect(siteSettingSchemas).not.toHaveProperty(["lore.mode"]);
    expect(siteSettingSchemas).not.toHaveProperty(["wander.almanac_seed"]);
  });

  it.each([
    { key: "about.charter_md", accepted: ["# 破晓旧制"], rejected: [1, null] },
    {
      key: "cache.pending_tags",
      accepted: [
        [],
        ["home", "search-facets", "reviews-index", "lab", "salon:notes", "work:night-train"],
      ],
      rejected: ["home", [1], ["archive"], ["lore:world-1"]],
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
      accepted: [[], ["works", "reviews"]],
      rejected: [["events"], ["authors"], "works"],
    },
    {
      key: "prologue.epigraph_pool",
      accepted: [[], ["哦，对了，灯还亮着。"]],
      rejected: ["破晓", [null]],
    },
    {
      key: "prologue.audio_asset_key",
      accepted: [null, "audio/prologue-bird.mp3", "/audio/prologue-bird.hash123.ogg"],
      rejected: [
        "",
        "   ",
        123,
        "javascript:alert(1)",
        "https://evil.com/a.mp3",
        "../../etc/passwd",
        "audio/../secret.mp3",
      ],
    },
    {
      key: "wander.etching_pool",
      accepted: [
        [],
        [
          {
            id: "owl",
            assetPath: "/etchings/owl.69da3f0dda2278aa.svg",
            caption: "猫头鹰",
            weight: 1,
          },
        ],
      ],
      rejected: [
        "owl",
        [{ id: "..", assetPath: "/etchings/owl.svg" }],
        [{ id: "bad/id", assetPath: "/etchings/owl.svg" }],
        [{ id: "traversal", assetPath: "/etchings/../../api/private/secret.svg" }],
        [{ id: "parent", assetPath: "/etchings/../brand/a.svg" }],
        [{ id: "double-slash", assetPath: "/etchings//a.svg" }],
        [{ id: "evil", assetPath: "https://evil.example/a.svg" }],
        [{ id: "png", assetPath: "/etchings/owl.png" }],
      ],
    },
    { key: "site.copy_overrides", accepted: [{}], rejected: [[], "破晓", null] },
  ] as const)("validates $key without coercion", ({ key, accepted, rejected }) => {
    const schema = siteSettingSchemas[key];
    for (const value of accepted) expect(schema.parse(value)).toEqual(value);
    for (const value of rejected) expect(schema.safeParse(value).success).toBe(false);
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

describe("TABLE_NAMES & D73 dormant partition (00 §6, 01 §4 R3)", () => {
  it("preserves all 50 table objects and partitions 42 active + 8 D73 dormant tables cleanly", () => {
    expect(TABLE_NAMES).toHaveLength(50);
    expect(DORMANT_TABLE_NAMES).toHaveLength(8);
    expect(ACTIVE_TABLE_NAMES).toHaveLength(42);
    expect([...DORMANT_TABLE_NAMES].sort()).toEqual([
      "event_match_groups",
      "event_match_votes",
      "event_participations",
      "lore_entries",
      "lore_revisions",
      "lore_universes",
      "rule_snapshots",
      "work_lore_links",
    ]);
    for (const table of DORMANT_TABLE_NAMES) {
      expect(isDormantTableName(table)).toBe(true);
    }
    for (const table of ACTIVE_TABLE_NAMES) {
      expect(isDormantTableName(table)).toBe(false);
    }
    expect(new Set([...ACTIVE_TABLE_NAMES, ...DORMANT_TABLE_NAMES]).size).toBe(50);
  });
});
