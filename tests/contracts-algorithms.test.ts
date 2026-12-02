import { describe, expect, it } from "vitest";
import {
  computeSaddleStitchSheets,
  countNetWords,
  derangementBlindDraw,
  evaluateScoringExpr,
  rebindTextAnchor,
  ScoringExpressionError,
  shuffle,
} from "@powlshaw/contracts";

describe("countNetWords (05 R5)", () => {
  it("counts each CJK ideograph and each continuous ASCII alphanumeric word", () => {
    expect(countNetWords("破曉 𠀀，abc123 A 42! / B9")).toBe(7);
  });

  it("counts inline text but ignores markup, Ruby readings, notes, and nested folds", () => {
    expect(
      countNetWords(
        '<p title="not counted">破<em>曉</em><ruby>漢<rt>kan</rt></ruby> XP42</p>' +
          "<sidenote>排除此註 <fold>內嵌摺疊</fold></sidenote>" +
          "<fold><p>排除這段 afterword 123</p></fold><p>終</p>",
      ),
    ).toBe(5);
  });

  it("applies the same exclusions when traversing an editor AST", () => {
    expect(
      countNetWords({
        type: "doc",
        content: [
          { type: "paragraph", content: [{ type: "text", text: "開場 A1" }] },
          { type: "sidenote", content: [{ type: "text", text: "不計 C4" }] },
          { type: "fold", content: [{ type: "text", text: "不計 D5" }] },
          { type: "paragraph", content: [{ type: "text", text: "終" }] },
        ],
      }),
    ).toBe(4);
  });

  it.each(["", " \n\t，…—！", "<p></p><rt>不計 42</rt>"])(
    "returns zero for text with no counted content: %j",
    (text) => expect(countNetWords(text)).toBe(0),
  );
});

