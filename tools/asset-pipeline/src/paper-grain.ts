import { createHash } from "node:crypto";
import sharp from "sharp";

const TILE_SIZE = 256;
const MAX_BYTES = 6 * 1024;

function seededRandom(seed: string | number): () => number {
  let state = createHash("sha256")
    .update(`${typeof seed}:${seed}`)
    .digest()
    .readUInt32LE();
  // Mulberry32 uses fixed 32-bit arithmetic on every platform.
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 0x100000000;
  };
}

function smoothstep(fraction: number): number {
  return fraction * fraction * (3 - 2 * fraction);
}

function mix(a: number, b: number, amount: number): number {
  return a + (b - a) * amount;
}

function periodicNoise(
  width: number,
  height: number,
  random: () => number,
): (u: number, v: number) => number {
  const lattice = Float32Array.from({ length: width * height }, random);
  const at = (x: number, y: number) => lattice[(y % height) * width + (x % width)]!;

  return (u, v) => {
    const x = (u - Math.floor(u)) * width;
    const y = (v - Math.floor(v)) * height;
    const left = Math.floor(x);
    const top = Math.floor(y);
    const dx = smoothstep(x - left);
    const dy = smoothstep(y - top);
    return mix(
      mix(at(left, top), at(left + 1, top), dx),
      mix(at(left, top + 1), at(left + 1, top + 1), dx),
      dy,
    );
  };
}

export async function buildPaperGrain(
  seed: string | number,
): Promise<{ fileName: string; bytes: Uint8Array }> {
  const random = seededRandom(seed);
  const coarseFiber = periodicNoise(9, 48, random);
  const fineFiber = periodicNoise(14, 80, random);
  const pulp = periodicNoise(22, 22, random);
  const pixels = Buffer.alloc(TILE_SIZE * TILE_SIZE);

  for (let y = 0; y < TILE_SIZE; y++) {
    const v = y / TILE_SIZE;
    for (let x = 0; x < TILE_SIZE; x++) {
      const u = x / TILE_SIZE;
      // The crossed fiber fields wrap at integer shifts on both axes, even after shearing.
      pixels[y * TILE_SIZE + x] = Math.round(
        82 + 52 * coarseFiber(u, v - u) + 24 * fineFiber(u, v + u) + 18 * pulp(u, v),
      );
    }
  }

  for (const quality of [50, 40, 30, 20, 10]) {
    const encoded = await sharp(pixels, {
      raw: { width: TILE_SIZE, height: TILE_SIZE, channels: 1 },
    })
      .avif({ quality, effort: 4 })
      .toBuffer();
    if (encoded.byteLength <= MAX_BYTES) {
      const hash = createHash("sha256").update(encoded).digest("hex").slice(0, 16);
      return { fileName: `washi-grain.${hash}.avif`, bytes: new Uint8Array(encoded) };
    }
  }

  throw new Error("Paper grain AVIF exceeds the 6 KB tile budget");
}
