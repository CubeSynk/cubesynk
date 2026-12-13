export { type DetectedFormat, detect, read, UnknownFormatError } from "./detect.js";
export {
  APPS,
  type AppId,
  type CubeSynkDocument,
  DocumentSchema,
  FormatError,
  type Origin,
  PENALTIES,
  type Penalty,
  parseDocument,
  result,
  SCHEMA_URL,
  type Session,
  type Solve,
  type Source,
} from "./model.js";
export { isPuzzleId, PUZZLE_NAMES, PUZZLES, type PuzzleId } from "./puzzles.js";
export { type ReadOptions, type ReadResult, readCsTimer } from "./readers/cstimer.js";
export { looksLikeNexus, readNexus } from "./readers/nexus.js";
export { isTwistyHeader, readTwisty } from "./readers/twisty.js";
export type { ReadReport } from "./report.js";

/** Version of the CubeSynk document format this library reads and writes. */
export const FORMAT_VERSION = 1;