describe("rebindTextAnchor (07 R1)", () => {
  const exact = "春天的第一束晨光";

  it("trusts intact coordinates and measures offsets after removing decorations", () => {
    const paragraph =
      "<ruby>曉<rt>xiǎo</rt></ruby><sup>1</sup><span hidden>隱</span>" +
      '<span aria-hidden="true">隱</span><span style="display: none">隱</span>  	' +
      exact;
    expect(
      rebindTextAnchor([paragraph, exact], {
        paragraphIndex: 0,
        start: 2,
        end: 2 + exact.length,
        exact,
      }),
    ).toMatchObject({ status: "exact", paragraphIndex: 0, start: 2, end: 2 + exact.length });
  });

  it("uses neighboring quote context after paragraphs move", () => {
    const prefix = "正確前文";
    const suffix = "正確後文";
    expect(
      rebindTextAnchor(["此段已經改過", "別處前文" + exact + "別處後文", prefix + exact + suffix], {
        paragraphIndex: 0,
        start: 0,
        end: exact.length,
        exact,
        prefix,
        suffix,
      }),
    ).toMatchObject({
      status: "context",
      paragraphIndex: 2,
      start: prefix.length,
      end: prefix.length + exact.length,
    });
  });

  it("does not attach a short repeated quote at tied contextual scores", () => {
    expect(
      rebindTextAnchor(["前言書後記", "別處", "前言書後記"], {
        paragraphIndex: 1,
        start: 2,
        end: 3,
        exact: "書",
        prefix: "前言",
        suffix: "後記",
      }),
    ).toMatchObject({ status: "ambiguous_orphaned" });
  });

  it("does not use weak context to attach even the nearest repeated short quote", () => {
    expect(
      rebindTextAnchor(["已改稿", "甲乙書丙丁", "插入段落", "戊己書庚辛"], {
        paragraphIndex: 0,
        start: 2,
        end: 3,
        exact: "書",
        prefix: "前言",
        suffix: "後記",
      }),
    ).toMatchObject({ status: "ambiguous_orphaned" });
  });

  it("accepts one changed character exactly five paragraphs away", () => {
    const changed = "春天的第二束晨光";
    expect(
      rebindTextAnchor(["空", "空", "空", "空", "空", changed], {
        paragraphIndex: 0,
        start: 0,
        end: exact.length,
        exact,
      }),
    ).toMatchObject({ status: "fuzzy", paragraphIndex: 5, start: 0, end: changed.length });
  });

  it("leaves a deletion or fuzzy match six paragraphs away unbound", () => {
    const anchor = { paragraphIndex: 0, start: 0, end: exact.length, exact };
    expect(rebindTextAnchor(["已刪除"], anchor)).toMatchObject({ status: "orphaned" });
    expect(
      rebindTextAnchor(["空", "空", "空", "空", "空", "空", "春天的第二束晨光"], anchor),
    ).toMatchObject({ status: "orphaned" });
  });

  it("does not attach a nearby quote below the fuzzy similarity threshold", () => {
    expect(
      rebindTextAnchor(["夏天的第二束晨光"], {
        paragraphIndex: 0,
        start: 0,
        end: exact.length,
        exact,
      }),
    ).toMatchObject({ status: "orphaned" });
  });

  it.each([
    { length: 100_002, status: "fuzzy" },
    { length: 100_003, status: "fuzzy" },
    { length: 100_004, status: "orphaned" },
  ])("returns $status with two $length-character distractor paragraphs", ({ length, status }) => {
    // The early paragraph uses 30 DP cells; each distractor uses 5 per start (length − 6 starts).
    // The three inputs therefore need 999,990, 1,000,000 and 1,000,010 cells respectively.
    const changed = "春天的某一束晨光";
    const distractor = "空".repeat(length);
    expect(
      rebindTextAnchor([changed, distractor, distractor], {
        paragraphIndex: 0,
        start: 0,
        end: exact.length,
        exact,
      }),
    ).toEqual(
      status === "fuzzy"
        ? { status, paragraphIndex: 0, start: 0, end: changed.length }
        : { status },
    );
  });

  it("folds equal-scoring fuzzy windows even when they overlap", () => {
    expect(
      rebindTextAnchor(["baaaaaaab"], { paragraphIndex: 0, start: 0, end: 8, exact: "aaaaaaaa" }),
    ).toEqual({ status: "ambiguous_orphaned" });
  });

  it("still finds an exact match outside the fuzzy search range after long distractors", () => {
    const distractor = "空".repeat(100_003);
    expect(
      rebindTextAnchor([distractor, distractor, "空", "空", "空", "空", exact], {
        paragraphIndex: 0,
        start: 0,
        end: exact.length,
        exact,
      }),
    ).toEqual({ status: "context", paragraphIndex: 6, start: 0, end: exact.length });
  });

  it("considers later exact matches when the same quote appears repeatedly", () => {
    const earlier = `${exact}，${exact}，对`;
    const paragraph = earlier + exact + "尾";
    expect(
      rebindTextAnchor([paragraph], {
        paragraphIndex: 0,
        start: 1,
        end: exact.length + 1,
        exact,
        prefix: "对",
        suffix: "尾",
      }),
    ).toEqual({
      status: "context",
      paragraphIndex: 0,
      start: earlier.length,
      end: paragraph.length - 1,
    });
  });

  it("does not fuzzily attach short quotes even with one edit", () => {
    expect(
      rebindTextAnchor(["第一束春日明光"], {
        paragraphIndex: 0,
        start: 0,
        end: 7,
        exact: "第一束春日晨光",
      }),
    ).toMatchObject({ status: "orphaned" });
  });
});

