import type { CubeSynkDocument } from "../model.js";
import { PUZZLE_NAMES, type PuzzleId } from "../puzzles.js";
import { NEXUS_CATEGORIES } from "../readers/nexus.js";
import { WriteReportBuilder } from "../report.js";
import {
  extOf,
  shownTime,
  sortedSessions,
  stamp,
  type WriteOptions,
  type WriteResult,
} from "./common.js";

/** Category names as NexusTimer shows them (each also reads back through NEXUS_CATEGORIES). */
const CATEGORY_FOR: Partial<Record<PuzzleId, string>> = {
  "222": "2x2",
  "333": "3x3",
  "444": "4x4",
  "555": "5x5",
  "666": "6x6",
  "777": "7x7",
  "333oh": "3x3 OH",
  "333bf": "3x3 BLD",
  pyram: "Pyraminx",
  skewb: "Skewb",
  minx: "Megaminx",
  sq1: "SQ1",
  clock: "Clock",
};

/** Web Crypto UUID: available in browsers, workers and Node; core does not depend on DOM types. */
const randomId = (): string =>
  (globalThis as unknown as { crypto: { randomUUID(): string } }).crypto.randomUUID();

/** Write a NexusTimer backup: one cube per session. */
export function writeNexus(doc: CubeSynkDocument, options: WriteOptions = {}): WriteResult {
  const now = (options.now ?? (() => new Date()))();
  const newId = options.newId ?? randomId;
  const report = new WriteReportBuilder();
  const cubes: unknown[] = [];
  let solveCount = 0;

  for (const session of sortedSessions(doc)) {
    const ext = extOf(session, "nexus") ?? {};
    const own = typeof ext.category === "string" ? ext.category : undefined;
    const category =
      own !== undefined &&
      (NEXUS_CATEGORIES[own.trim().toLowerCase()] ?? "other") === session.puzzle
        ? own
        : CATEGORY_FOR[session.puzzle];
    if (!category) {
      report.lose(
        `${PUZZLE_NAMES[session.puzzle]} solves (NexusTimer has no such category)`,
        session.solves.length,
      );
      continue;
    }
    const id = typeof ext.id === "string" ? ext.id : newId();
    const lists: { session: unknown[]; all: unknown[] } = { session: [], all: [] };
    for (const solve of session.solves) {
      const e = extOf(solve, "nexus") ?? {};
      const time = shownTime(solve);
      if (solve.phases && solve.phases.length > 1) report.lose("phase times");
      if (solve.multi) report.lose("multi-blind cube counts");
      if (solve.penalty === "plus2")
        report.adjust("+2 added into the time, as NexusTimer stores it");
      const out: Record<string, unknown> = {
        id: typeof e.id === "string" ? e.id : newId(),
        startTime: typeof e.startTime === "number" ? e.startTime : Math.max(0, solve.at - time),
        endTime: solve.at,
        scramble: solve.scramble ?? "",
        time,
        plus2: solve.penalty === "plus2",
        dnf: solve.penalty === "dnf",
        bookmark: e.bookmark === true,
        rating: typeof e.rating === "number" ? e.rating : 0,
        cubeId: id,
      };
      if (solve.comment) out.comment = solve.comment;
      if (e.updatedAt !== undefined) out.updatedAt = e.updatedAt;
      (e.list === "session" ? lists.session : lists.all).push(out);
      solveCount++;
    }
    const first = session.solves[0]?.at;
    cubes.push({
      id,
      name: session.name,
      category,
      createdAt: typeof ext.createdAt === "number" ? ext.createdAt : (first ?? now.getTime()),
      favorite: ext.favorite === true,
      solves: lists,
    });
  }

  return {
    text: JSON.stringify(cubes),
    fileName: `nexustimer_${stamp(now)}.json`,
    report: report.build({ app: "nexus", sessions: cubes.length, solves: solveCount }),
  };
}
