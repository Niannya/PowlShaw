function seededRandom(seed: number | string): () => number {
  const text = (typeof seed === "number" ? "n:" : "s:") + seed;
  let state = 2166136261;
  for (let index = 0; index < text.length; index++) {
    state = Math.imul(state ^ text.charCodeAt(index), 16777619);
  }
  return () => {
    // A 32-bit counter and mixer keep replays independent of platform RNGs.
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return (mixed ^ (mixed >>> 14)) >>> 0;
  };
}

/** Return a deterministic Fisher–Yates shuffle without mutating the supplied bag (`09 §3 R1`). */
export function shuffle<T>(items: readonly T[], seed: number | string): T[] {
  const result = [...items];
  const random = seededRandom(seed);
  for (let index = result.length - 1; index > 0; index--) {
    const possibilities = index + 1;
    // Rejection sampling avoids modulo bias when the choice count does not divide 2^32.
    const limit = 0x100000000 - (0x100000000 % possibilities);
    let draw: number;
    do draw = random();
    while (draw >= limit);
    const other = draw % possibilities;
    [result[index], result[other]] = [result[other]!, result[index]!];
  }
  return result;
}
