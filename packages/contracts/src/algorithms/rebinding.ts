import { CHAPTER_NOTE_PARAGRAPH_INDEX } from "../constants.ts";
import { extractVisibleText } from "./word-count.ts";

export interface TextAnchor {
  readonly paragraphIndex: number;
  readonly start: number;
  readonly end: number;
  readonly exact: string;
  readonly prefix?: string;
  readonly suffix?: string;
}

type Location = { paragraphIndex: number; start: number; end: number };
export type TextAnchorResult =
  | (Location & { status: "exact" | "context" | "fuzzy" })
  | { status: "chapter_note" }
  | { status: "orphaned" | "ambiguous_orphaned" | "removed" }
  | { status: "snapshot"; exact: string };

export function isChapterNoteAnchor(
  anchor: Pick<TextAnchor, "paragraphIndex" | "start" | "end" | "exact">,
): boolean {
  return (
    anchor.paragraphIndex === CHAPTER_NOTE_PARAGRAPH_INDEX &&
    anchor.start === 0 &&
    anchor.end === 0 &&
    anchor.exact.trim() === ""
  );
}

type Candidate = Location & { score: number };

function collapseWhitespace(text: string): string {
  return text.replace(/\s+/gu, " ");
}

function* occurrences(
  paragraphs: readonly string[],
  quote: string,
  from = 0,
  until = paragraphs.length,
): Generator<Location> {
  for (let paragraphIndex = from; paragraphIndex < until; paragraphIndex++) {
    const paragraph = paragraphs[paragraphIndex]!;
    for (
      let start = paragraph.indexOf(quote);
      start >= 0;
      start = paragraph.indexOf(quote, start + 1)
    ) {
      yield { paragraphIndex, start, end: start + quote.length };
    }
  }
}

function contextMatches(
  text: string,
  { start, end }: Location,
  prefix: string,
  suffix: string,
): number {
  // Compare outward from the quote; a distant match separated by different words is not context.
  let before = 0;
  while (
    before < prefix.length &&
    before < start &&
    text[start - before - 1] === prefix[prefix.length - before - 1]
  )
    before++;
  let after = 0;
  while (after < suffix.length && end + after < text.length && text[end + after] === suffix[after])
    after++;
  return prefix.length || suffix.length ? (before + after) / (prefix.length + suffix.length) : 0;
}

function closeness(paragraphIndex: number, originalIndex: number): number {
  return 1 / (1 + Math.abs(paragraphIndex - originalIndex));
}

function select(
  candidates: Iterable<Candidate>,
  status: "exact" | "context" | "fuzzy",
): TextAnchorResult {
  let best: Candidate | undefined;
  let ambiguous = false;
  for (const candidate of candidates) {
    if (!best || candidate.score > best.score + 1e-9) {
      best = candidate;
      ambiguous = false;
    } else if (Math.abs(candidate.score - best.score) <= 1e-9) {
      ambiguous = true;
    }
  }
  if (ambiguous) return { status: "ambiguous_orphaned" };
  if (!best) return { status: "orphaned" };
  const { paragraphIndex, start, end } = best;
  return { status, paragraphIndex, start, end };
}

function reviewCitation(
  paragraphs: readonly string[],
  anchor: TextAnchor,
  exact: string,
  prefix: string,
  suffix: string,
): TextAnchorResult {
  const snapshot = { status: "snapshot", exact: anchor.exact } as const;
  if (!exact.trim()) return snapshot;

  const full = prefix + exact + suffix;
  const primary = paragraphs[anchor.paragraphIndex];
  if (primary !== undefined) {
    const fullStart = primary.indexOf(full);
    if (fullStart !== -1 && primary.indexOf(full, fullStart + 1) === -1) {
      const start = fullStart + prefix.length;
      return {
        status: "exact",
        paragraphIndex: anchor.paragraphIndex,
        start,
        end: start + exact.length,
      };
    }
  }

  function* matches(): Generator<Candidate> {
    for (const loc of occurrences(paragraphs, exact)) {
      const paragraph = paragraphs[loc.paragraphIndex]!;
      const hasPrefix =
        prefix !== "" &&
        loc.start >= prefix.length &&
        paragraph.startsWith(prefix, loc.start - prefix.length);
      const hasSuffix = suffix !== "" && paragraph.startsWith(suffix, loc.end);
      const fullMatch = (!prefix || hasPrefix) && (!suffix || hasSuffix);
      if (fullMatch || hasPrefix || hasSuffix) yield { ...loc, score: fullMatch ? 2 : 1 };
    }
  }

  const result = select(matches(), "context");
  return result.status === "context" ? result : snapshot;
}

const MAX_FUZZY_DP_CELLS = 1_000_000;