describe("evaluateScoringExpr (05 R5)", () => {
  it("respects arithmetic precedence, left associativity, variables, and unary signs", () => {
    expect(evaluateScoringExpr("(base + 2) * 3 - 8 / 2 / 2 + -0.5", { base: 3 })).toBe(12.5);
  });

  it("supports the five permitted math functions without changing supplied variables", () => {
    const vars = Object.freeze({ base: 1.5 });
    expect(evaluateScoringExpr("max(2, min(9, ceil(base) + floor(1.9) + round(1.5)))", vars)).toBe(
      5,
    );
    expect(vars.base).toBe(1.5);
  });

  it("evaluates comparison and nested conditional branches", () => {
    const expr = "score >= 10 ? (score < 20 ? score + 1 : 20) : 0";
    expect(evaluateScoringExpr(expr, { score: 9 })).toBe(0);
    expect(evaluateScoringExpr(expr, { score: 10 })).toBe(11);
    expect(evaluateScoringExpr(expr, { score: 20 })).toBe(20);
  });

  it.each(["", "1 +", "1 2", "(1 + 2", "1 < 2 ? 3", "sqrt(4)", "unknown + 1", "floor()"])(
    "rejects malformed or out-of-grammar input with ScoringExpressionError: %j",
    (expr) => expect(() => evaluateScoringExpr(expr, {})).toThrow(ScoringExpressionError),
  );

  it("rejects expressions beyond the length limit before returning a score", () => {
    expect(() => evaluateScoringExpr("1 + ".repeat(10_000) + "1", {})).toThrow(
      ScoringExpressionError,
    );
  });
});

describe("computeSaddleStitchSheets (09 R2)", () => {
  it("produces page pairs in the specified alternating front/back order", () => {
    expect(computeSaddleStitchSheets(8)).toEqual([
      [8, 1],
      [2, 7],
      [6, 3],
      [4, 5],
    ]);
  });

  it("uses numbered blank positions for a partial final sheet", () => {
    expect(computeSaddleStitchSheets(1)).toEqual([
      [4, 1],
      [2, 3],
    ]);
    expect(
      computeSaddleStitchSheets(9)
        .flat()
        .sort((a, b) => a - b),
    ).toEqual(Array.from({ length: 12 }, (_, index) => index + 1));
    expect(computeSaddleStitchSheets(0)).toEqual([]);
  });

  it.each([-1, 1.25, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
    "rejects invalid page count %s",
    (count) => expect(() => computeSaddleStitchSheets(count)).toThrow(),
  );
});

describe("deterministic shuffle and blind draw (05 R4, 09 R1)", () => {
  const items = Object.freeze(["甲", "乙", "丙", "丁", "戊", "己"]);

  it("replays the same shuffle and preserves all items including duplicates", () => {
    const original = [...items, items[0]];
    const input = Object.freeze([...original]);
    const ordered = shuffle(input, "本輪抽籤");
    expect(ordered).toEqual(shuffle(input, "本輪抽籤"));
    expect([...ordered].sort()).toEqual([...original].sort());
    expect(input).toEqual(original);
    const layouts = new Set(Array.from({ length: 16 }, (_, seed) => shuffle(items, seed).join("")));
    expect(layouts.size).toBeGreaterThan(1);
    expect(shuffle([], 0)).toEqual([]);
    expect(shuffle(["甲"], 0)).toEqual(["甲"]);
  });

  it("assigns each participant exactly one other participant across fixed seeds", () => {
    const expectedSet = [...items].sort();
    for (const seed of [0, 1, 42, "本輪抽籤", "下輪抽籤"]) {
      const drawn = derangementBlindDraw(items, seed);
      expect(drawn).toEqual(derangementBlindDraw(items, seed));
      expect([...drawn].sort()).toEqual(expectedSet);
      expect(drawn.every((target, index) => target !== items[index])).toBe(true);
    }
    expect(derangementBlindDraw(["甲", "乙"], 0)).toEqual(["乙", "甲"]);
    expect(derangementBlindDraw([], 0)).toEqual([]);
  });

  it("rejects impossible or ambiguous participant lists", () => {
    expect(() => derangementBlindDraw(["甲"], 0)).toThrow();
    expect(() => derangementBlindDraw(["甲", "甲", "乙"], 0)).toThrow();
  });
});
