import { createHash } from "node:crypto";
import potrace from "potrace";
import sharp from "sharp";
import { optimize } from "svgo";

const TARGET_HEIGHT_PX = 98;
const MIN_GAP_PX = 1.5;
const MIN_STROKE_WIDTH_PX = 0.75;
const MAX_SVG_BYTES = 20 * 1024;

export interface EtchingCropBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface EtchingInput {
  source: Uint8Array;
  name: string;
  crop: EtchingCropBox;
}

export interface VectorizedEtching {
  fileName: string;
  svg: string;
  metrics: {
    targetHeightPx: number;
    /** Null means there was no gap bounded on both sides by ink. */
    minGapPx: number | null;
    minStrokeWidthPx: number;
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readName(value: unknown): string {
  if (typeof value !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    throw new Error("Etching name must be a lowercase, hyphen-separated asset key");
  }
  return value;
}

function isCoordinate(value: unknown, minimum: number): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum;
}

function readCropBox(value: unknown): EtchingCropBox {
  if (!isRecord(value)) throw new Error("Etching cropBox must be an object");
  const { left, top, width, height } = value;
  if (
    !isCoordinate(left, 0) ||
    !isCoordinate(top, 0) ||
    !isCoordinate(width, 1) ||
    !isCoordinate(height, 1)
  ) {
    throw new Error(
      "Etching cropBox requires nonnegative left/top and positive width/height integers",
    );
  }
  return { left, top, width, height };
}

/** Otsu's histogram split adapts to the selected crop instead of assuming pure white paper. */
function inkThreshold(pixels: Buffer): number {
  const histogram = new Float64Array(256);
  let total = 0;
  for (const value of pixels) {
    histogram[value]! += 1;
    total += value;
  }
  let count = 0;
  let sum = 0;
  let bestVariance = 0;
  let threshold = 127; // Uniform crops have no Otsu split.
  for (let value = 0; value < 255; value += 1) {
    const frequency = histogram[value]!;
    count += frequency;
    sum += frequency * value;
    if (count === 0) continue;
    if (count === pixels.length) break;
    const otherCount = pixels.length - count;
    const difference = sum / count - (total - sum) / otherCount;
    const variance = count * otherCount * difference ** 2;
    if (variance > bestVariance) {
      bestVariance = variance;
      threshold = value;
    }
  }
  return threshold;
}

function trimBinary(pixels: Buffer, width: number, height: number, name: string) {
  const threshold = inkThreshold(pixels);
  let left = width;
  let right = -1;
  let top = height;
  let bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      const ink = pixels[index]! <= threshold;
      pixels[index] = ink ? 0 : 255;
      if (!ink) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = y;
    }
  }
  if (right < left) throw new Error(name + ": etching crop has no ink");

  const trimmedWidth = right - left + 1;
  const trimmedHeight = bottom - top + 1;
  if (trimmedWidth === width && trimmedHeight === height) return { pixels, width, height };
  const trimmed = Buffer.allocUnsafe(trimmedWidth * trimmedHeight);
  for (let y = 0; y < trimmedHeight; y += 1) {
    const start = (top + y) * width + left;
    pixels.copy(trimmed, y * trimmedWidth, start, start + trimmedWidth);
  }
  return { pixels: trimmed, width: trimmedWidth, height: trimmedHeight };
}

interface Span {
  start: number;
  end: number;
  ink: boolean;
  shift: number | undefined;
}