function* fuzzyWindows(
  paragraph: string,
  paragraphIndex: number,
  quote: readonly string[],
  budget: { remaining: number },
): Generator<Candidate> {
  // Similarity is 1 − edits / max(quote length, window length). The 0.85 threshold
  // bounds both the possible window widths and the Levenshtein band to inspect.
  const length = quote.length;
  const minimum = Math.ceil((17 * length) / 20);
  if (paragraph.length < minimum) return;
  const characters = Array.from(paragraph);
  if (characters.length < minimum) return;
  const offsets = [0];
  for (const char of characters) offsets.push(offsets[offsets.length - 1]! + char.length);
  const maximum = Math.floor((20 * length) / 17);
  const maxEdits = Math.floor((3 * maximum) / 20);
  const outside = maxEdits + 1;
  let prior = new Uint32Array(length + 1);
  let next = new Uint32Array(length + 1);
  for (let start = 0; start + minimum <= characters.length; start++) {
    for (let col = 0; col <= maxEdits; col++) prior[col] = col;
    prior[maxEdits + 1] = outside;
    const maxWidth = Math.min(maximum, characters.length - start);
    for (let width = 1; width <= maxWidth; width++) {
      const low = Math.max(0, width - maxEdits);
      const high = Math.min(length, width + maxEdits);
      const firstColumn = Math.max(1, low);
      // Reserve the actual recurrence cells, not the full matrix or window count.
      budget.remaining -= high - firstColumn + 1;
      if (budget.remaining < 0) return;
      if (low > 0) next[low - 1] = outside;
      else next[0] = width;
      if (high < length) next[high + 1] = outside;
      let bestInRow = low === 0 ? width : outside;
      for (let col = firstColumn; col <= high; col++) {
        const value = Math.min(
          prior[col]! + 1,
          next[col - 1]! + 1,
          prior[col - 1]! + Number(quote[col - 1] !== characters[start + width - 1]),
        );
        next[col] = value;
        bestInRow = Math.min(bestInRow, value);
      }
      if (bestInRow > maxEdits) break;
      if (width >= minimum && high === length) {
        const edits = next[length]!;
        const denominator = Math.max(width, length);
        if (20 * edits <= 3 * denominator) {
          yield {
            paragraphIndex,
            start: offsets[start]!,
            end: offsets[start + width]!,
            score: 1 - edits / denominator,
          };
        }
      }
      [prior, next] = [next, prior];
    }
  }
}

/**
 * Rebind an anchor using normalized UTF-16 paragraph offsets. The default is the
 * 07 R1 bubble policy; review mode follows 06 R1's exact-context/snapshot policy.
 * In review mode, null paragraphs represent a removed source review.
 */
export function rebindTextAnchor(
  paragraphs: readonly string[] | null,
  anchor: TextAnchor,
  mode: "bubble" | "review" = "bubble",
): TextAnchorResult {
  if (paragraphs === null) return { status: mode === "review" ? "removed" : "orphaned" };
  if (mode === "bubble" && isChapterNoteAnchor(anchor)) {
    return { status: "chapter_note" };
  }
  const text = paragraphs.map((paragraph) =>
    collapseWhitespace(extractVisibleText(paragraph, "anchor")),
  );
  const exact = collapseWhitespace(anchor.exact);
  const prefix = collapseWhitespace(anchor.prefix ?? "");
  const suffix = collapseWhitespace(anchor.suffix ?? "");
  if (mode === "review") return reviewCitation(text, anchor, exact, prefix, suffix);
  if (!exact.trim()) return { status: "orphaned" };

  const { paragraphIndex, start, end } = anchor;
  if (
    Number.isInteger(start) &&
    start >= 0 &&
    end === start + exact.length &&
    text[paragraphIndex]?.slice(start, end) === exact
  ) {
    return { status: "exact", paragraphIndex, start, end };
  }

  const short = Array.from(exact.replace(/\s/gu, "")).length < 8;
  const rawMatches = occurrences(text, exact);
  const first = rawMatches.next();
  if (!first.done) {
    const firstLocation = first.value;
    const second = rawMatches.next();
    const strict = short || !second.done;
    if (!prefix && !suffix) {
      return strict ? { status: "ambiguous_orphaned" } : { status: "context", ...firstLocation };
    }

    function* locations(): Generator<Location> {
      yield firstLocation;
      if (!second.done) yield second.value;
      yield* rawMatches;
    }
    function* matches(): Generator<Candidate> {
      for (const loc of locations()) {
        const overlap = contextMatches(text[loc.paragraphIndex]!, loc, prefix, suffix);
        if (overlap >= (strict ? 0.8 : 0.7)) {
          yield { ...loc, score: overlap + 0.05 * closeness(loc.paragraphIndex, paragraphIndex) };
        }
      }
    }
    const result = select(matches(), "context");
    return strict && result.status === "orphaned" ? { status: "ambiguous_orphaned" } : result;
  }
  if (short || !Number.isSafeInteger(paragraphIndex)) return { status: "orphaned" };

  const budget = { remaining: MAX_FUZZY_DP_CELLS };
  function* nearby(): Generator<Candidate> {
    const points = Array.from(exact);
    for (
      let index = Math.max(0, paragraphIndex - 5);
      index <= Math.min(text.length - 1, paragraphIndex + 5);
      index++
    ) {
      const paragraph = text[index]!;
      for (const loc of fuzzyWindows(paragraph, index, points, budget)) {
        const overlap = contextMatches(paragraph, loc, prefix, suffix);
        yield {
          ...loc,
          score: loc.score + 0.05 * overlap + 0.01 * closeness(index, paragraphIndex),
        };
      }
      if (budget.remaining < 0) return;
    }
  }
  const result = select(nearby(), "fuzzy");
  // An incomplete search cannot establish a unique winner.
  return budget.remaining < 0 ? { status: "orphaned" } : result;
}
