/**
 * Deterministic vertical CJK glyph layout engine for Canvas 2D postcard PNG export
 * (`/wander` Empty Room, `09 §3 R1`, `D74`, `D75`).
 *
 * Native Canvas 2D lacks `writing-mode: vertical-rl`, so vertical text blocks MUST be laid out
 * character-by-character from top-to-bottom, right-to-left columns with explicit Unicode vertical
 * presentation-form substitution, 90° rotation for dashes/ellipses, and top-right quadrant offsets
 * for full-width CJK stops (`。`, `，`, `、`).
 */

/**
 * Full-width and ASCII paired brackets/quotes/colons mapped to Unicode Vertical Presentation Forms
 * present in `Noto Serif SC`, `GenRyuMin`, and `LXGW WenKai Screen`.
 */
export const CJK_VERTICAL_CHAR_MAP: Readonly<Record<string, string>> = Object.freeze({
  "「": "﹁",
  "」": "﹂",
  "『": "﹃",
  "』": "﹄",
  "（": "︵",
  "）": "︶",
  "(": "︵",
  ")": "︶",
  "《": "︽",
  "》": "︾",
  "〈": "︿",
  "〉": "﹀",
  "【": "︻",
  "】": "︼",
  "〔": "︹",
  "〕": "︺",
  "〖": "︗",
  "〗": "︘",
  "[": "﹇",
  "]": "﹈",
  "{": "︷",
  "}": "︸",
  "“": "﹁",
  "”": "﹂",
  "‘": "﹃",
  "’": "﹄",
  "：": "︰",
  "；": "︔",
});

/** Punctuation glyphs that stay upright in Unicode but must rotate +90° in Canvas 2D vertical columns. */
export const CJK_VERTICAL_ROTATE_90_CHARS: ReadonlySet<string> = new Set([
  "—",
  "–",
  "…",
  "⋯",
  "─",
  "～",
  "~",
  "━",
]);

/** Full-width stops positioned at bottom-left in horizontal metrics that shift upper-right in vertical mode. */
export const CJK_VERTICAL_TOP_RIGHT_STOPS: ReadonlySet<string> = new Set(["。", "，", "、"]);

export interface VerticalCjkGlyphTransform {
  readonly sourceChar: string;
  readonly displayChar: string;
  /** Degrees clockwise around the glyph cell center (`0` or `90`). */
  readonly rotateDeg: 0 | 90;
  /** Fractional offset in multiples of `fontSize` along X (`0` or `+0.55`). */
  readonly offsetXRatio: number;
  /** Fractional offset in multiples of `fontSize` along Y (`0` or `-0.52`). */
  readonly offsetYRatio: number;
}

export function resolveVerticalCjkGlyph(char: string): VerticalCjkGlyphTransform {
  const mapped = CJK_VERTICAL_CHAR_MAP[char];
  if (mapped !== undefined) {
    return {
      sourceChar: char,
      displayChar: mapped,
      rotateDeg: 0,
      offsetXRatio: 0,
      offsetYRatio: 0,
    };
  }
  if (CJK_VERTICAL_ROTATE_90_CHARS.has(char)) {
    return {
      sourceChar: char,
      displayChar: char,
      rotateDeg: 90,
      offsetXRatio: 0,
      offsetYRatio: 0,
    };
  }
  if (CJK_VERTICAL_TOP_RIGHT_STOPS.has(char)) {
    return {
      sourceChar: char,
      displayChar: char,
      rotateDeg: 0,
      offsetXRatio: 0.55,
      offsetYRatio: -0.52,
    };
  }
  return {
    sourceChar: char,
    displayChar: char,
    rotateDeg: 0,
    offsetXRatio: 0,
    offsetYRatio: 0,
  };
}

export interface VerticalCjkLayoutOptions {
  readonly fontSize: number;
  /** Vertical step between consecutive glyphs in a column (defaults to `fontSize * 1.15`). */
  readonly charStep?: number | undefined;
  /** Horizontal step between consecutive columns right-to-left (defaults to `fontSize * 1.65`). */
  readonly columnStep?: number | undefined;
  /** Soft wrap limit per vertical column (`>= 1`; defaults to `16`). */
  readonly maxCharsPerColumn?: number | undefined;
}

