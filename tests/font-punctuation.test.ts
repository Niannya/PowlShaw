import { Buffer } from "node:buffer";
import { describe, expect, it } from "vitest";
import { subsetFont } from "../tools/asset-pipeline/src/font-subsetter.ts";

// The original synthetic TrueType fixture contains a DFLT/liga rule for
// U+2014 U+2014 -> U+2E3A. Independent test inputs mutate one table at a time.
const sourceFixture = Buffer.from(
  "AAEAAAALAIAAAwAwR1NVQrEPtAsAAAC8AAAAUE9TLzJZD1hZAAABDAAAAE5jbWFwtAQYiQAAAVwAAAEUZ2x5ZjBGWo4A" +
    "AAJwAAAC6GhlYWRgo0M9AAAFWAAAADZoaGVhBLICeAAABZAAAAAkaG10eEioAAAAAAW0AAAAfGxvY2ELQAwAAAAGMAAA" +
    "AEBtYXhwACEABAAABnAAAAAgbmFtZQ8WJj0AAAaQAAAA2nBvc3QAAwAAAAAHbAAAACAAAQAAAAoAHgAsAAFERkxUAAgA" +
    "BAAAAAD//wABAAAAAWxpZ2EACAAAAAEAAAABAAQABAAAAAEACAABABIAAQAIAAEABAALAAIABAABAAEABAAAAlgBkAAF" +
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABURVNUAEAAQf8fAyD/OAAAAyAA" +
    "yAAAAAAAAQADAAEAAAAMAAQBCAAAAD4AIAAEAB4AQQBCALcgFCAVIBggGSAcIB0gJi46MAEwAjAKMAswDDANMA4wDzAQ" +
    "MBFmyXg0/wH/CP8J/wz/Gv8b/x///wAAAEEAQgC3IBQgFSAYIBkgHCAdICYuOjABMAIwCjALMAwwDTAOMA8wEDARZsl4" +
    "NP8B/wj/Cf8M/xr/G/8f////wP/A/0zf8N/w3+7f7t/s3+zf5NHR0AvQC9AE0ATQBNAE0ATQBNAE0ASZTYfjARcBEQER" +
    "AQ8BAgECAP8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" +
    "AAAAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEB" +
    "kP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAx" +
    "IQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAAC" +
    "AAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZAC" +
    "WAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAA" +
    "AZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEA" +
    "AAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgA" +
    "AAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84" +
    "AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEB" +
    "kP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAx" +
    "IQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAAAAZACWAACAAAxIQEBkP84AlgAAAEAAAABAADwgjFh" +
    "Xw889QAAA+gAAAAAAAAAAAAAAAAAAAAAAAAAAAGQAlgAAAAIAAIAAAAAAAAAAQAAAyD/OAAAAlgAAADIAZAAAQAAAAAA" +
    "AAAAAAAAAAAAAB8CWAAAAlgAAAJYAAACWAAAAlgAAAJYAAACWAAAAlgAAAJYAAACWAAAAlgAAAJYAAACWAAAAlgAAAJY" +
    "AAACWAAAAlgAAAJYAAACWAAAAlgAAAJYAAACWAAAAlgAAAJYAAACWAAAAlgAAAJYAAACWAAAAlgAAAJYAAACWAAAAAAA" +
    "DAAYACQAMAA8AEgAVABgAGwAeACEAJAAnACoALQAwADMANgA5ADwAPwBCAEUASABLAE4AUQBUAFcAWgBdAABAAAAHwAD" +
    "AAEAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAABgBOAAMAAQQJAAEADgAAAAMAAQQJAAIADgAOAAMAAQQJAAMAHgAcAAMA" +
    "AQQJAAQAHgA6AAMAAQQJAAUAFgBYAAMAAQQJAAYAHgBuAEYAaQB4AHQAdQByAGUAUgBlAGcAdQBsAGEAcgBGAGkAeAB0" +
    "AHUAcgBlACAAUgBlAGcAdQBsAGEAcgBGAGkAeAB0AHUAcgBlACAAUgBlAGcAdQBsAGEAcgBWAGUAcgBzAGkAbwBuACAA" +
    "MQAuADAARgBpAHgAdAB1AHIAZQAtAFIAZQBnAHUAbABhAHIAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
  "base64",
);

function tableOffset(font: Buffer, tag: string): number {
  for (let index = 0; index < font.readUInt16BE(4); index += 1) {
    const record = 12 + 16 * index;
    if (font.toString("ascii", record, record + 4) === tag) {
      return font.readUInt32BE(record + 8);
    }
  }
  throw new Error(`Fixture missing ${tag} table`);
}

function buildPunctuation(source: Uint8Array) {
  return subsetFont({ source, family: "Fixture", subsets: [], ogText: "A" });
}

describe("CJK punctuation subsetting", () => {
  it("retains U+2E3A when the font contains the required dash ligature", async () => {
    const result = await buildPunctuation(sourceFixture);
    expect(result.punctuation.unicodeRange).toMatch(/U\+2E3A\b/i);
  });

  it("rejects a punctuation font with no U+2E3A character mapping", async () => {
    const source = Buffer.from(sourceFixture);
    const format4 = tableOffset(source, "cmap") + 12;
    const segmentCount = source.readUInt16BE(format4 + 6) / 2;
    const endCodes = format4 + 14;
    const deltas = endCodes + 4 * segmentCount + 2;
    for (let index = 0; index < segmentCount; index += 1) {
      if (source.readUInt16BE(endCodes + 2 * index) === 0x2e3a) {
        // The segment still maps just U+2E3A, but the delta now resolves to .notdef.
        source.writeUInt16BE(-0x2e3a & 0xffff, deltas + 2 * index);
      }
    }
    await expect(buildPunctuation(source)).rejects.toThrow(/U\+2E3A/);
  });

  it("rejects a GSUB table that substitutes the wrong glyph for the doubled dash", async () => {
    const source = Buffer.from(sourceFixture);
    const ligatureGlyph = tableOffset(source, "GSUB") + 68;
    expect(source.readUInt16BE(ligatureGlyph)).toBe(11);
    source.writeUInt16BE(5, ligatureGlyph); // U+2015 rather than U+2E3A.
    await expect(buildPunctuation(source)).rejects.toThrow(/GSUB.*ligature/i);
  });
});
