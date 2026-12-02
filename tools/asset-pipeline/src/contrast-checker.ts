import { converter, differenceEuclidean, wcagContrast, type Rgb } from "culori";

type ColorPair = { foreground: string; background: string };
type ContrastInput = {
  washi: {
    frame: string;
    page: string;
    grainDarkest: number;
    opacity: number;
    blend: "multiply" | "screen";
  };
  borderControl: ColorPair;
  eventAccentInk: ColorPair;
  nightVermilion: ColorPair;
  factions: readonly [string, string];
  tracks: readonly [fantasy: string, scifi: string];
};
type Violation = { gate: string; actual: number; minimum: number };

const toRgb = converter("rgb");
const toLinearRgb = converter("lrgb");
const deltaE = differenceEuclidean("oklab");

function clampUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function color(value: string): Rgb {
  const parsed = toRgb(value);
  if (
    !parsed ||
    ![parsed.r, parsed.g, parsed.b].every(Number.isFinite) ||
    (parsed.alpha !== undefined && parsed.alpha !== 1)
  ) {
    throw new TypeError("Contrast checks require opaque colors");
  }
  return { mode: "rgb", r: clampUnit(parsed.r), g: clampUnit(parsed.g), b: clampUnit(parsed.b) };
}

function washiContrast({
  frame,
  page,
  grainDarkest,
  opacity,
  blend,
}: ContrastInput["washi"]): number {
  if (
    ![grainDarkest, opacity].every((value) => Number.isFinite(value) && value >= 0 && value <= 1)
  ) {
    throw new RangeError("Paper grain and opacity must be between 0 and 1");
  }
  const { r, g, b } = color(frame);
  const composite = (channel: number) => {
    // CSS blends the grayscale source against the sRGB backdrop, then applies layer opacity.
    const blended =
      blend === "multiply" ? channel * grainDarkest : channel + grainDarkest * (1 - channel);
    return channel + opacity * (blended - channel);
  };
  return wcagContrast(
    { mode: "rgb", r: composite(r), g: composite(g), b: composite(b) },
    color(page),
  );
}

function simulateDichromacy(input: Rgb, vision: "protan" | "deutan") {
  // Viénot et al. (1999) single-plane projections: the simplified linear-sRGB form.
  const { r, g, b } = toLinearRgb(input);
  const [redWeight, blueShift] = vision === "protan" ? [0.11238, 0.00401] : [0.29275, -0.02234];
  const projectedRedGreen = clampUnit(g + redWeight * (r - g));
  return {
    mode: "lrgb" as const,
    r: projectedRedGreen,
    g: projectedRedGreen,
    b: clampUnit(b + blueShift * (r - g)),
  };
}

export function checkContrast(input: ContrastInput): {
  ok: boolean;
  violations: readonly Violation[];
} {
  const violations: Violation[] = [];
  function check(gate: string, actual: number, minimum: number): void {
    if (actual < minimum) violations.push({ gate, actual, minimum });
  }

  check("washi", washiContrast(input.washi), 1.2);
  for (const [gate, minimum] of [
    ["borderControl", 3.1],
    ["eventAccentInk", 5.5],
    ["nightVermilion", 5.0],
  ] as const) {
    const { foreground, background } = input[gate];
    check(gate, wcagContrast(color(foreground), color(background)), minimum);
  }

  const [first, second] = [color(input.factions[0]), color(input.factions[1])];
  if (
    !Array.isArray(input.tracks) ||
    input.tracks.length !== 2 ||
    input.tracks.some((track) => typeof track !== "string")
  ) {
    throw new TypeError("Contrast checks require two solid track colors: fantasy and sci-fi");
  }
  const fantasy = color(input.tracks[0]);
  const scifi = color(input.tracks[1]);
  check(
    "factionTrack",
    Math.min(
      deltaE(first, fantasy),
      deltaE(second, fantasy),
      deltaE(first, scifi),
      deltaE(second, scifi),
    ),
    0.07,
  );
  check("factionPair", deltaE(first, second), 0.14);
  check(
    "factionProtan",
    deltaE(simulateDichromacy(first, "protan"), simulateDichromacy(second, "protan")),
    0.06,
  );
  check(
    "factionDeutan",
    deltaE(simulateDichromacy(first, "deutan"), simulateDichromacy(second, "deutan")),
    0.06,
  );

  return { ok: violations.length === 0, violations };
}
