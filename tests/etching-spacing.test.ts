import { describe, expect, it } from "vitest";
import { vectorizeEtching } from "@powlshaw/asset-pipeline";

const crop = { left: 0, top: 0, width: 128, height: 110 };

const rect = (x: number, y: number, width: number, height: number) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="black"/>`;

function vectorize(ink: string) {
  return vectorizeEtching({
    name: "spacing-regression",
    crop,
    source: Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="110">
        <rect width="128" height="110" fill="white"/>${ink}
      </svg>`,
    ),
  });
}

describe("etching Euclidean spacing", () => {
  it.each([31, 0])(
    "rejects adjacent corners without overlapping row or column projections (x=%i)",
    async (x) => {
      // 98 px of trimmed ink height. The two closest corners are √(1² + 1²) px apart.
      await expect(
        vectorize(rect(10, 4, 20, 40) + rect(x, 45, x === 0 ? 9 : 20, 57)),
      ).rejects.toThrow(/gap .* below 1\.5px/);
    },
  );

  it("reports the Euclidean distance for distinct corners outside the cutoff", async () => {
    const { metrics } = await vectorize(rect(10, 4, 20, 40) + rect(31, 46, 20, 56));
    expect(metrics.minGapPx).toBeCloseTo(Math.sqrt(5), 10);
  });

  it("does not count the two edges of one continuous diagonal stroke as an air gap", async () => {
    const ink = Array.from({ length: 98 }, (_, y) => rect(10 + y, 4 + y, 7, 1)).join("");
    const { metrics } = await vectorize(ink);
    expect(metrics.minGapPx).toBeNull();
  });
});
