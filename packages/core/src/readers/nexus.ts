import type { CubeSynkDocument, Session, Solve } from "../model.js";
import type { PuzzleId } from "../puzzles.js";
import { type ReadReport, ReportBuilder } from "../report.js";
import type { ReadOptions, ReadResult } from "./cstimer.js";

/** NexusTimer cube categories, compared case-insensitively (ADR 0007). */
export const NEXUS_CATEGORIES: Record<string, PuzzleId> = {
  "2x2": "222",
  "3x3": "333",
  "4x4": "444",
  "5x5": "555",
  "6x6": "666",
  "7x7": "777",
  "3x3 oh": "333oh",
  "3x3 bld": "333bf",
  pyraminx: "pyram",
  skewb: "skewb",
  megaminx: "minx",
  sq1: "sq1",
  "square-1": "sq1",
  clock: "clock",
};

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

const isNonNegInt = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 0;

/** Fields kept under ext.nexus so that writing back to NexusTimer loses nothing. */
const SOLVE_EXTRAS = ["id", "startTime", "bookmark", "rating", "cubeId", "updatedAt"] as const;

/** True when the value looks like a NexusTimer backup: a list of cubes with solves. */
export function looksLikeNexus(root: unknown): boolean {
  return (
    Array.isArray(root) &&
    root.length > 0 &&
    root.every((c) => isRecord(c) && isRecord(c.solves) && "category" in c)
  );
}

function readSolve(
  raw: unknown,
  list: "session" | "all",
  sourceId: string,
  report: ReportBuilder,
): Solve | undefined {
  if (!isRecord(raw)) {
    report.skip("NexusTimer solve that is not an object");
    return undefined;
  }
  if (raw.isDeleted === true) {
    report.skip("NexusTimer solve marked as deleted");
    return undefined;
  }
  const at = isNonNegInt(raw.endTime) ? raw.endTime : raw.startTime;
  const shown = raw.time;
  if (!isNonNegInt(at) || !isNonNegInt(shown)) {
    report.skip("NexusTimer solve with an invalid time or date");
    return undefined;
  }
  const dnf = raw.dnf === true;
  const plus2 = raw.plus2 === true && !dnf;
  if (plus2 && shown < 2000) {
    report.skip("NexusTimer +2 solve shorter than two seconds");
    return undefined;
  }
  // NexusTimer stores the time with the +2 already added; the canonical time is raw.
  const solve: Solve = {
    at,
    time: plus2 ? shown - 2000 : shown,
    penalty: dnf ? "dnf" : plus2 ? "plus2" : "none",
  };
  if (typeof raw.scramble === "string" && raw.scramble !== "") solve.scramble = raw.scramble;
  if (typeof raw.comment === "string" && raw.comment !== "") solve.comment = raw.comment;
  const ext: Record<string, unknown> = { list };
  for (const k of SOLVE_EXTRAS) if (raw[k] !== undefined) ext[k] = raw[k];
  solve.origins = [{ source: sourceId, ext: { nexus: ext } }];
  return solve;
}

/**
 * Read a NexusTimer backup: a list of cubes, each with `solves.session` (current session)
 * and `solves.all` (history). One CubeSynk session per cube. Deleted solves are skipped.
 */
export function readNexus(text: string, options: ReadOptions = {}): ReadResult {
  const sourceId = options.sourceId ?? "src-1";
  const now = (options.now ?? (() => new Date()))().toISOString();
  const report = new ReportBuilder();

  let root: unknown;
  try {
    root = JSON.parse(text);
  } catch {
    throw new Error("This NexusTimer file is not valid JSON.");
  }
  if (!Array.isArray(root))
    throw new Error("This file is not a NexusTimer backup (a list of cubes).");

  const sessions: Session[] = [];
  root.forEach((cube, index) => {
    if (!isRecord(cube) || !isRecord(cube.solves)) {
      report.skip("NexusTimer cube without solves");
      return;
    }
    const seen = new Set<unknown>();
    const solves: Solve[] = [];
    for (const list of ["all", "session"] as const) {
      const raw = cube.solves[list];
      if (raw === undefined) continue;
      if (!Array.isArray(raw)) {
        report.skip(`NexusTimer "${list}" list that is not a list`);
        continue;
      }
      for (const r of raw) {
        const id = isRecord(r) ? r.id : undefined;
        if (id !== undefined && seen.has(id)) {
          report.skip("NexusTimer solve listed twice in the same cube");
          continue;
        }
        if (id !== undefined) seen.add(id);
        const solve = readSolve(r, list, sourceId, report);
        if (solve) solves.push(solve);
      }
    }
    if (solves.length === 0) {
      report.skip("empty NexusTimer cube");
      return;
    }
    const category = typeof cube.category === "string" ? cube.category : "";
    let puzzle = NEXUS_CATEGORIES[category.trim().toLowerCase()];
    if (puzzle === undefined) {
      puzzle = "other";
      report.warn(`NexusTimer category "${category}" is not known; it was marked "Other".`);
    }
    const ext: Record<string, unknown> = { category };
    for (const k of ["id", "favorite", "createdAt"] as const)
      if (cube[k] !== undefined) ext[k] = cube[k];
    const session: Session = {
      id: `${sourceId}-cube${index + 1}`,
      name: typeof cube.name === "string" && cube.name !== "" ? cube.name : `Cube ${index + 1}`,
      puzzle,
      order: sessions.length + 1,
      origins: [{ source: sourceId, ext: { nexus: ext } }],
      solves: solves.sort((a, b) => a.at - b.at),
    };
    if (typeof cube.id === "string")
      session.origins = [{ source: sourceId, ref: cube.id, ext: { nexus: ext } }];
    sessions.push(session);
  });

  const solveCount = sessions.reduce((n, s) => n + s.solves.length, 0);
  const source: CubeSynkDocument["sources"][number] = {
    id: sourceId,
    app: "nexus",
    readAt: now,
    solveCount,
  };
  if (options.fileName) source.fileName = options.fileName;
  const base: Omit<ReadReport, "skipped" | "warnings"> = {
    app: "nexus",
    sessions: sessions.length,
    solves: solveCount,
  };
  if (options.fileName) base.fileName = options.fileName;
  return {
    document: { format: "cubesynk", version: 1, createdAt: now, sources: [source], sessions },
    report: report.build(base),
  };
}
