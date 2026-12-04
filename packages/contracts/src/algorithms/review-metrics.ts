/**
 * Review metrics and silk-canvas excerpt helpers (`06 §3.1`, `06 §4 R1`, `10 §1`).
 * Calibrated from 50 real historical review workbooks (4,697 reviews: P25=48, median=109, P75=206, P90=320).
 */

export const LONG_REVIEW_MIN_WORDS = 240 as const;
export const LONG_REVIEW_TOP_PERCENTILE = 0.25 as const;
export const REVIEWS_SHORT_VERTICAL_MAX_CHARS = 36 as const;
export const REVIEW_EXCERPT_MIN_CHARS = 60 as const;
export const REVIEW_EXCERPT_MAX_CHARS = 85 as const;
export const REVIEW_EXCERPT_FALLBACK_CHARS = 75 as const;

const SENTENCE_END_PUNCTUATION = new Set(["。", "！", "？", "；", "…", "」"]);
const CLOSING_QUOTES = new Set(["」", "』", "”"]);

/**
 * Computes the dynamic top-25% word-count threshold for a round of valid reviews.
 * Returns `null` when fewer than 4 positive-length reviews exist in the round so tiny rounds
 * do not spuriously promote trivial short notes solely via percentile.
 */
export function computeRoundTopQuartileWordThreshold(
  roundWordCounts: readonly number[],
): number | null {
  const valid = roundWordCounts
    .filter((count) => Number.isFinite(count) && count > 0)
    .sort((a, b) => b - a);
  if (valid.length < 4) return null;
  const topCount = Math.max(1, Math.ceil(valid.length * LONG_REVIEW_TOP_PERCENTILE));
  return valid[topCount - 1] ?? null;
}

/**
 * Determines whether a review qualifies as a heavy/long review (`is_long_review = 1`):
 * net word count `>= 240`, OR within the top 25% of the round's valid reviews (`06 §4 R1`).
 */
export function isLongReviewWordCount(
  netWordCount: number,
  roundWordCounts?: readonly number[],
): boolean {
  if (!Number.isFinite(netWordCount) || netWordCount <= 0) return false;
  if (netWordCount >= LONG_REVIEW_MIN_WORDS) return true;
  if (!roundWordCounts || roundWordCounts.length === 0) return false;
  const threshold = computeRoundTopQuartileWordThreshold(roundWordCounts);
  return threshold !== null && netWordCount >= threshold;
}

/**
 * Extracts a 60–85 character core excerpt for heavy reviews on the 2D silk canvas (`06 §3.1`, `D74`).
 * Finds the nearest sentence-ending punctuation (`。！？；…」`) in code-point range `[60, 85]`
 * (preserving paired Chinese ellipsis `……` and trailing closing quotes `」`/`』`/`”`);
 * if none exists in that window, truncates cleanly at 75 characters with `……`.
 */
export function extractReviewExcerpt(plainText: string): string {
  const normalized = plainText.replace(/\s+/g, " ").trim();
  const chars = Array.from(normalized);
  if (chars.length <= REVIEW_EXCERPT_MAX_CHARS) {
    return normalized;
  }

  for (let index = REVIEW_EXCERPT_MIN_CHARS - 1; index < REVIEW_EXCERPT_MAX_CHARS; index += 1) {
    const ch = chars[index];
    if (!ch || !SENTENCE_END_PUNCTUATION.has(ch)) continue;

    let end = index + 1;
    // Keep paired Chinese ellipsis `……` intact when it fits within the 85-char cap.
    if (ch === "…" && chars[end] === "…" && end < REVIEW_EXCERPT_MAX_CHARS) {
      end += 1;
    }
    // Keep an immediately following closing quotation mark (`」`, `』`, `”`) attached if within cap.
    const trailing = chars[end];
    if (trailing && CLOSING_QUOTES.has(trailing) && end < REVIEW_EXCERPT_MAX_CHARS) {
      end += 1;
    }
    return chars.slice(0, end).join("");
  }

  return `${chars.slice(0, REVIEW_EXCERPT_FALLBACK_CHARS).join("").trimEnd()}……`;
}

/**
 * Checks whether a short review qualifies for optional vertical layout on the 2D silk canvas (`06 §3.1`).
 */
export function canRenderVerticalShortReview(plainText: string): boolean {
  const count = Array.from(plainText.replace(/\s+/g, " ").trim()).length;
  return count > 0 && count <= REVIEWS_SHORT_VERTICAL_MAX_CHARS;
}
