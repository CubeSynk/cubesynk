/** Canonical puzzle IDs: WCA event IDs plus a few non-WCA ones (ADR 0007). */
export const PUZZLES = [
  "333",
  "222",
  "444",
  "555",
  "666",
  "777",
  "333oh",
  "333bf",
  "444bf",
  "555bf",
  "333mbf",
  "333fm",
  "333ft",
  "pyram",
  "skewb",
  "minx",
  "sq1",
  "clock",
  "other",
] as const;

export type PuzzleId = (typeof PUZZLES)[number];

export const PUZZLE_NAMES: Readonly<Record<PuzzleId, string>> = {
  "333": "3x3",
  "222": "2x2",
  "444": "4x4",
  "555": "5x5",
  "666": "6x6",
  "777": "7x7",
  "333oh": "3x3 one-handed",
  "333bf": "3x3 blindfolded",
  "444bf": "4x4 blindfolded",
  "555bf": "5x5 blindfolded",
  "333mbf": "3x3 multi-blind",
  "333fm": "3x3 fewest moves",
  "333ft": "3x3 with feet",
  pyram: "Pyraminx",
  skewb: "Skewb",
  minx: "Megaminx",
  sq1: "Square-1",
  clock: "Clock",
  other: "Other",
};

export function isPuzzleId(value: string): value is PuzzleId {
  return (PUZZLES as readonly string[]).includes(value);
}
