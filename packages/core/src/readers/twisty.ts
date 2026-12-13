import { parseDelimited } from "../csv.js";
import type { CubeSynkDocument, Penalty, Session, Solve } from "../model.js";
import { PUZZLE_NAMES, type PuzzleId } from "../puzzles.js";
import { type ReadReport, ReportBuilder } from "../report.js";
import type { ReadOptions, ReadResult } from "./cstimer.js";

export const TWISTY_HEADER = [
  "Puzzle",
  "Category",
  "Time(millis)",
  "Date(millis)",
  "Scramble",
  "Penalty",
  "Comment",
] as const;

export const TWISTY_PUZZLES: Record<string, PuzzleId> = {
  "333": "333",
  "222": "222",
  "444": "444",
  "555": "555",
  "666": "666",
  "777": "777",
  "333oh": "333oh",
  "333bld": "333bf",
  "444bld": "444bf",
  "555bld": "555bf",
  "333mbld": "333mbf",
  "333fmc": "333fm",
  pyra: "pyram",
  skewb: "skewb",
  mega: "minx",
  sq1: "sq1",
  clock: "clock",
};

const PENALTY: Record<string, Penalty> = { "0": "none", "1": "plus2", "2": "dnf" };

/** True when the first line is the Twisty Timer (or Cubic Timer) backup header. */
export function isTwistyHeader(firstLine: string): boolean {
  const cells = firstLine
    .replace(/^\uFEFF/, "")
    .split(",")
    .map((c) => c.trim().replace(/^"|"$/g, ""));
  return cells.length === TWISTY_HEADER.length && cells.every((c, i) => c === TWISTY_HEADER[i]);
}

const toInt = (s: string | undefined): number | undefined =>
  s !== undefined && /^\d+$/.test(s.trim()) ? Number(s.trim()) : undefined;

/**
 * Read a Twisty Timer backup ("Export backup"): a comma-separated header followed by
 * `;`-separated, quoted rows. One session per Puzzle + Category.
 */
export function readTwisty(text: string, options: ReadOptions = {}): ReadResult {
  const sourceId = options.sourceId ?? "src-1";
  const now = (options.now ?? (() => new Date()))().toISOString();
  const report = new ReportBuilder();

  const firstBreak = text.search(/\r?\n/);
  const header = firstBreak === -1 ? text : text.slice(0, firstBreak);
  if (!isTwistyHeader(header)) {
    throw new Error("This file does not start with the Twisty Timer backup header.");
  }
  const rows = parseDelimited(firstBreak === -1 ? "" : text.slice(firstBreak + 1), ";");

  const groups = new Map<string, { puzzleRaw: string; category: string; solves: Solve[] }>();
  for (const row of rows) {
    if (row.length !== TWISTY_HEADER.length) {
      report.skip("Twisty Timer row without 7 fields");
      continue;
    }
    const [puzzleRaw, category, timeRaw, dateRaw, scramble, penaltyRaw, comment] = row as [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    const shown = toInt(timeRaw);
    const at = toInt(dateRaw);
    const penalty = PENALTY[penaltyRaw.trim()];
    if (shown === undefined || at === undefined || penalty === undefined) {
      report.skip("Twisty Timer row with an invalid time, date or penalty");
      continue;
    }
    if (penalty === "plus2" && shown < 2000) {
      report.skip("Twisty Timer +2 solve shorter than two seconds");
      continue;
    }
    // Twisty stores the time with the +2 already added; the canonical time is raw.
    const solve: Solve = { at, time: penalty === "plus2" ? shown - 2000 : shown, penalty };
    if (scramble !== "") solve.scramble = scramble;
    if (comment !== "") solve.comment = comment;
    solve.origins = [{ source: sourceId }];
    const key = `${puzzleRaw}\u0000${category}`;
    const group = groups.get(key) ?? { puzzleRaw, category, solves: [] };
    group.solves.push(solve);
    groups.set(key, group);
  }

  const sessions: Session[] = [];
  let order = 0;
  for (const { puzzleRaw, category, solves } of groups.values()) {
    let puzzle = TWISTY_PUZZLES[puzzleRaw];
    if (puzzle === undefined) {
      puzzle = "other";
      report.warn(`Twisty Timer puzzle "${puzzleRaw}" is not known; it was marked "Other".`);
    }
    if (puzzle === "333mbf") {
      report.warn(
        "Twisty Timer multi-blind results are kept as stored; check them before exporting.",
      );
    }
    order++;
    const label = puzzle === "other" ? puzzleRaw : PUZZLE_NAMES[puzzle];
    const session: Session = {
      id: `${sourceId}-${order}`,
      name: category === "" ? label : `${label} · ${category}`,
      puzzle,
      order,
      origins: [
        {
          source: sourceId,
          ref: `${puzzleRaw}/${category}`,
          ext: { twisty: { puzzle: puzzleRaw } },
        },
      ],
      solves: solves.sort((a, b) => a.at - b.at),
    };
    if (category !== "") session.variant = category;
    sessions.push(session);
  }

  const solveCount = sessions.reduce((n, s) => n + s.solves.length, 0);
  const source: CubeSynkDocument["sources"][number] = {
    id: sourceId,
    app: "twisty",
    readAt: now,
    solveCount,
  };
  if (options.fileName) source.fileName = options.fileName;
  const base: Omit<ReadReport, "skipped" | "warnings"> = {
    app: "twisty",
    sessions: sessions.length,
    solves: solveCount,
  };
  if (options.fileName) base.fileName = options.fileName;
  return {
    document: { format: "cubesynk", version: 1, createdAt: now, sources: [source], sessions },
    report: report.build(base),
  };
}
