/** One-based source page numbers; values above totalPages represent blanks. */
export function computeSaddleStitchSheets(totalPages: number): [number, number][] {
  if (!Number.isSafeInteger(totalPages) || totalPages < 0) {
    throw new RangeError("Total pages must be a non-negative safe integer");
  }
  const padded = Math.ceil(totalPages / 4) * 4;
  if (padded / 2 > 0xffffffff) throw new RangeError("Too many imposed page pairs");

  const sides: [number, number][] = [];
  for (let offset = 0; offset < padded / 2; offset += 2) {
    sides.push([padded - offset, offset + 1], [offset + 2, padded - offset - 1]);
  }
  return sides;
}
