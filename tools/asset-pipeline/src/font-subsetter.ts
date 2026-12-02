import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import opentype from "opentype.js";
import subset from "subset-font";

const PUNCTUATION = "‘’“”—―⸺…·，。、；：？！《》「」『』（）【】";
const PUNCTUATION_LIMIT = 15_000;
const TRUETYPE_SIGNATURE = 0x00010000;

interface FontSubsetInput {
  source: Uint8Array;
  family: string;
  subsets: readonly { name: string; text: string }[];
  ogText: string;
  // OpenType/CFF sources need a separate TrueType source for the OG renderer.
  ogSource?: Uint8Array;
}

interface FontShard {
  fileName: string;
  bytes: Uint8Array;
  unicodeRange: string;
}

interface FontSubsetResult {
  subsets: FontShard[];
  og: { fileName: string; bytes: Uint8Array };
  coverage: { missingCodePoints: number[] };
  punctuation: FontShard;
}

function compareCodePoints(left: number, right: number): number {
  return left - right;
}

function selectText(text: string, font: opentype.Font, missing: Set<number>): number[] {
  const present = new Set<number>();
  for (const char of text) {
    const codePoint = char.codePointAt(0)!;
    if (font.charToGlyphIndex(char) > 0) present.add(codePoint);
    else missing.add(codePoint);
  }
  return [...present].sort(compareCodePoints);
}

function toText(codePoints: readonly number[]): string {
  return codePoints.map((codePoint) => String.fromCodePoint(codePoint)).join("");
}

function formatUnicodeRange(codePoints: readonly number[]): string {
  const ranges: string[] = [];
  const hex = (codePoint: number) => codePoint.toString(16).toUpperCase();
  for (let index = 0; index < codePoints.length; index++) {
    const start = codePoints[index]!;
    let end = start;
    while (codePoints[index + 1] === end + 1) {
      end++;
      index++;
    }
    ranges.push(start === end ? `U+${hex(start)}` : `U+${hex(start)}-${hex(end)}`);
  }
  return ranges.join(", ");
}

function fileSegment(value: string, fallback: string): string {
  return value.replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "") || fallback;
}

function parseFont(source: Uint8Array): opentype.Font {
  return opentype.parse(Uint8Array.from(source).buffer);
}

function requireTrueType(source: Buffer): void {
  if (source.byteLength < 12 || source.readUInt32BE(0) !== TRUETYPE_SIGNATURE) {
    throw new Error(
      "The OG font needs a TrueType source; provide ogSource for OpenType/CFF inputs.",
    );
  }
}

function ogVariationAxes(font: opentype.Font): Record<string, number> | undefined {
  const table = font.tables.fvar as { axes: { tag: string; defaultValue: number }[] } | undefined;
  if (!table) return undefined;
  // The OG image renderer gets a static face at the source font's default axis values.
  return Object.fromEntries(table.axes.map(({ tag, defaultValue }) => [tag, defaultValue]));
}

// Parsed GSUB fields used for direct and extension ligature lookups.
interface LigatureSubtable {
  coverage:
    | { format: 1; glyphs: number[] }
    | { format: 2; ranges: { start: number; end: number; index: number }[] };
  ligatureSets: { ligGlyph: number; components: number[] }[][];
}

interface DashGsub {
  scripts: {
    tag: string;
    script: {
      defaultLangSys?: GsubLanguage;
      langSysRecords: { tag: string; langSys: GsubLanguage }[];
    };
  }[];
  features: { tag: string; feature: { lookupListIndexes: number[] } }[];
  lookups: { lookupType: number; subtables: unknown[] }[];
}

interface GsubLanguage {
  reqFeatureIndex: number;
  featureIndexes: number[];
}

function hasDashLigature(subtable: LigatureSubtable, dash: number, doubledDash: number): boolean {
  const { coverage } = subtable;
  let index: number;
  if (coverage.format === 1) {
    index = coverage.glyphs.indexOf(dash);
  } else {
    const range = coverage.ranges.find(({ start, end }) => dash >= start && dash <= end);
    index = range ? range.index + dash - range.start : -1;
  }
  return (
    subtable.ligatureSets[index]?.some(
      ({ ligGlyph, components }) =>
        components.length === 1 && components[0] === dash && ligGlyph === doubledDash,
    ) ?? false
  );
}

