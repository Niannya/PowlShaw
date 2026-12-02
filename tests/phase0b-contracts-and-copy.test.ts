import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  cacheLifeForTag,
  cacheTag,
  castMatchVoteInputSchema,
  collectCopyLeafPaths,
  COPY_OVERRIDE_KEYS,
  copyOverridesSchema,
  createSalonPostInputSchema,
  DEFAULT_EPIGRAPH_MAX_CHARS,
  DEFAULT_EPIGRAPH_MIN_CHARS,
  isCopyOverrideKey,
  maskSpoilerChapterDensity,
  MAX_COPY_OVERRIDE_LENGTH,
  normalizeSafeNextPath,
  SITE_COPY_NAMESPACES,
  submitAskboxQuestionInputSchema,
  THEME_INIT_SCRIPT,
  toWorkIndexListEntryDto,
  upsertReadingEssayInputSchema,
  validateEventCapabilities,
  type WorkRow,
} from "@powlshaw/contracts";
import {
  DEFAULT_CHARTER_MD,
  DEFAULT_EPIGRAPH_POOL,
  formatSiteCopy,
  getSiteCopyByKey,
  resolveSiteCopy,
  SITE_COPY,
} from "../apps/web/src/config/site-copy.ts";
import robots, { AI_TRAINING_USER_AGENTS } from "../apps/web/src/app/robots.ts";
import { getSitemapEntries } from "../apps/web/src/server/seo/sitemap.ts";

describe("Phase 0b · D67 site-copy.ts & CopyOverrideKey exact synchronization", () => {
  it("keeps SITE_COPY leaf paths 1:1 identical with COPY_OVERRIDE_KEYS and covers all 6 namespaces", () => {
    const actualKeys = collectCopyLeafPaths(SITE_COPY as unknown as Record<string, unknown>);
    expect(actualKeys).toEqual([...COPY_OVERRIDE_KEYS]);
    expect(COPY_OVERRIDE_KEYS.length).toBeGreaterThan(200);

    for (const ns of SITE_COPY_NAMESPACES) {
      expect(actualKeys.some((key) => key.startsWith(`${ns}.`))).toBe(true);
      expect(cacheLifeForTag(cacheTag.siteCopy(ns))).toBe("days");
    }

    for (const key of COPY_OVERRIDE_KEYS) {
      expect(isCopyOverrideKey(key)).toBe(true);
      const value = getSiteCopyByKey(SITE_COPY, key);
      expect(value.trim().length, `empty copy at ${key}`).toBeGreaterThan(0);
      expect(value).not.toMatch(/TODO|TBD|FIXME|占位符/i);
    }
  });

  it("validates copyOverridesSchema against whitelist and length limits and merges cleanly", () => {
    expect(copyOverridesSchema.parse({})).toEqual({});
    const valid = {
      "prologue.primaryActionLabel": "推门展卷",
      "errors.notFoundTitle": "卷宗未见",
    } as const;
    expect(copyOverridesSchema.parse(valid)).toEqual(valid);

    expect(copyOverridesSchema.safeParse({ "prologue.nonExistent": "值" }).success).toBe(false);
    expect(copyOverridesSchema.safeParse({ "prologue.primaryActionLabel": "" }).success).toBe(
      false,
    );
    expect(
      copyOverridesSchema.safeParse({
        "prologue.primaryActionLabel": "字".repeat(MAX_COPY_OVERRIDE_LENGTH + 1),
      }).success,
    ).toBe(false);

    const resolved = resolveSiteCopy(valid);
    expect(resolved.prologue.primaryActionLabel).toBe("推门展卷");
    expect(resolved.errors.notFoundTitle).toBe("卷宗未见");
    expect(SITE_COPY.prologue.primaryActionLabel).toBe("展卷入馆");
    expect(formatSiteCopy(SITE_COPY.prologue.colophonTemplate, { count: 816 })).toBe(
      "POWLSHAW · EST. 2018 · 816 篇",
    );
  });

  it("provides 15 prologue epigraphs strictly within 18-36 chars and complete Appendix B charter seed", () => {
    expect(DEFAULT_EPIGRAPH_POOL).toHaveLength(15);
    expect(new Set(DEFAULT_EPIGRAPH_POOL).size).toBe(15);
    for (const line of DEFAULT_EPIGRAPH_POOL) {
      const codePoints = [...line].length;
      expect(codePoints, line).toBeGreaterThanOrEqual(DEFAULT_EPIGRAPH_MIN_CHARS);
      expect(codePoints, line).toBeLessThanOrEqual(DEFAULT_EPIGRAPH_MAX_CHARS);
    }

    expect(DEFAULT_CHARTER_MD).toContain("破晓旧制");
    expect(DEFAULT_CHARTER_MD).toContain("组织与评议");
    expect(DEFAULT_CHARTER_MD).toContain("正赛与外场");
    expect(DEFAULT_CHARTER_MD).toContain("三代赛制演进");
    expect(DEFAULT_CHARTER_MD).toContain("学年自然节律与特殊活动");
  });
});