export interface VerticalCjkPlacedGlyph extends VerticalCjkGlyphTransform {
  /** Zero-based visual column index from right to left (`0` is the rightmost column). */
  readonly column: number;
  /** Zero-based row index from top to bottom within the column. */
  readonly row: number;
  /** Center X coordinate of the glyph cell within the returned bounding box `[0, width]`. */
  readonly x: number;
  /** Center Y coordinate of the glyph cell within the returned bounding box `[0, height]`. */
  readonly y: number;
  /** Pre-multiplied X nudge in px (`offsetXRatio * fontSize`). */
  readonly offsetX: number;
  /** Pre-multiplied Y nudge in px (`offsetYRatio * fontSize`). */
  readonly offsetY: number;
}

export interface VerticalCjkLayoutResult {
  readonly glyphs: readonly VerticalCjkPlacedGlyph[];
  readonly columnCount: number;
  readonly maxRows: number;
  readonly width: number;
  readonly height: number;
}

/**
 * Lays out UTF-8 text (including surrogate-pair CJK Extension characters and explicit `\n` breaks)
 * into deterministic right-to-left vertical columns for Canvas 2D rendering.
 */
export function layoutVerticalCjkText(
  rawText: string,
  options: VerticalCjkLayoutOptions,
): VerticalCjkLayoutResult {
  const { fontSize } = options;
  if (!Number.isFinite(fontSize) || fontSize <= 0) {
    throw new RangeError("fontSize must be a positive finite number");
  }
  const charStep = options.charStep ?? fontSize * 1.15;
  const columnStep = options.columnStep ?? fontSize * 1.65;
  const maxCharsPerColumn = options.maxCharsPerColumn ?? 16;

  if (!Number.isFinite(charStep) || charStep <= 0) {
    throw new RangeError("charStep must be a positive finite number");
  }
  if (!Number.isFinite(columnStep) || columnStep <= 0) {
    throw new RangeError("columnStep must be a positive finite number");
  }
  if (!Number.isInteger(maxCharsPerColumn) || maxCharsPerColumn < 1) {
    throw new RangeError("maxCharsPerColumn must be a positive integer");
  }

  const normalized = rawText.replace(/\r\n?/g, "\n");
  if (normalized.length === 0) {
    return { glyphs: [], columnCount: 0, maxRows: 0, width: 0, height: 0 };
  }

  const columns: string[][] = [];
  for (const line of normalized.split("\n")) {
    const chars = Array.from(line);
    if (chars.length === 0) {
      columns.push([]);
      continue;
    }
    for (let offset = 0; offset < chars.length; offset += maxCharsPerColumn) {
      columns.push(chars.slice(offset, offset + maxCharsPerColumn));
    }
  }

  const columnCount = columns.length;
  const maxRows = columns.reduce((max, col) => Math.max(max, col.length), 0);
  const width = columnCount === 0 ? 0 : (columnCount - 1) * columnStep + fontSize;
  const height = maxRows === 0 ? 0 : (maxRows - 1) * charStep + fontSize;

  const glyphs: VerticalCjkPlacedGlyph[] = [];
  for (let colIdx = 0; colIdx < columnCount; colIdx += 1) {
    const columnChars = columns[colIdx]!;
    // Right-to-left column placement: column 0 is rightmost.
    const x = (columnCount - 1 - colIdx) * columnStep + fontSize / 2;
    for (let rowIdx = 0; rowIdx < columnChars.length; rowIdx += 1) {
      const ch = columnChars[rowIdx]!;
      const transform = resolveVerticalCjkGlyph(ch);
      const y = rowIdx * charStep + fontSize / 2;
      glyphs.push({
        ...transform,
        column: colIdx,
        row: rowIdx,
        x,
        y,
        offsetX: transform.offsetXRatio * fontSize,
        offsetY: transform.offsetYRatio * fontSize,
      });
    }
  }

  return { glyphs, columnCount, maxRows, width, height };
}