function requireDashLigature(font: opentype.Font): void {
  const dash = font.charToGlyphIndex("—");
  const doubledDash = font.charToGlyphIndex("⸺");
  if (!(doubledDash > 0)) {
    throw new Error("The CJK punctuation font must map U+2E3A.");
  }
  const gsub = font.tables.gsub as DashGsub | undefined;
  if (gsub && dash > 0) {
    const shapingFeatures = new Set(["ccmp", "liga", "clig", "rlig"]);
    for (const { tag, script } of gsub.scripts) {
      if (tag !== "DFLT" && tag !== "hani" && tag !== "latn") continue;
      const languages = [
        script.defaultLangSys,
        ...script.langSysRecords
          .filter(({ tag }) => /^ZH[HSPT]/.test(tag))
          .map(({ langSys }) => langSys),
      ];
      for (const lang of languages) {
        if (!lang) continue;
        for (const featureIndex of [lang.reqFeatureIndex, ...lang.featureIndexes]) {
          const feature = gsub.features[featureIndex];
          if (
            !feature ||
            (featureIndex !== lang.reqFeatureIndex && !shapingFeatures.has(feature.tag))
          ) {
            continue;
          }
          for (const lookupIndex of feature.feature.lookupListIndexes) {
            const lookup = gsub.lookups[lookupIndex];
            if (lookup?.lookupType === 4) {
              if (
                lookup.subtables.some((table) =>
                  hasDashLigature(table as LigatureSubtable, dash, doubledDash),
                )
              ) {
                return;
              }
            } else if (lookup?.lookupType === 7) {
              for (const table of lookup.subtables) {
                const { lookupType, extension } = table as {
                  lookupType: number;
                  extension: LigatureSubtable;
                };
                if (lookupType === 4 && hasDashLigature(extension, dash, doubledDash)) return;
              }
            }
          }
        }
      }
    }
  }
  throw new Error("The CJK punctuation font needs a GSUB ligature for U+2014 U+2014 to U+2E3A.");
}

async function createShard(
  source: Buffer,
  stem: string,
  codePoints: readonly number[],
): Promise<FontShard> {
  // Keep HarfBuzz's layout-feature and glyph-closure defaults so retained glyphs keep
  // their OpenType shaping, including GSUB ligatures such as the doubled em dash.
  const bytes = await subset(source, toText(codePoints), { targetFormat: "woff2" });
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
  return { fileName: `${stem}.${hash}.woff2`, bytes, unicodeRange: formatUnicodeRange(codePoints) };
}

export async function subsetFont(input: FontSubsetInput): Promise<FontSubsetResult> {
  const source = Buffer.from(input.source);
  const ogSource = input.ogSource === undefined ? source : Buffer.from(input.ogSource);
  requireTrueType(ogSource);
  const font = parseFont(source);
  const ogFont = ogSource === source ? font : parseFont(ogSource);
  const missing = new Set<number>();
  const family = fileSegment(input.family, "font");
  const punctuationCodePoints = selectText(PUNCTUATION, font, missing);
  if (!punctuationCodePoints.includes(0x2e3a)) {
    throw new Error("The source font must map U+2E3A for the CJK punctuation subset.");
  }

  const punctuation = await createShard(source, `PS-CJK-Punct-${family}`, punctuationCodePoints);
  if (punctuation.bytes.byteLength >= PUNCTUATION_LIMIT) {
    throw new Error(`CJK punctuation subset must be smaller than ${PUNCTUATION_LIMIT} bytes.`);
  }
  // Inspect the emitted WOFF2, not just the input: subsetting may remap glyph IDs
  // or prune layout rules. Re-subsetting the same repertoire to SFNT cannot restore either.
  const inspection = await subset(Buffer.from(punctuation.bytes), toText(punctuationCodePoints), {
    targetFormat: "sfnt",
  });
  requireDashLigature(parseFont(inspection));

  const subsets: FontShard[] = [];
  for (const { name, text } of input.subsets) {
    const codePoints = selectText(text, font, missing);
    if (codePoints.length > 0) {
      subsets.push(
        await createShard(source, `${family}-${fileSegment(name, "subset")}`, codePoints),
      );
    }
  }
  subsets.push(punctuation);

  const variationAxes = ogVariationAxes(ogFont);
  const ogBytes = await subset(ogSource, toText(selectText(input.ogText, ogFont, missing)), {
    targetFormat: "sfnt",
    ...(variationAxes === undefined ? {} : { variationAxes }),
  });
  requireTrueType(ogBytes);

  return {
    subsets,
    og: { fileName: "og-display-subset.ttf", bytes: ogBytes },
    coverage: { missingCodePoints: [...missing].sort(compareCodePoints) },
    punctuation,
  };
}