describe("Phase 0b · Composite DTO privacy & P0 business invariants", () => {
  const sampleWork: WorkRow = {
    id: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
    slug: "w26-7k3m-rain",
    title: "雨夜钟表匠",
    subtitle_hook: "关于潮汐的旧钟。",
    structure_mode: "single",
    toc_json: "[]",
    content_html: "<p>正文</p>",
    content_doc_json: null,
    sidenotes_json: "[]",
    word_count: 4200,
    layout_preset: "classic_book",
    typography_config_json: "{}",
    raw_custom_css: "",
    compiled_scoped_css: "",
    color_scheme_policy: "follow_site",
    bgm_meta_json: null,
    attachment_keys_json: "[]",
    lore_universe_id: null,
    visibility: "published",
    allow_robots_index: 0,
    needs_search_reindex: 0,
    version: 1,
    initial_published_at: "2026-12-01T12:00:00.000Z",
    content_updated_at: "2026-12-02T01:00:00.000Z",
    created_at: "2026-11-30T09:12:33.456Z",
  };

  it("strips dates, stamps, finalist badges, and rejects ULID slugs on anonymous works (P0-06, D54)", () => {
    const projected = toWorkIndexListEntryDto({
      indexLabel: "01",
      work: sampleWork,
      bylines: { kind: "anonymous", stageAliasCode: "#W26-7K3M" },
      trackVariant: "scifi",
      publishedDateLabel: "2026-12-01",
      stampBadge: "updated",
      isFinalist: true,
    });
    expect(projected).toEqual({
      indexLabel: "01",
      slug: "w26-7k3m-rain",
      title: "雨夜钟表匠",
      subtitleHook: "关于潮汐的旧钟。",
      trackVariant: "scifi",
      trackName: null,
      bylines: { kind: "anonymous", stageAliasCode: "#W26-7K3M" },
      wordCount: 4200,
      publishedDateLabel: null,
      stampBadge: null,
      isFinalist: false,
      eventBadge: null,
      tags: [],
    });

    const ulidSlugLeak = toWorkIndexListEntryDto({
      indexLabel: "01",
      work: { ...sampleWork, slug: "01ARZ3NDEKTSV4RRFFQ69G5FAV" },
      bylines: { kind: "anonymous", stageAliasCode: "#W26-7K3M" },
      trackVariant: "scifi",
    });
    expect(ulidSlugLeak).toBeNull();

    const sealedWork = toWorkIndexListEntryDto({
      indexLabel: "01",
      work: { ...sampleWork, visibility: "submitted_sealed" },
      bylines: { kind: "anonymous", stageAliasCode: "#W26-7K3M" },
      trackVariant: "scifi",
    });
    expect(sealedWork).toBeNull();
  });

  it("masks future chapter bubble density dots when spoiler lock is active (07 §3.3, P0-09)", () => {
    const toc = maskSpoilerChapterDensity(
      [
        { chapterIndex: 1, title: "第一章", wordCount: 3000, bubbleCount: 5 },
        { chapterIndex: 2, title: "第二章", wordCount: 3200, bubbleCount: 18 },
      ],
      {
        isEnrolled: true,
        spoilerLockEnabled: true,
        lastChapterIndex: 1,
        completedChapterIndices: [1],
      },
    );
    expect(toc).toEqual([
      {
        chapterIndex: 1,
        title: "第一章",
        wordCount: 3000,
        isCompleted: true,
        isLockedBySpoiler: false,
        bubbleDensityCount: 5,
      },
      {
        chapterIndex: 2,
        title: "第二章",
        wordCount: 3200,
        isCompleted: false,
        isLockedBySpoiler: true,
        bubbleDensityCount: null,
      },
    ]);
  });

  it("enforces the 5D capability matrix, askbox D55 target rule, book quote guard, and safe redirect", () => {
    expect(
      validateEventCapabilities({
        visibilityMode: "stage_anonymous",
        pairingMode: "faction_bp_battle",
        credentialMode: "versioned_traits",
        readingMode: "standard",
        interactionMode: "match_approval_vote",
        ruleSnapshotKind: "bp_tag_pool",
      }).ok,
    ).toBe(true);

    expect(
      validateEventCapabilities({
        visibilityMode: "public_signed",
        pairingMode: "faction_bp_battle",
        credentialMode: "versioned_traits",
        readingMode: "standard",
        interactionMode: "match_approval_vote",
        ruleSnapshotKind: "bp_tag_pool",
      }).ok,
    ).toBe(false);

    expect(
      submitAskboxQuestionInputSchema.safeParse({
        scopeType: "event_talk",
        targetEventSlug: "ps-10-r1",
        targetWorkSlug: "w26-7k3m-rain",
        targetAuthorSlug: "leaked-author",
        senderAuthorSlug: null,
        isAnonymous: true,
        questionText: "请问构思来源？",
      }).success,
    ).toBe(false);

    expect(
      castMatchVoteInputSchema.safeParse({
        eventSlug: "winter-2026-r1",
        workSlug: "w26-7k3m-rain",
        action: "toggle",
      }).success,
    ).toBe(false);

    expect(
      upsertReadingEssayInputSchema.safeParse({
        bookSlug: "invisible-cities",
        authorSlug: "wood-ink",
        title: "读后长评",
        contentDocJson: "{}",
        contentHtml: "<p>正文</p>",
        quotedOriginalWordsCount: 1001,
        hasSpoilerWarning: false,
        maxSpoilerChapterIndex: null,
        visibility: "public",
      }).success,
    ).toBe(false);

    expect(
      createSalonPostInputSchema.safeParse({
        authorSlug: "wood-ink",
        prefixTag: "摘句",
        title: null,
        bodyMarkdown: "摘句内容",
        visibility: "public",
        quoteSource: {
          targetType: "book_chapter",
          slug: "invisible-cities",
          chapterIndex: 2,
          quoteText: "受版权隔离保护的章节句子",
        },
      }).success,
    ).toBe(false);

    expect(normalizeSafeNextPath("//evil.example.com")).toBe("/home");
    expect(normalizeSafeNextPath("/\\evil.example.com")).toBe("/home");
    expect(normalizeSafeNextPath("/desk/editor")).toBe("/desk/editor");
  });
});

