import type { CubeSynkDocument, Penalty, Session, Solve } from "../model.js";
import type { PuzzleId } from "../puzzles.js";
import { type ReadReport, ReportBuilder } from "../report.js";

export interface ReadOptions {
  /** Id for the source inside the document. Default `src-1`. */
  sourceId?: string;
  fileName?: string;
  /** Clock used for `readAt` and `createdAt`; injectable for tests. */
  now?: () => Date;
}

export interface ReadResult {
  document: CubeSynkDocument;
  report: ReadReport;
}

/** csTimer scramble types for each canonical puzzle (ADR 0007). */
export const CSTIMER_SCR_TYPES: Record<string, PuzzleId> = {
  "333": "333",
  "222so": "222",
  "444wca": "444",
  "555wca": "555",
  "666wca": "666",
  "777wca": "777",
  "333oh": "333oh",
  "333ni": "333bf",
  "444bld": "444bf",
  "555bld": "555bf",
  r3ni: "333mbf",
  "333fm": "333fm",
  "333ft": "333ft",
  pyrso: "pyram",
  skbso: "skewb",
  mgmp: "minx",
  sqrs: "sq1",
  clkwca: "clock",
};

/** Other csTimer scramble types that are still a 3x3 (subsets, training, random state). */
const THREE_BY_THREE =
  /^(333|zbll|zzll|coll|cmll|ell|pll|oll|f2l|lse|lsll|wvls|vls|cll|eols|edges|corners|2gen|lsll|easyc|easyxc)/i;

export function puzzleFromScrType(scrType: string | undefined): PuzzleId | undefined {
  if (scrType === undefined || scrType === "") return "333"; // csTimer's default session type
  const exact = CSTIMER_SCR_TYPES[scrType];
  if (exact) return exact;
  if (THREE_BY_THREE.test(scrType)) return "333";
  return undefined;
}

interface SessionMeta {
  name?: unknown;
  rank?: unknown;
  opt?: { scrType?: unknown; [k: string]: unknown };
  [k: string]: unknown;
}

const PENALTY: Record<number, Penalty> = { 0: "none", 2000: "plus2", [-1]: "dnf" };

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function isNonNegInt(x: unknown): x is number {
  return Number.isInteger(x) && (x as number) >= 0;
}

/** Parse a JSON value that csTimer sometimes stores as a string of JSON. */
function maybeJson(x: unknown): unknown {
  if (typeof x !== "string") return x;
  try {
    return JSON.parse(x);
  } catch {
    return undefined;
  }
}

/** csTimer stores cumulative phase ends from last to first after the total; return per-phase durations. */
function phasesFrom(times: readonly number[]): number[] | undefined {
  if (times.length <= 2) return undefined;
  const total = times[1] as number;
  const ends = [...times.slice(2).reverse(), total];
  const phases: number[] = [];
  let prev = 0;
  for (const end of ends) {
    if (!isNonNegInt(end) || end < prev) return undefined;
    phases.push(end - prev);
    prev = end;
  }
  return phases;
}

function readSolve(raw: unknown, sourceId: string, report: ReportBuilder): Solve | undefined {
  if (!Array.isArray(raw) || !Array.isArray(raw[0])) {
    report.skip("csTimer solve that is not a list of [times, scramble, comment, date]");
    return undefined;
  }
  const [times, scramble, comment, date, extra] = raw as [
    unknown[],
    unknown,
    unknown,
    unknown,
    unknown,
  ];
  const penalty = PENALTY[times[0] as number];
  const time = times[1];
  if (penalty === undefined || !isNonNegInt(time)) {
    report.skip("csTimer solve with an invalid time or penalty");
    return undefined;
  }
  if (!isNonNegInt(date)) {
    report.skip("csTimer solve without a valid date");
    return undefined;
  }
  const solve: Solve = { at: date * 1000, time, penalty };
  if (typeof scramble === "string" && scramble !== "") solve.scramble = scramble;
  if (typeof comment === "string" && comment !== "") solve.comment = comment;
  const phases = phasesFrom(times as number[]);
  if (phases) solve.phases = phases;
  else if (times.length > 2)
    report.warn("Some csTimer phase times were not in order and were left out.");
  const origin: NonNullable<Solve["origins"]>[number] = { source: sourceId };
  if (extra !== undefined) origin.ext = { cstimer: { extra } };
  solve.origins = [origin];
  return solve;
}