// Axis scans cover separated parallel edges. Only exposed convex ink corners can be
// the closest pair when the projections do not overlap; at such a vertex exactly one of
// the four incident pixels is ink. Opposite corners must face each other in the same
// paper quadrant, so two sides of a single slanted stroke are not a gap.
function measureCornerGap(pixels: Buffer, width: number, height: number): number {
  const stride = width + 1;
  const corners = new Uint8Array(stride * (height + 1));
  for (let y = 0; y <= height; y += 1) {
    for (let x = 0; x <= width; x += 1) {
      const previous = (y - 1) * width + x;
      const current = y * width + x;
      let corner = 0;
      if (y > 0 && x > 0 && pixels[previous - 1] === 0) corner |= 1;
      if (y > 0 && x < width && pixels[previous] === 0) corner |= 2;
      if (y < height && x > 0 && pixels[current - 1] === 0) corner |= 4;
      if (y < height && x < width && pixels[current] === 0) corner |= 8;
      corners[y * stride + x] = corner;
    }
  }

  // A separable, quadrant-constrained Euclidean distance transform: find the nearest
  // eligible corner along each row, then take the lower envelope of those squared
  // distances plus the squared vertical displacement along each column.
  const horizontal = new Int32Array(corners.length);
  const sites = new Int32Array(height + 1);
  const costs = new Float64Array(height + 1);
  const breakpoints = new Float64Array(height + 1);
  const queryColumns = new Uint8Array(stride);
  let minimum = Infinity;
  for (const mirrored of [false, true]) {
    const source = mirrored ? 2 : 1;
    const target = mirrored ? 4 : 8;
    queryColumns.fill(0);
    for (let y = 0; y <= height; y += 1) {
      let nearest = -1;
      for (let u = width; u >= 0; u -= 1) {
        const x = mirrored ? width - u : u;
        const index = y * stride + x;
        if (corners[index] === target) nearest = u;
        if (corners[index] === source) queryColumns[x] = 1;
        horizontal[index] = nearest < 0 ? -1 : nearest - u;
      }
    }

    for (let x = 0; x <= width; x += 1) {
      if (queryColumns[x] === 0) continue;
      let head = 0;
      let tail = 0;
      // Scan bottom-to-top so every candidate belongs to the facing half-plane.
      for (let t = 0; t <= height; t += 1) {
        const index = (height - t) * stride + x;
        const dx = horizontal[index]!;
        if (dx >= 0) {
          const cost = dx * dx;
          let from = -Infinity;
          while (tail > head) {
            const last = tail - 1;
            const previousSite = sites[last]!;
            // Intersection of cost + (y - t)^2 with the previous parabola.
            from = (t + previousSite) / 2 + (cost - costs[last]!) / (2 * (t - previousSite));
            if (from > breakpoints[last]!) break;
            tail -= 1;
          }
          sites[tail] = t;
          costs[tail] = cost;
          breakpoints[tail] = tail === head ? -Infinity : from;
          tail += 1;
        }
        if (corners[index] !== source || tail === head) continue;
        while (head + 1 < tail && breakpoints[head + 1]! <= t) head += 1;
        const dy = t - sites[head]!;
        minimum = Math.min(minimum, costs[head]! + dy * dy);
      }
    }
  }
  return Math.sqrt(minimum);
}

function measureSpans(pixels: Buffer, width: number, height: number) {
  let stroke = Infinity;
  let gap = Infinity;
  // Measure ink runs and enclosed paper runs at source resolution. Two perpendicular scans
  // catch thin horizontal and vertical details. When both edges of a run translate together
  // across three scans, also project the run onto its local normal for oblique hatching.
  for (const vertical of [false, true]) {
    const length = vertical ? height : width;
    const count = vertical ? width : height;
    const stride = vertical ? width : 1;
    let previous: Span[] = [];
    for (let line = 0; line < count; line += 1) {
      const first = vertical ? line : line * width;
      const current: Span[] = [];
      let previousIndex = 0;
      let start = 0;
      while (start < length) {
        const ink = pixels[first + start * stride] === 0;
        let end = start + 1;
        while (end < length && (pixels[first + end * stride] === 0) === ink) end += 1;
        if (ink || (start > 0 && end < length)) {
          const span: Span = { start, end, ink, shift: undefined };
          let spanWidth = end - start;
          while (previousIndex < previous.length && previous[previousIndex]!.start < start - 1) {
            previousIndex += 1;
          }
          for (let i = previousIndex; i < previous.length; i += 1) {
            const neighbor = previous[i]!;
            const shift = start - neighbor.start;
            if (shift < -1) break;
            if (neighbor.ink !== ink || end - neighbor.end !== shift) continue;
            span.shift = shift;
            if (neighbor.shift !== undefined) {
              const slope = (shift + neighbor.shift) / 2;
              spanWidth /= Math.hypot(1, slope);
            }
            break;
          }
          current.push(span);
          if (ink) stroke = Math.min(stroke, spanWidth);
          else gap = Math.min(gap, spanWidth);
        }
        start = end;
      }
      previous = current;
    }
  }
  if (gap > 1) gap = Math.min(gap, measureCornerGap(pixels, width, height));
  const scale = TARGET_HEIGHT_PX / height;
  return {
    targetHeightPx: TARGET_HEIGHT_PX,
    minGapPx: gap === Infinity ? null : gap * scale,
    minStrokeWidthPx: stroke * scale,
  };
}