describe("Phase 0b · Root layout, robots.ts, and sitemap.ts SEO & theme baselines", () => {
  it("locks RootLayout default robots to noindex/nofollow and syncs THEME_INIT_SCRIPT with CSP finalizer", async () => {
    const layoutSource = await readFile(
      fileURLToPath(new URL("../apps/web/src/app/layout.tsx", import.meta.url)),
      "utf8",
    );
    expect(layoutSource).toContain("robots: { index: false, follow: false }");
    expect(layoutSource).toContain("THEME_INIT_SCRIPT");
    expect(layoutSource).not.toContain('data-theme="light"');
    expect(THEME_INIT_SCRIPT).toContain("ps-theme");

    const cspModulePath = "../apps/web/scripts/phase0-csp.mjs";
    const cspScript = (await import(/* @vite-ignore */ cspModulePath)) as {
      THEME_INIT_SCRIPT: string;
    };
    expect(cspScript.THEME_INIT_SCRIPT).toBe(THEME_INIT_SCRIPT);
  });

  it("blocks all 7 mandated AI training crawlers in robots.ts and emits the 5 whitelisted sitemap routes", async () => {
    const robotConfig = robots();
    expect(AI_TRAINING_USER_AGENTS).toEqual([
      "GPTBot",
      "CCBot",
      "ClaudeBot",
      "Google-Extended",
      "Bytespider",
      "Amazonbot",
      "Meta-ExternalAgent",
    ]);
    const rules = Array.isArray(robotConfig.rules) ? robotConfig.rules : [robotConfig.rules];
    const aiRule = rules.find((r) => Array.isArray(r.userAgent) && r.userAgent.includes("GPTBot"));
    expect(aiRule?.disallow).toBe("/");

    const sitemapShell = await readFile(
      fileURLToPath(new URL("../apps/web/src/app/sitemap.ts", import.meta.url)),
      "utf8",
    );
    expect(sitemapShell).toContain("@/server/seo/sitemap");
    expect(sitemapShell.trim().split("\n").length).toBeLessThanOrEqual(10);

    const entries = await getSitemapEntries();
    expect(entries.map((e) => new URL(e.url).pathname)).toEqual([
      "/",
      "/home",
      "/about",
      "/powlshaw",
      "/events",
    ]);
  });
});
