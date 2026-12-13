import type { CubeSynkDocument } from "../model.js";
import { PUZZLE_NAMES } from "../puzzles.js";
import { TWISTY_HEADER, TWISTY_PUZZLES } from "../readers/twisty.js";
import { WriteReportBuilder } from "../report.js";
import {
  extOf,
  invert,
  shownTime,
  sortedSessions,
  stamp,
  type WriteOptions,
  type WriteResult,
} from "./common.js";

const CODE_FOR = invert(TWISTY_PUZZLES);
const PENALTY = { none: "0", plus2: "1", dnf: "2" } as const;

const quote = (s: string) => `"${s.replaceAll('"', '""')}"`;

/** Write a Twisty Timer backup ("Import backup" in the app adds these solves). */
export function writeTwisty(doc: CubeSynkDocument, options: WriteOptions = {}): WriteResult {
  const now = (options.now ?? (() => new Date()))();
  const report = new WriteReportBuilder();
  const lines = [TWISTY_HEADER.join(",")];
  const groups = new Set<string>();
  let sessions = 0;
  let solves = 0;

  for (const session of sortedSessions(doc)) {
    const own = extOf(session, "twisty")?.puzzle;
    const code =
      typeof own === "string" && (TWISTY_PUZZLES[own] ?? "other") === session.puzzle
        ? own // the app's own code, even one CubeSynk does not know
        : CODE_FOR[session.puzzle];
    if (!code) {
      report.lose(
        `${PUZZLE_NAMES[session.puzzle]} solves (Twisty Timer has no such puzzle)`,
        session.solves.length,
      );
      continue;
    }
    const category =
      session.variant ??
      (session.name === "" || session.name === PUZZLE_NAMES[session.puzzle]
        ? "Normal"
        : session.name);
    const key = `${code}\u0000${category}`;
    if (groups.has(key))
      report.adjust(`sessions joined into "${PUZZLE_NAMES[session.puzzle]} · ${category}"`);
    groups.add(key);
    sessions++;

    for (const solve of session.solves) {
      // Quoted fields keep line breaks and doubled quotes, as in the app's own export.
      const comment = solve.comment ?? "";
      if (solve.phases && solve.phases.length > 1) report.lose("phase times");
      if (solve.multi) report.lose("multi-blind cube counts");
      if (solve.penalty === "plus2")
        report.adjust("+2 added into the time, as Twisty Timer stores it");
      const cells = [
        code,
        category,
        String(shownTime(solve)),
        String(solve.at),
        solve.scramble ?? "",
        PENALTY[solve.penalty],
        comment,
      ];
      lines.push(cells.map(quote).join(";"));
      solves++;
    }
  }

  return {
    text: `${lines.join("\n")}\n`,
    fileName: `twisty_backup_${stamp(now)}.txt`,
    report: report.build({ app: "twisty", sessions, solves }),
  };
}