async function trace(binary: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    potrace.trace(binary, { threshold: 128, turdSize: 0, color: "#000" }, (error, svg) => {
      if (error) reject(error);
      else resolve(svg);
    });
  });
}

export async function vectorizeEtching(input: EtchingInput): Promise<VectorizedEtching> {
  const name = readName(input.name);
  const crop = readCropBox(input.crop);
  const grayscale = await sharp(input.source)
    .extract(crop)
    .flatten({ background: "#fff" })
    .toColourspace("b-w")
    .raw()
    .toBuffer();
  const { pixels, width, height } = trimBinary(grayscale, crop.width, crop.height, name);
  const metrics = measureSpans(pixels, width, height);
  if (metrics.minStrokeWidthPx < MIN_STROKE_WIDTH_PX) {
    throw new Error(
      name + ": etching stroke width " + metrics.minStrokeWidthPx + "px is below 0.75px at 98px",
    );
  }
  if (metrics.minGapPx !== null && metrics.minGapPx < MIN_GAP_PX) {
    throw new Error(name + ": etching gap " + metrics.minGapPx + "px is below 1.5px at 98px");
  }

  const png = await sharp(pixels, { raw: { width, height, channels: 1 } })
    .png()
    .toBuffer();
  const svg = optimize(await trace(png), { plugins: ["preset-default", "removeDimensions"] }).data;
  if (svg.match(/<path\b/g)?.length !== 1 || !/<path\b[^>]*\sd="[^"]+"/.test(svg)) {
    throw new Error(name + ": etching vectorization did not produce a non-empty single path");
  }
  if (Buffer.byteLength(svg, "utf8") > MAX_SVG_BYTES) {
    throw new Error(name + ": optimized etching exceeds 20 KB");
  }
  const hash = createHash("sha256").update(svg).digest("hex").slice(0, 16);
  return { fileName: name + "." + hash + ".svg", svg, metrics };
}

/**
 * Build the underlying assets and name-to-file mapping from already-read manifest JSON:
 * {"etchings":[{"name":"armillary","cropBox":{"left":0,"top":0,"width":100,"height":120}}]}.
 * The caller resolves the source bytes for each logical name and writes the resulting files.
 */
export async function vectorizeEtchingManifest(
  json: string,
  resolveSource: (name: string) => Uint8Array | Promise<Uint8Array>,
): Promise<{ assets: VectorizedEtching[]; files: Record<string, string> }> {
  const manifest: unknown = JSON.parse(json);
  if (!isRecord(manifest) || !Array.isArray(manifest.etchings)) {
    throw new Error("Etching manifest requires an etchings array");
  }
  const names = new Set<string>();
  const entries = (manifest.etchings as unknown[]).map((entry) => {
    if (!isRecord(entry)) throw new Error("Etching manifest entries must be objects");
    const name = readName(entry.name);
    if (names.has(name)) throw new Error("Duplicate etching manifest name: " + name);
    names.add(name);
    return { name, crop: readCropBox(entry.cropBox) };
  });
  const assets: VectorizedEtching[] = [];
  const files = new Map<string, string>();
  for (const { name, crop } of entries) {
    const asset = await vectorizeEtching({ source: await resolveSource(name), name, crop });
    assets.push(asset);
    files.set(name, asset.fileName);
  }
  return { assets, files: Object.fromEntries(files) };
}