/**
 * Read a full csTimer export ("Export to file"): `session1..N` plus `properties.sessionData`.
 * Malformed solves are skipped and counted; the rest of the file is still read.
 */
export function readCsTimer(text: string, options: ReadOptions = {}): ReadResult {
  const sourceId = options.sourceId ?? "src-1";
  const now = (options.now ?? (() => new Date()))().toISOString();
  const report = new ReportBuilder();

  let root: unknown;
  try {
    root = JSON.parse(text);
  } catch {
    throw new Error("This csTimer file is not valid JSON.");
  }
  if (!isRecord(root)) throw new Error("This csTimer file does not contain a csTimer export.");

  const properties = isRecord(root.properties) ? root.properties : {};
  const metaRaw = maybeJson(properties.sessionData);
  const meta: Record<string, SessionMeta> = isRecord(metaRaw)
    ? (metaRaw as Record<string, SessionMeta>)
    : {};
  if (!isRecord(metaRaw)) report.warn("The file has no session names; default names were used.");

  const keys = Object.keys(root)
    .filter((k) => /^session\d+$/.test(k))
    .sort((a, b) => Number(a.slice(7)) - Number(b.slice(7)));

  const sessions: Session[] = [];
  let empty = 0;
  for (const key of keys) {
    const index = key.slice(7);
    const list = maybeJson(root[key]);
    if (!Array.isArray(list)) {
      report.skip("csTimer session that could not be read");
      continue;
    }
    const solves = list
      .map((raw) => readSolve(raw, sourceId, report))
      .filter((s): s is Solve => s !== undefined)
      .sort((a, b) => a.at - b.at);
    if (solves.length === 0) {
      empty++;
      continue;
    }

    const m = meta[index] ?? {};
    const scrType = typeof m.opt?.scrType === "string" ? m.opt.scrType : undefined;
    let puzzle = puzzleFromScrType(scrType);
    if (puzzle === undefined) {
      puzzle = "other";
      report.warn(
        `csTimer puzzle type "${scrType}" is not known; those sessions were marked "Other".`,
      );
    }
    const name =
      typeof m.name === "string" || typeof m.name === "number"
        ? String(m.name)
        : `Session ${index}`;
    const rank = Number.isInteger(m.rank) ? (m.rank as number) : Number(index);
    const session: Session = {
      id: `${sourceId}-${key}`,
      name,
      puzzle,
      order: rank,
      origins: [{ source: sourceId, ref: key, ext: { cstimer: { meta: m } } }],
      solves,
    };
    sessions.push(session);
  }
  report.skip("empty csTimer session", empty);

  sessions.sort((a, b) => a.order - b.order);
  sessions.forEach((s, i) => {
    s.order = i + 1;
  });
  const solveCount = sessions.reduce((n, s) => n + s.solves.length, 0);

  const source: CubeSynkDocument["sources"][number] = {
    id: sourceId,
    app: "cstimer",
    readAt: now,
    solveCount,
  };
  if (options.fileName) source.fileName = options.fileName;
  const document: CubeSynkDocument = {
    format: "cubesynk",
    version: 1,
    createdAt: now,
    sources: [source],
    sessions,
  };
  const base: Omit<ReadReport, "skipped" | "warnings"> = {
    app: "cstimer",
    sessions: sessions.length,
    solves: solveCount,
  };
  if (options.fileName) base.fileName = options.fileName;
  return { document, report: report.build(base) };
}
